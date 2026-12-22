import { toggleTheme, useTheme } from "@/lib/theme";
import { Moon, Sun } from "lucide-react";
import { type FC } from "react";

export const ThemeToggle: FC = () => {
  const theme = useTheme();
  const label = `Switch to ${theme === "light" ? "dark" : "light"} mode`;
  const Icon = theme === "light" ? Moon : Sun;

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className="p-1.5 rounded hover:bg-white/10 transition-colors cursor-pointer"
    >
      <Icon className="w-4 h-4" />
    </button>
  );
};
