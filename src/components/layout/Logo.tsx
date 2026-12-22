import { cn } from "@/lib/utils";
import { type FC, useEffect, useState } from "react";

// "RL" in the middle of the nav bar. It appears once the hero is scrolled past
// and takes the visitor back to the top.
export const Logo: FC = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight / 2);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Back to top"
      className={cn(
        "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 p-2 text-xs font-normal tracking-widest mono text-brand cursor-pointer transition-all duration-300",
        !visible && "invisible opacity-0",
      )}
    >
      RL
    </button>
  );
};
