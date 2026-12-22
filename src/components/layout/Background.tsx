import { useTheme } from "@/lib/theme";
import { type FC } from "react";
import Threads from "./Threads";

// The lines take the opposite theme to the text: plum behind the ocean text in
// dark mode, and ocean behind the plum text in light mode.
const LINES = {
  dark: { color: "#8d7cf0", accentColor: "#d9609f", opacity: 0.7 },
  light: { color: "#1c5d99", accentColor: "#0f6b62", opacity: 0.5 },
};

export const Background: FC = () => {
  const theme = useTheme();

  return (
    // The intro fades in `.background`. It is filled with the page color because
    // the lines are see-through, and would show whatever is behind the page.
    <div className="background fixed inset-0 bg-black">
      <Threads
        className="w-full h-full"
        {...LINES[theme]}
        lineCount={60}
        speed={0.35}
        amplitude={1.2}
        brightness={theme === "light" ? 1 : 0.9}
      />
    </div>
  );
};
