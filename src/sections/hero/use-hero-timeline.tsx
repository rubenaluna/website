import { useGSAP } from "@gsap/react";
import gsap, { Expo, Power1 } from "gsap";

export const useHeroTimeline = () => {
  useGSAP(() => {
    const timeline = gsap.timeline({ paused: false });

    // Initially show nothing; the name starts as "RL" in the middle of the screen
    timeline
      .set(".name", {
        opacity: 0,
        filter: "blur(10px)",
        y: (_, name: HTMLElement) => {
          const hero = name.parentElement!.getBoundingClientRect();
          const { top, height } = name.getBoundingClientRect();
          return hero.top + hero.height / 2 - (top + height / 2);
        },
      })
      .set(".name-tail", {
        width: 0,
        clipPath: "inset(-20% 0 -20% 0)",
      })
      .set(".final", {
        opacity: 0,
      })
      .set(".navbar", {
        opacity: 0,
      })
      .set(".background", {
        opacity: 0,
      });

    // "RL" fades in first
    timeline.to(".name", {
      opacity: 1,
      duration: 1,
      filter: "blur(0px)",
      ease: Expo.easeOut,
    });

    // The initials part as the rest of the name opens up, the name moves into
    // place and the background fades in
    timeline
      .to(
        ".name-tail",
        {
          // Measured when the tween starts, after the web font has loaded
          width: (_, tail: HTMLElement) =>
            (tail.firstElementChild as HTMLElement).offsetWidth,
          duration: 1.4,
          ease: "power3.inOut",
        },
        "expand"
      )
      .to(".name", { y: 0, duration: 1.4, ease: "power3.inOut" }, "expand")
      .to(
        ".background",
        {
          opacity: 1,
          duration: 2,
          ease: Power1.easeInOut,
        },
        "expand"
      )
      // Back to natural sizing, so the name still reflows on resize
      .set(".name-tail", { clearProps: "width,clipPath" });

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
    timeline.to(".hero", {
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
  });

  return null;
};
