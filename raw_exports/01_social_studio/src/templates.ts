export const signature = [
  "Flagship Dark Tech",
  "Crimson Impact",
  "Clean Corporate Light",
  "Product Spotlight Carousel",
];

function style(
  name: string,
  layout: "left" | "right" | "top" | "bottom",
  paper: string,
  ink: string,
  accent: string,
  type: "display" | "editorial" | "technical" | "minimal" | "impact",
) {
  return { name, layout, paper, ink, accent, type };
}

export const styles = [
  style("Solar Eclipse", "top", "#100c0c", "#ffffff", "#ffad72", "display"),
  style("Crystal Steps", "right", "#e0e5f2", "#151a31", "#464ac5", "minimal"),
  style("Laser Tunnel", "left", "#10091b", "#ffffff", "#ff599f", "display"),
  style("Rose Gallery", "bottom", "#f7ebe6", "#391c24", "#bb3243", "minimal"),

  style("Type Stack", "bottom", "#c8102e", "#ffffff", "#ffffff", "impact"),
  style("Ink Edition", "right", "#f2eee3", "#181815", "#c8102e", "editorial"),
  style("Cut Paper", "left", "#161618", "#ffffff", "#ff3c54", "impact"),
  style("Feature Index", "right", "#16181c", "#ffffff", "#efaf6e", "editorial"),

  style("Blueprint", "left", "#092e61", "#ffffff", "#93d8ff", "technical"),
  style("Focus Lock", "top", "#e4e6e6", "#16181b", "#c8102e", "technical"),
  style("Signal Wave", "right", "#041b1e", "#ffffff", "#39e3c2", "technical"),
  style("Pixel Matrix", "left", "#10080b", "#ffffff", "#ff4157", "technical"),

  style("Porcelain", "top", "#faf9f6", "#161513", "#ad1930", "minimal"),
  style("Midnight Orbit", "left", "#0a0a0e", "#ffffff", "#aebafd", "minimal"),
  style("Swiss Grid", "right", "#f3f1ec", "#161617", "#c8102e", "editorial"),
  style("Sage Studio", "bottom", "#e4e9de", "#142d24", "#426249", "minimal"),

  style("Red Rush", "right", "#b50922", "#ffffff", "#ffffff", "impact"),
  style("Encore", "top", "#100810", "#ffffff", "#ff5368", "impact"),
  style("Silk Ribbon", "left", "#fffafa", "#250c12", "#c8102e", "display"),
  style("Ultra Violet", "bottom", "#190d43", "#ffffff", "#e7b5ff", "display"),
] as const;

export type Style = (typeof styles)[number];
export const templates = [...signature, ...styles.map((s) => s.name)];
export const collections = ["Signature", "Studio", "Editorial", "Technical", "Minimal", "Campaign"];
export const pageSize = 4;
