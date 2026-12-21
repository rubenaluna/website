/**
 * Client for the AMA service (https://github.com/rubenaluna/ama-service).
 *
 * Answers stream over a `graphql-transport-ws` subscription. If the websocket
 * cannot connect, we fall back to the plain HTTP query, which returns the
 * whole answer at once.
 */

const BASE_URL = (
  import.meta.env.VITE_AMA_URL ?? "https://ama.rubenluna.com"
).replace(/\/+$/, "");

const HTTP_URL = `${BASE_URL}/graphql`;
const WS_URL = HTTP_URL.replace(/^http/, "ws");

export const MAX_QUESTION_CHARS = 500;

// `history` is only declared when there is some, so the first question of a chat
// is identical to what a service without multi-turn support understands.
const SUBSCRIPTION = (withHistory: boolean) =>
  withHistory
    ? "subscription Ask($question: String!, $history: [Turn!]) { ask(question: $question, history: $history) }"
    : "subscription Ask($question: String!) { ask(question: $question) }";
const QUERY = (withHistory: boolean) =>
  withHistory
    ? "query Ask($question: String!, $history: [Turn!]) { ask(question: $question, history: $history) }"
    : "query Ask($question: String!) { ask(question: $question) }";
const FALLBACK_ERROR = "Something went wrong. Please try again.";

interface GraphQLErrorLike {
  message?: string;
}

const messageFrom = (errors: unknown): string => {
  const first = Array.isArray(errors) ? (errors[0] as GraphQLErrorLike) : null;
  return first?.message || FALLBACK_ERROR;
};

/** An earlier message in the chat, sent so follow-up questions make sense. */
export interface Turn {
  role: "USER" | "ASSISTANT";
  text: string;
}

/** The service keeps only the most recent turns; don't send more than it uses. */
export const MAX_HISTORY_TURNS = 6;

export interface AskHandlers {
  onToken: (text: string) => void;
  onDone: () => void;
  onError: (message: string) => void;
}

/** Ask a question and stream the answer. Returns a function that cancels it. */
export const ask = (
  question: string,
  handlers: AskHandlers,
  history: Turn[] = [],
): (() => void) => {
  const recent = history.slice(-MAX_HISTORY_TURNS);
  const withHistory = recent.length > 0;
  const variables = withHistory ? { question, history: recent } : { question };

  let finished = false;
  let received = false;
  let cancelled = false;
  let fellBack = false;
  let socket: WebSocket | null = null;
  const controller = new AbortController();

  const finish = (error?: string) => {
    if (finished || cancelled) return;
    finished = true;
    if (error) handlers.onError(error);
    else handlers.onDone();
  };

  const askOverHttp = async () => {
    try {
      const res = await fetch(HTTP_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: QUERY(withHistory), variables }),
        signal: controller.signal,
      });
      const body = await res.json();
      if (body.errors) return finish(messageFrom(body.errors));
      handlers.onToken(body.data.ask);
      finish();
    } catch {
      finish(FALLBACK_ERROR);
    }
  };

  const id = "1";
  try {
    socket = new WebSocket(WS_URL, "graphql-transport-ws");
  } catch {
    void askOverHttp();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }

  socket.onopen = () =>
    socket?.send(JSON.stringify({ type: "connection_init" }));

  socket.onmessage = (event) => {
    const msg = JSON.parse(event.data as string);
    switch (msg.type) {
      case "connection_ack":
        socket?.send(
          JSON.stringify({
            id,
            type: "subscribe",
            payload: { query: SUBSCRIPTION(withHistory), variables },
          }),
        );
        break;
      case "ping":
        socket?.send(JSON.stringify({ type: "pong" }));
        break;
      case "next":
        if (msg.payload?.errors) {
          finish(messageFrom(msg.payload.errors));
          socket?.close();
        } else if (msg.payload?.data?.ask) {
          received = true;
          handlers.onToken(msg.payload.data.ask);
        }
        break;
      case "error":
        finish(messageFrom(msg.payload));
        socket?.close();
        break;
      case "complete":
        finish();
        socket?.close();
        break;
    }
  };

  // Nothing received yet: the socket may be blocked (proxy, network), so try HTTP.
  const fallBack = () => {
    if (received || finished || cancelled || fellBack) return false;
    fellBack = true;
    void askOverHttp();
    return true;
  };

  socket.onerror = () => {
    fallBack();
  };

  socket.onclose = () => {
    if (fallBack()) return;
    // Closed mid-answer or before "complete": treat what we have as the answer.
    if (!fellBack) finish(received ? undefined : FALLBACK_ERROR);
  };

  return () => {
    cancelled = true;
    controller.abort();
    socket?.close();
  };
};
