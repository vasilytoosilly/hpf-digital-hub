import { box, font, wrap } from "./drawing";
import { renderCollection } from "./collectionPoster";
import { signature, styles } from "./templates";
import { formats, products, type Design } from "./catalog";

export type Artwork = {
  logo: HTMLImageElement;
  studio: HTMLImageElement;
  hero: HTMLImageElement;
  qr?: HTMLImageElement;
  badge?: HTMLImageElement;
};

export function slides(design: Design) {
  const numbers = design[design.language].specs.filter(Boolean);
  if (!design.index) numbers.push("750cd");
  return numbers.length ? numbers : ["HPF"];
}

const crimson = "#C8102E";
const white = "#FFFFFF";
const black = "#0A0A0C";
const accent = "#ff2946";
const icons = [
  "M12 2 2 7l10 5 10-5-10-5Zm-10 10 10 5 10-5M2 17l10 5 10-5",
  "M2 12h5l3-9 4 18 3-9h5",
  "M12 2 3.5 5.5V11c0 5 4 9 8.5 11 4.5-2 8.5-6 8.5-11V5.5L12 2Zm-4 10 3 3 5-6",
  "M5 19 19 5M5 5h14v14",
];
type Context = CanvasRenderingContext2D;

function icon(c: Context, i: number, x: number, y: number, size: number, color: string) {
  c.save();
  c.translate(x, y);
  c.scale(size / 24, size / 24);
  c.lineWidth = 1.9;
  c.lineJoin = "round";
  c.lineCap = "round";
  c.strokeStyle = color;
  c.stroke(new Path2D(icons[i]));
  c.restore();
}

function backdrop(
  c: Context,
  studio: HTMLImageElement,
  template: number,
  w: number,
  h: number,
  motion: number,
) {
  c.fillStyle = [black, crimson, "#f5f4f0", "#eeeDE9"][template];
  c.fillRect(0, 0, w, h);
  if (template === 0) {
    c.drawImage(studio, 0, 0, w, h);
    const shade = c.createLinearGradient(0, 0, w * 0.64, 0);
    shade.addColorStop(0, "#08080a92");
    shade.addColorStop(0.6, "#08080a65");
    shade.addColorStop(1, "#08080a00");
    c.fillStyle = shade;
    c.fillRect(0, 0, w, h);
    const floor = c.createLinearGradient(0, h * 0.78, 0, h);
    floor.addColorStop(0, "#09090a00");
    floor.addColorStop(1, "#070709ed");
    c.fillStyle = floor;
    c.fillRect(0, h * 0.78, w, h * 0.22);
  } else if (template === 1) {
    font(c, h * 0.33, 900, -h * 0.018);
    c.fillStyle = "#ffffff12";
    c.fillText("HPF HPF HPF", -h * (0.14 + motion * 0.07), h * 0.66);
    c.fillStyle = "#79001744";
    c.fillRect(0, h * 0.82, w, h * 0.18);
  } else if (template === 2) {
    c.save();
    c.transform(1, 0, -0.32, 1, w * 0.73, 0);
    const beam = c.createLinearGradient(0, 0, 0.45 * w, 0);
    beam.addColorStop(0, "#dadad8");
    beam.addColorStop(1, "#ffffff");
    c.fillStyle = beam;
    c.fillRect(0, 0, w, h);
    c.fillRect(-0.31 * w, 0, 0.26 * w, h);
    c.restore();
    c.fillStyle = "#ffffff96";
    c.fillRect(0, h * 0.82, w, h * 0.18);
  } else {
    c.fillStyle = black;
    c.fillRect(w * 0.52, 0, w, h);
    c.fillStyle = crimson;
    c.fillRect(w * 0.52, 0, 6, h);
  }
}

export function renderPoster(c: Context, design: Design, assets: Artwork, time = 0) {
  const { width: w, height: h } = formats[design.format];
  const { template, language, index } = design;
  const { headline, sub, specs, cta } = design[language];
  const wide = w > h;
  const tall = h > w * 1.5;
  const square = w === h;
  const dark = template === 0;
  const red = template === 1;
  const split = template === 3;
  const style = styles[template - signature.length];
  const color = style?.ink ?? (red || dark ? white : black);
  const highlight = dark ? accent : red ? white : crimson;
  const left = wide ? 98 : 68;
  const center = w * (wide ? 0.73 : 0.742);
  const margin = h * (tall ? 0.099 : 0.051);
  const footer = h - margin - 37;
  // Zero velocity at the seam, then cubic ease-out toward the midpoint.
  const t = (1 - Math.cos(((time % 8000) * Math.PI) / 4000)) / 2;
  const motion = 1 - (1 - t) ** 3;
  c.save();
  c.textBaseline = "middle";
  if (style) {
    renderCollection(c, design, assets.hero, style, motion, left, margin + 106, footer - 94);
  } else {
    backdrop(c, assets.studio, template, w, h, motion);

    const { hero } = assets;
    const aspect = hero.width / hero.height;
    const maxWidth = w * (wide ? 0.45 : 0.425);
    const maxHeight = h * (tall ? 0.655 : wide || square ? 0.69 : 0.736);
    const height =
      Math.min(maxHeight, maxWidth / aspect) * (design.scale / 100) * (1 + motion * 0.034);
    const width = height * aspect;
    const y =
      h * (tall ? 0.489 : 0.47) +
      Math.min(1, aspect) * h * 0.022 +
      (design.offset * h) / 100 -
      motion * 9;
    c.save();
    c.translate(center, y);
    if (red) c.rotate(0.105 - motion * 0.025);
    if (dark && !design.image) {
      c.save();
      c.translate(0, height - 4);
      c.transform(1, 0.16, 0, 1, 0, 0);
      c.scale(1, -1);
      c.globalAlpha = 0.11;
      c.drawImage(hero, -width / 2, -height / 2, width, height);
      c.restore();
    }
    c.shadowColor = dark ? "#000000dc" : "#00000048";
    c.shadowBlur = 36;
    c.shadowOffsetY = 22;
    c.drawImage(hero, -width / 2, -height / 2, width, height);
    c.restore();

    const group = products[index].group.toUpperCase();
    const labelY = h * (tall ? 0.24 : wide ? 0.217 : 0.197);
    // Leave room for a terminal dot and for the tilted screen on Crimson Impact.
    const maxText =
      w *
      (split ? 0.415 : wide || aspect > 0.46 ? (red ? 0.395 : 0.427) : red || tall ? 0.45 : 0.506);
    c.save();
    c.translate(0, -motion * 7);
    c.fillStyle = highlight;
    c.fillRect(left, labelY - 2.5, 46, 5);
    font(c, 23, 500, 2.6, "IBM Plex Mono");
    c.fillText(group, left + 64, labelY, maxText - 64);
    const title = wrap(
      c,
      red ? headline.toUpperCase() : headline,
      maxText,
      wide ? 122 : square ? 105 : 124,
      790,
      -0.055,
      wide ? 2 : 3,
    );
    const lineHeight = title.size * 0.99;
    let top = labelY + (square ? 40 : 51);
    c.fillStyle = color;
    title.lines.forEach((line, i) => {
      const baseline = top + lineHeight * 0.51;
      c.fillText(line, left - 5, baseline, maxText);
      if (line && i === title.lines.length - 1 && !/[.!?]$/.test(line)) {
        c.fillStyle = highlight;
        c.fillText(".", left - 4 + c.measureText(line).width, baseline);
      }
      top += lineHeight;
    });
    top += square ? 21 : 32;
    c.fillStyle = dark ? "#d1d5db" : red ? "#fff4f5" : "#47474a";
    const description = wrap(
      c,
      sub,
      maxText * (wide ? 0.98 : 0.78),
      square ? 31 : 37,
      450,
      -0.019,
      2,
    );
    const sentences = sub.split(/(?<=\.)\s+/);
    if (
      !wide &&
      sentences.length === 2 &&
      sentences.every((line) => c.measureText(line).width <= maxText)
    ) {
      description.lines = sentences;
    }
    for (const line of description.lines) {
      c.fillText(line, left, top + description.size * 0.63, maxText);
      top += description.size * 1.3;
    }
    c.restore();

    const features = slides(design);
    if (split) {
      const n = design.slide % features.length;
      const feature =
        features[n].split(" ").find((part) => /\d/.test(part)) || features[n].split(" ")[0];
      c.fillStyle = crimson;
      font(c, wide ? 152 : 115, 790, -6);
      c.fillText(feature, left - 4, h * (tall ? 0.647 : 0.719), maxText);
      font(c, 24, 500, 1, "IBM Plex Mono");
      c.fillStyle = black;
      c.fillText(
        `0${n + 1} / 0${features.length}   ${features[n]}`,
        left,
        h * (tall ? 0.71 : 0.801),
        maxText,
      );
    } else {
      const pillH = square ? 53 : 60;
      const gap = square ? 12 : 16;
      const base = Math.max(top + 43, h * (tall ? 0.582 : wide ? 0.716 : 0.647));
      let x = left;
      specs.filter(Boolean).forEach((spec, i) => {
        const py = base + (wide ? 0 : i * (pillH + gap));
        const maxPill = wide ? 296 : 460;
        font(c, wide ? 22 : 25, 500, -0.5, "IBM Plex Mono");
        const pw = Math.min(maxPill, c.measureText(spec).width + 92);
        box(
          c,
          x,
          py,
          pw,
          pillH,
          pillH / 2,
          dark ? "#262327be" : red ? "#ffffff16" : "#ffffffb5",
          dark ? "#ffffff47" : red ? "#ffffff75" : "#d0ced0",
        );
        icon(c, i, x + 22, py + pillH / 2 - 15, 30, highlight);
        c.fillStyle = color;
        c.fillText(spec, x + 67, py + pillH / 2 + 1, pw - 88);
        if (wide) x += pw + gap;
      });
    }
  }

  const logoWidth = wide ? 168 : 148;
  c.save();
  if (color.toUpperCase() !== white) c.filter = "brightness(0)";
  c.drawImage(
    assets.logo,
    left,
    margin,
    logoWidth,
    (logoWidth * assets.logo.height) / assets.logo.width,
  );
  c.restore();
  c.textAlign = "right";
  c.fillStyle = split ? white : color;
  font(c, wide ? 24 : 19, 700, 3.8, "Manrope");
  c.fillText("BRIGHTER TOGETHER", w - left, margin + 33);
  c.textAlign = "left";

  const inverse = red || style?.name === "Type Stack" || style?.name === "Red Rush";
  if (cta) {
    font(c, 27, 680, -0.5);
    const buttonW = Math.min(401, c.measureText(cta).width + 127);
    box(c, left, footer - 41, buttonW, 82, 13, inverse ? white : crimson);
    c.fillStyle = inverse ? crimson : white;
    c.fillText(cta, left + 32, footer, buttonW - 121);
    icon(c, 3, left + buttonW - 65, footer - 16, 32, inverse ? crimson : white);
  }
  let right = w - left;
  if (assets.qr) {
    box(c, right - 122, footer - 65, 122, 122, 6, white);
    c.drawImage(assets.qr, right - 117, footer - 60, 112, 112);
    right -= 154;
  }
  if (design.badge) {
    box(c, right - 168, footer - 37, 168, 74, 9, white);
    if (assets.badge) {
      const ratio = Math.min(152 / assets.badge.width, 64 / assets.badge.height);
      const bw = assets.badge.width * ratio,
        bh = assets.badge.height * ratio;
      c.drawImage(assets.badge, right - 84 - bw / 2, footer - bh / 2, bw, bh);
    } else {
      font(c, 25, 800, -0.8);
      c.fillStyle = crimson;
      c.fillText("E-Katalog", right - 144, footer);
    }
    right -= 197;
  }
  c.textAlign = "right";
  font(c, wide ? 30 : 26, 560, 0.45);
  const stacked = !wide && ((design.badge && design.qr) || (split && (design.qr || design.badge)));
  c.fillStyle = split && !stacked ? white : color;
  c.textAlign = stacked ? "left" : "right";
  c.fillText("www.hpf.co.id", stacked ? left : right, stacked ? footer + 68 : footer, 224);
  c.restore();
}
