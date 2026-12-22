export const STYLES = [
  // The first style and the first tone are the defaults
  { id: "threads", label: "Threads" },
  { id: "veil", label: "Current" },
  { id: "prism", label: "Prism" },
  { id: "silk", label: "Silk" },
  { id: "aurora", label: "Aurora" },
  { id: "grid", label: "Grid" },
] as const;

// Muted accents, with a shade for each theme. `silk` covers the whole page, so
// it needs a much deeper (dark) or paler (light) shade than lines and dots do.
export const TONES = [
  // The opposite theme to the text: plum behind ocean text in dark mode, and
  // ocean behind plum text in light mode
  {
    id: "cross",
    label: "Cross",
    dark: { accent: "#8d7cf0", accent2: "#d9609f", silk: "#33245c" },
    light: { accent: "#1c5d99", accent2: "#0f6b62", silk: "#d9e8f2" },
  },
  {
    id: "navy",
    label: "Navy",
    dark: { accent: "#5b83c4", silk: "#1f3a63" },
    light: { accent: "#2f4f87", silk: "#dbe3f1" },
  },
  {
    id: "teal",
    label: "Teal",
    dark: { accent: "#3f9c96", silk: "#154744" },
    light: { accent: "#1d6c68", silk: "#d8ecea" },
  },
  {
    id: "burgundy",
    label: "Burgundy",
    dark: { accent: "#b05a6e", silk: "#4a1d2a" },
    light: { accent: "#863a4e", silk: "#f1dfe3" },
  },
  {
    id: "graphite",
    label: "Graphite",
    dark: { accent: "#9ca3af", silk: "#33373f" },
    light: { accent: "#4b5563", silk: "#e6e7ea" },
  },
  // Prism only: its own spectrum, not tinted
  {
    id: "spectrum",
    label: "Original",
    dark: { accent: "#a78bfa", silk: "#33373f" },
    light: { accent: "#6d28d9", silk: "#e6e7ea" },
  },
] as const;

// Accent themes for light mode; the colors are in index.css
export const LIGHT_ACCENTS = [
  { id: "plum", label: "Plum", swatch: ["#4a3f9f", "#96306a"] },
  { id: "ocean", label: "Ocean", swatch: ["#1c5d99", "#0f6b62"] },
  { id: "cobalt", label: "Cobalt", swatch: ["#1d4ed8", "#0f766e"] },
  { id: "navy", label: "Navy", swatch: ["#1e3a5f", "#a4511f"] },
  { id: "teal", label: "Teal", swatch: ["#0f6b6b", "#b0432f"] },
  { id: "forest", label: "Forest", swatch: ["#2c5e41", "#875610"] },
] as const;

export type StyleId = (typeof STYLES)[number]["id"];
export type ToneId = (typeof TONES)[number]["id"];
