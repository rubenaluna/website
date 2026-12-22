export const STYLES = [
  { id: "veil", label: "Current" },
  { id: "prism", label: "Prism" },
  { id: "silk", label: "Silk" },
  { id: "threads", label: "Threads" },
  { id: "aurora", label: "Aurora" },
  { id: "grid", label: "Grid" },
] as const;

// Muted accents, with a shade for each theme. `silk` covers the whole page, so
// it needs a much deeper (dark) or paler (light) shade than lines and dots do.
export const TONES = [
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

// Accent themes for text and components; the colors are in index.css
export const ACCENTS = [
  { id: "ocean", label: "Ocean", swatch: ["#5ba7f7", "#4fc3b0"] },
  { id: "sage", label: "Sage", swatch: ["#5fb38d", "#d0a85c"] },
  { id: "amber", label: "Amber", swatch: ["#d99a3d", "#6f97d0"] },
  { id: "iris", label: "Iris", swatch: ["#8582ee", "#e07c9d"] },
  { id: "mono", label: "None", swatch: ["#9ca3af", "#9ca3af"] },
] as const;

export type StyleId = (typeof STYLES)[number]["id"];
export type ToneId = (typeof TONES)[number]["id"];
