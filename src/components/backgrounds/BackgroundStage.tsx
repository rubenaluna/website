import { Background } from "@/components/layout";
import { useTheme } from "@/lib/theme";
import { type FC, useEffect, useState } from "react";
import { BackgroundPicker } from "./BackgroundPicker";
import { FlickeringGrid } from "./FlickeringGrid";
import Prism from "./Prism";
import { STYLES, TONES, type StyleId, type ToneId } from "./options";
import Silk from "./Silk";
import SoftAurora from "./SoftAurora";
import Threads from "./Threads";

// Temporary: the picker is for comparing backgrounds. It shows in `npm run dev`
// and in builds made with VITE_BACKGROUND_PICKER=1. Other builds use the
// defaults.
const PICKER =
  import.meta.env.DEV || import.meta.env.VITE_BACKGROUND_PICKER === "1";

const saved = <T extends string>(
  key: string,
  options: readonly { id: T }[],
): T => {
  let value: string | null = null;
  try {
    value = PICKER ? localStorage.getItem(key) : null;
  } catch {
    // Storage is blocked; start on the first option.
  }
  return options.find((o) => o.id === value)?.id ?? options[0].id;
};

const save = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Not remembered for the next visit.
  }
};

// 0 at the top of the page, rising to 1 by the time the hero is 40% scrolled
const useHeroScroll = () => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () =>
      setProgress(Math.min(1, window.scrollY / (window.innerHeight * 0.4)));
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return progress;
};

export const BackgroundStage: FC = () => {
  const theme = useTheme();
  const light = theme === "light";
  const scrolled = useHeroScroll();
  // Prism's bright band competes with the hero buttons, and washes out a dark
  // page behind content. So it is softened on the hero and, in dark mode, fades
  // much further as the hero scrolls away.
  const prismFade = light ? 0 : scrolled;
  const [style, setStyle] = useState<StyleId>(() =>
    saved("background-style", STYLES),
  );
  const [tone, setTone] = useState<ToneId>(() =>
    saved("line-color", TONES),
  );
  // "Original" exists only for Prism; other styles fall back to the first tone
  const shownTone = tone === "spectrum" && style !== "prism" ? "navy" : tone;
  const colors = TONES.find((t) => t.id === shownTone)![theme];

  return (
    <>
      {/* The intro fades in `.background`, so this wrapper stays put while the
          style inside it changes. It is filled with the page color because most
          styles are see-through, and would show whatever is behind the page. */}
      <div className="background fixed inset-0 bg-black">
        {style === "veil" && (
          <Background
            scanlineIntensity={1.0}
            scanlineFrequency={0.5}
            noiseIntensity={0.1}
            warpAmount={0.5}
            speed={1}
            resolutionScale={1}
            invert={light}
          />
        )}
        {/* "Original" keeps the component's own colors and speed */}
        {style === "prism" && tone === "spectrum" && (
          <Prism
            animationType="3drotate"
            lightMode={light}
            style={{ opacity: 0.6 - 0.4 * prismFade }}
          />
        )}
        {style === "prism" && tone !== "spectrum" && (
          <Prism
            colors={[colors.accent, colors.silk]}
            lightMode={light}
            animationType="3drotate"
            timeScale={0.2}
            glow={0.8}
            noise={0.04}
            intro={false}
            style={{ opacity: 0.45 - 0.33 * prismFade }}
          />
        )}
        {style === "silk" && (
          <Silk
            className={light ? "opacity-70" : ""}
            depth={light ? 0 : 0.5}
            color={colors.silk}
            lightMode={light}
            speed={2}
            noiseIntensity={0.6}
            sheen={light ? 0 : 0.15}
            glow={0}
            clickRipple={false}
            intro={false}
            interactionStrength={0.4}
          />
        )}
        {style === "threads" && (
          <Threads
            className="w-full h-full"
            color={colors.accent}
            accentColor={"accent2" in colors ? colors.accent2 : undefined}
            lineCount={60}
            speed={0.35}
            amplitude={1.2}
            brightness={light ? 1 : 0.9}
            opacity={light ? 0.5 : 0.7}
          />
        )}
        {style === "aurora" && (
          <SoftAurora
            color1={colors.accent}
            color2={colors.silk}
            spectrum={0}
            // Low on the screen, so the band does not run through the name
            bandHeight={0.15}
            lightMode={light}
            speed={0.3}
            brightness={0.8}
            clickPulse={false}
            intro={false}
          />
        )}
        {style === "grid" && (
          <FlickeringGrid
            color={colors.accent}
            squareSize={3}
            gridGap={9}
            flickerChance={0.15}
            maxOpacity={light ? 0.35 : 0.45}
          />
        )}
      </div>

      {PICKER && (
        <BackgroundPicker
          light={light}
          style={style}
          tone={shownTone}
          onStyle={(id) => {
            setStyle(id);
            save("background-style", id);
          }}
          onTone={(id) => {
            setTone(id);
            save("line-color", id);
          }}
        />
      )}
    </>
  );
};
