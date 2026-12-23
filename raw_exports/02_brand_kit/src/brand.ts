import { strToU8, zipSync } from "fflate";

export const contact = {
  name: "PT Sinar Ozora Lestari",
  address: "Jl. Taman Perkantoran II Kav. 23 Graha Family, Surabaya 60226, Indonesia",
  phone: "+62 812-1597-1818",
  email: "sinarozoralestari@hpf.co.id",
  site: "https://hpf.co.id",
};

export const products = [
  ["Interactive Flat Panel", "Android and Dual OS series", "flat-panel"],
  [
    "Digital Signage",
    "GOB LED Display, Double-sided LED Display, Standing Digital Poster, Wall-Mounted Digital Screen, Interactive Multimedia Kiosk",
    "display",
  ],
  ["Panel LED", "Indoor and outdoor displays", "panel-led"],
  ["HPF Cameras", "Wireless, Conference, Meeting and Webcam", "webcam"],
  [
    "Smart Interactive Podium",
    "Presentation technology for classrooms and lecture halls",
    "contact",
  ],
  ["Commercial Lighting", "Flood, Sport, Street, Solar, High Mast and LED T5", "light"],
];

export const assets = [
  ["SVG", "HPF.svg", "Crimson vector"],
  ["PNG Light", "HPF-white.png", "White on transparent"],
  ["PNG Dark", "HPF-black.png", "Black on transparent"],
  ["PNG Crimson", "HPF-crimson.png", "Crimson on transparent"],
];

export const colors = [
  ["HPF Crimson", "#C8102E"],
  ["Deep Crimson", "#9E0B22"],
  ["Deep Obsidian", "#0A0A0C"],
  ["LED Safe Dark", "#121216"],
  ["Carbon Surface", "#1C1C22"],
  ["Soft Silver", "#D1D5DB"],
  ["Warm Alabaster", "#F5F4F0"],
  ["Pure White", "#FFFFFF"],
].map(([name, hex]) => {
  const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const max = Math.max(...rgb);
  const cmyk = [...rgb.map((v) => 1 - v / max), 1 - max / 255].map((v) => Math.round(v * 100));
  const css =
    "--" + (name.startsWith("HPF") ? "" : "hpf-") + name.toLowerCase().replaceAll(" ", "-");
  const [r, g, b] = rgb
    .map((n) => n / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return { name, hex, rgb, cmyk, css, luminance: r * 0.2126 + g * 0.7152 + b * 0.0722 };
});

export function contrast(first: number, second: number) {
  const a = colors[first].luminance;
  const b = colors[second].luminance;
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

export const paletteCSS = `:root {\n${colors.map((c) => `  ${c.css}: ${c.hex};`).join("\n")}\n}\n`;

export async function downloadKit() {
  const files: Record<string, Uint8Array> = {
    "HPF-colors.css": strToU8(paletteCSS),
    "Brand guide.txt": strToU8(`HPF® — BRIGHTER TOGETHER
Empowering Your Journey with Visual Excellence

Use crimson on white and white on obsidian or crimson. Leave the height of H clear on every side.
Suggested minimum lockup width: 120 px digital / 30 mm print.

Display: Manrope Bold — https://fonts.google.com/specimen/Manrope
Body: Inter Regular — https://fonts.google.com/specimen/Inter
Technical: IBM Plex Mono — https://fonts.google.com/specimen/IBM+Plex+Mono

${Object.values(contact).join("\n")}`),
  };
  await Promise.all(
    assets.map(async ([, filename]) => {
      const response = await fetch(`/assets/${filename}`);
      if (!response.ok) throw new Error("Asset not available");
      files[`Logos/${filename}`] = new Uint8Array(await response.arrayBuffer());
    }),
  );
  const url = URL.createObjectURL(
    new Blob([new Uint8Array(zipSync(files))], { type: "application/zip" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "HPF-Brand-Kit.zip";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
