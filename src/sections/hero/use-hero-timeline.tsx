import { useGSAP } from "@gsap/react";
import gsap, { Power1 } from "gsap";
import Typewriter from "typewriter-effect/dist/core";

// Types each word of the name in turn, then swaps in the plain text and calls
// onDone. Returns a function that cancels the typing.
const typeName = (onDone: () => void) => {
  const words = gsap.utils.toArray<HTMLElement>(".name-word");
  const writers: Typewriter[] = [];
  let cancelled = false;

  const parts = (word: HTMLElement) => ({
    text: word.querySelector<HTMLElement>(".name-text")!,
    typed: word.querySelector<HTMLElement>(".name-typed")!,
  });

  const clear = () => {
    writers.forEach((writer) => writer.stop());
    words.forEach((word) => {
      const { text, typed } = parts(word);
      typed.replaceChildren();
      text.classList.remove("invisible");
    });
  };

  const typeWord = (index: number) => {
    const { typed } = parts(words[index]);
    const writer = new Typewriter(typed, { delay: 130 });
    const isLast = index === words.length - 1;
    writers.push(writer);

    writer
      .typeString(parts(words[index]).text.textContent!)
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

  words.forEach((word) => parts(word).text.classList.add("invisible"));
  // Wait for the web font so the typed letters match the reserved space
  document.fonts.ready.then(() => {
    if (!cancelled) typeWord(0);
  });

  return () => {
    cancelled = true;
    clear();
  };
};

export const useHeroTimeline = () => {
  useGSAP(() => {
    // Initially show only the name, in the middle of the screen
    gsap.set([".final", ".navbar", ".background"], { opacity: 0 });
    gsap.set(".name", {
      y: (_, name: HTMLElement) => {
        const hero = name.parentElement!.getBoundingClientRect();
        const { top, height } = name.getBoundingClientRect();
        return hero.top + hero.height / 2 - (top + height / 2);
      },
    });

    // Held until the name has been typed. Then the name moves into place as
    // the background fades in.
    const timeline = gsap.timeline({ paused: true });
    timeline
      .to(".name", { y: 0, duration: 1.2, ease: "power3.inOut" }, "settle")
      .to(
        ".background",
        {
          opacity: 1,
          duration: 2,
          ease: Power1.easeInOut,
        },
        "settle"
      );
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
        "final"
      )
      .to(
        ".navbar",
        {
          opacity: 1,
          duration: 0.8,
          ease: Power1.easeOut,
        },
        "final"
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
