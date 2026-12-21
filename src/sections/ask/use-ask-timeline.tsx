import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export const useAskTimeline = () => {
  useGSAP(() => {
    gsap.set(".ask-content", { opacity: 0 });

    ScrollTrigger.create({
      trigger: ".ask",
      start: "top top",
      end: "top top",
      scrub: true,
      toggleActions: "play none none reverse",
      animation: gsap.to(".ask-content", { opacity: 1 }),
    });
  });
};
