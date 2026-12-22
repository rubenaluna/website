import { cn } from "@/lib/utils";
import { type FC, useEffect, useState } from "react";
import {
  LIGHT_ACCENTS,
  STYLES,
  TONES,
  type StyleId,
  type ToneId,
} from "./options";

interface BackgroundPickerProps {
  light: boolean;
  style: StyleId;
  tone: ToneId;
  onStyle: (id: StyleId) => void;
  onTone: (id: ToneId) => void;
}

const storedAccent = () => {
  try {
    const value = localStorage.getItem("light-accent");
    return LIGHT_ACCENTS.find((a) => a.id === value)?.id ?? LIGHT_ACCENTS[0].id;
  } catch {
    return LIGHT_ACCENTS[0].id;
  }
};

const button = (active: boolean) =>
  cn(
    "mono text-[10px] uppercase rounded-full border px-2.5 py-1 cursor-pointer transition-colors",
    active
      ? "border-white/60 bg-white/15"
      : "border-white/10 text-gray-400 hover:bg-white/10",
  );

export const BackgroundPicker: FC<BackgroundPickerProps> = ({
  light,
  style,
  tone,
  onStyle,
  onTone,
}) => {
  const [open, setOpen] = useState(true);
  const [accent, setAccent] = useState(storedAccent);

  useEffect(() => {
    document.documentElement.dataset.accent = accent;
    try {
      localStorage.setItem("light-accent", accent);
    } catch {
      // Not remembered for the next visit.
    }
  }, [accent]);

  return (
    // `final` fades it in with the rest of the page after the intro. It sits
    // under the nav bar, clear of the hero buttons and the chat button.
    <div className="final fixed top-14 left-4 right-4 md:right-auto z-97 flex flex-col items-start gap-2">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={cn(button(false), "bg-black/70 backdrop-blur-md")}
      >
        {open ? "Hide appearance" : "Appearance"}
      </button>
      {open && (
        <div className="space-y-2 rounded-2xl border border-white/10 bg-black/70 p-3 backdrop-blur-md">
          <div
            className="flex flex-wrap gap-1.5"
            role="group"
            aria-label="Background"
          >
            {STYLES.map((s) => (
              <button
                key={s.id}
                type="button"
                aria-pressed={s.id === style}
                onClick={() => onStyle(s.id)}
                className={button(s.id === style)}
              >
                {s.label}
              </button>
            ))}
          </div>
          {/* The current background is grayscale only */}
          {style !== "veil" && (
            <div
              className="flex flex-wrap gap-1.5"
              role="group"
              aria-label="Color"
            >
              {TONES.filter(
                (t) => t.id !== "spectrum" || style === "prism",
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={t.id === tone}
                  onClick={() => onTone(t.id)}
                  className={button(t.id === tone)}
                >
                  <span
                    className="inline-block w-2 h-2 mr-1.5"
                    style={{ background: t.dark.accent }}
                  />
                  {t.label}
                </button>
              ))}
            </div>
          )}
          {/* Color theme for text and components; dark mode is settled */}
          {light && (
            <div
              className="flex flex-wrap items-center gap-1.5 border-t border-white/10 pt-2"
              role="group"
              aria-label="Light mode color theme"
            >
              <span className="mono text-[10px] uppercase text-gray-400">
                Theme
              </span>
              {LIGHT_ACCENTS.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  aria-pressed={a.id === accent}
                  onClick={() => setAccent(a.id)}
                  className={button(a.id === accent)}
                >
                  <span
                    className="inline-block w-3 h-2 mr-1.5"
                    style={{
                      background: `linear-gradient(90deg, ${a.swatch[0]} 50%, ${a.swatch[1]} 50%)`,
                    }}
                  />
                  {a.label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
