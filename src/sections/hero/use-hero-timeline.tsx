import { useGSAP } from "@gsap/react";
import gsap, { Power1 } from "gsap";
import Typewriter from "typewriter-effect/dist/core";

// Shows "RL", types the rest of each word after its initial, then swaps in the
// plain text and calls onDone. Returns a function that cancels the typing.
const typeName = (onDone: () => void) => {
  const words = gsap.utils.toArray<HTMLElement>(".name-word");
  const writers: Typewriter[] = [];
  let cancelled = false;

  const parts = (word: HTMLElement) => ({
    typed: word.querySelector<HTMLElement>(".name-typed")!,
    rest: word.querySelector<HTMLElement>(".name-rest")!,
  });

  // The words touch at first, so the initials read as "RL"
  const openGap = () => gsap.set(".name-words", { clearProps: "columnGap" });

  const clear = () => {
    openGap();
    writers.forEach((writer) => writer.stop());
    words.forEach((word) => {
      const { typed, rest } = parts(word);
      typed.replaceChildren();
      rest.classList.remove("hidden");
    });
  };

  const typeWord = (index: number) => {
    const { typed, rest } = parts(words[index]);
    const writer = new Typewriter(typed, { delay: 130, mergeTextNodes: true });
    const isLast = index === words.length - 1;
    writers.push(writer);

    writer
      .typeString(rest.textContent!)
      .pauseFor(isLast ? 700 : 150)
      .callFunction(() => {
        if (isLast) {
          clear();
          onDone();
        } else {
          writer.stop();
          typed.querySelector(".Typewriter__cursor")?.remove();
          openGap();
          typeWord(index + 1);
        }
      })
      .start();
  };

  words.forEach((word) => parts(word).rest.classList.add("hidden"));
  gsap.set(".name-words", { columnGap: 0 });
  gsap.from(".name", { opacity: 0, duration: 0.5 });
  // Wait for the web font, so the letters do not change shape mid-word
  // The first writer, and so the cursor, is only created after "RL" has faded
  // in and had a moment on its own.
  let start: gsap.core.Tween | undefined;
  document.fonts.ready.then(() => {
    if (!cancelled) start = gsap.delayedCall(1.5, typeWord, [0]);
  });

  return () => {
    cancelled = true;
    start?.kill();
    clear();
  };
};

export const useHeroTimeline = () => {
  useGSAP(() => {
    // Initially show only the name
    gsap.set([".final", ".navbar", ".background"], { opacity: 0 });

    // Held until the name has been typed. Then the background fades in.
    const timeline = gsap.timeline({ paused: true });
    timeline.to(".background", {
      opacity: 1,
      duration: 2,
      ease: Power1.easeInOut,
    });
    const cancelTyping = typeName(() => timeline.play());

    // Then fade in everything else including navbar
    timeline
      .to(
        ".final",
        {
          opacity: 1,
          duration: 0.8,
          ease: Power1.easeOut,
        },
        "final",
      )
      .to(
        ".navbar",
        {
          opacity: 1,
          duration: 0.8,
          ease: Power1.easeOut,
        },
        "final",
      );

    // Hero content fade out animation while pinned
    gsap.to(".hero", {
      opacity: 0,
      filter: "blur(10px)",
      scale: 0.9,
      scrollTrigger: {
        trigger: ".about",
        start: "top bottom",
        end: "top top",
        pin: ".hero",
        pinSpacing: false,
        scrub: true,
        toggleActions: "play none none reverse",
      },
    });

    return cancelTyping;
  });

  return null;
};
