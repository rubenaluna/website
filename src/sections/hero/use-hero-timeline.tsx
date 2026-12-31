import { useGSAP } from "@gsap/react";
import gsap, { Power1 } from "gsap";
import Typewriter from "typewriter-effect/dist/core";

// From the cursor appearing to the last letter. The background fades in over the
// same time, so change this if the typing speed or the name changes.
const TYPING_SECONDS = 1.9;

// Shows "RL", opens the space to "R L", calls onStart as the cursor appears,
// types the rest of each word after its initial, then swaps in the plain text
// and calls onDone. Returns a function that cancels the typing.
const typeName = (onStart: () => void, onDone: () => void) => {
  const words = gsap.utils.toArray<HTMLElement>(".name-word");
  const writers: Typewriter[] = [];
  let cancelled = false;

  const parts = (word: HTMLElement) => ({
    typed: word.querySelector<HTMLElement>(".name-typed")!,
    rest: word.querySelector<HTMLElement>(".name-rest")!,
  });

  // The words touch at first, so the initials read as "RL". The space opens
  // before the cursor appears, so the cursor never overlaps the L.
  const openGap = gsap.from(".name-words", {
    columnGap: 0,
    duration: 0.4,
    ease: Power1.easeInOut,
    clearProps: "columnGap",
    paused: true,
    onComplete: () => {
      onStart();
      typeWord(0);
    },
  });

  const clear = () => {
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
          typeWord(index + 1);
        }
      })
      .start();
  };

  words.forEach((word) => parts(word).rest.classList.add("hidden"));
  gsap.from(".name", { opacity: 0, duration: 0.5 });
  // Wait for the web font, so the letters do not change shape mid-word.
  // The space only opens after "RL" has faded in and had a moment on its own.
  let start: gsap.core.Tween | undefined;
  document.fonts.ready.then(() => {
    if (cancelled) return;
    start = gsap.delayedCall(1.2, () => openGap.play());
  });

  return () => {
    cancelled = true;
    start?.kill();
    openGap.kill();
    gsap.set(".name-words", { clearProps: "columnGap" });
    clear();
  };
};

export const useHeroTimeline = () => {
  useGSAP(() => {
    // Initially show only the name
    gsap.set([".final", ".navbar", ".background"], { opacity: 0 });

    // The background fades in while the name is typed
    const background = gsap.to(".background", {
      opacity: 1,
      duration: TYPING_SECONDS,
      ease: Power1.easeInOut,
      paused: true,
    });

    // Held until the name has been typed
    const timeline = gsap.timeline({ paused: true });
    const cancelTyping = typeName(
      () => background.play(),
      () => timeline.play(),
    );

    // Then everything else fades in, including the navbar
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
        // Not "top bottom": on iOS that measures 100vh, which is taller than the
        // hero's 100svh, so the page would load already partly blurred.
        start: 0,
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
