/**
 * Anonymous visit analytics with PostHog.
 *
 * Does nothing unless VITE_POSTHOG_KEY is set at build time. Nothing is stored
 * in the browser (no cookies or local storage), so every page load counts as a
 * new visitor.
 */
import type { PostHog, Properties } from "posthog-js";

const KEY = import.meta.env.VITE_POSTHOG_KEY;
const HOST = import.meta.env.VITE_POSTHOG_HOST || "https://us.i.posthog.com";

const SECTIONS = ["hero", "about", "skills", "experience", "contact"];

let client: Promise<PostHog | null> = Promise.resolve(null);

export const track = (event: string, properties?: Properties) => {
  void client.then((posthog) => posthog?.capture(event, properties));
};

/**
 * Report how long each section was on screen, as `section_viewed` events.
 * Sections are pinned and slide over one another, so the one on screen is the
 * last whose top has passed the middle of the viewport. Time in a hidden tab
 * does not count.
 */
const trackSections = (posthog: PostHog) => {
  let current: string | null = null;
  let since = 0;

  const visibleSection = () =>
    document.visibilityState === "visible"
      ? ([...SECTIONS].reverse().find((id) => {
          const el = document.getElementById(id);
          return el && el.getBoundingClientRect().top <= window.innerHeight / 2;
        }) ?? null)
      : null;

  const update = () => {
    const next = visibleSection();
    if (next === current) return;
    const seconds = (performance.now() - since) / 1000;
    // Skip sections that were only scrolled past.
    if (current && seconds >= 1) {
      posthog.capture(
        "section_viewed",
        { section: current, seconds: Math.round(seconds) },
        // The tab may be closing, so don't wait for the next batch.
        document.visibilityState === "hidden"
          ? { transport: "sendBeacon" }
          : undefined,
      );
    }
    current = next;
    since = performance.now();
  };

  window.addEventListener("scroll", update, { passive: true });
  document.addEventListener("visibilitychange", update);
  update();
};

export const initAnalytics = () => {
  if (!KEY) return;

  // Loaded separately so it doesn't slow down the first paint.
  client = import("posthog-js")
    .then(({ default: posthog }) => {
      posthog.init(KEY, {
        api_host: HOST,
        persistence: "memory",
        person_profiles: "identified_only",
        capture_pageview: true,
        capture_pageleave: true, // gives time on site
        autocapture: true, // clicks on links and buttons
        capture_exceptions: true,
        disable_surveys: true,
        session_recording: { maskAllInputs: true },
      });
      trackSections(posthog);
      return posthog;
    })
    .catch(() => null); // blocked or offline: the site works without it
};
