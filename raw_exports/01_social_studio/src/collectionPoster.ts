import { formats, products, type Design } from "./catalog";
import { box, font, wrap } from "./drawing";
import type { Style } from "./templates";

type Context = CanvasRenderingContext2D;
type Frame = { x: number; y: number; w: number; h: number };
const tau = Math.PI * 2;

// Draw in product-local coordinates so the scene can move between the rows
// of a portrait layout and the columns of a banner.
function scene(c: Context, style: Style, frame: Frame, motion: number) {
  const { x, y, w, h } = frame;
  const { name, accent, ink } = style;
  const r = Math.min(w, h) / 2;
  c.save();
  c.translate(x + w / 2, y + h / 2);
  const stroke = (color: string, width = 2) => {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  };
  const line = (x1: number, y1: number, x2: number, y2: number, color: string, width = 2) => {
    c.beginPath();
    c.moveTo(x1, y1);
    c.lineTo(x2, y2);
    stroke(color, width);
  };
  const oval = (rx: number, ry: number, cy = 0, turn = 0) => {
    c.beginPath();
    c.ellipse(0, cy, rx, ry, turn, 0, tau);
  };
  const glow = (radius: number, color: string) => {
    const light = c.createRadialGradient(0, 0, 0, 0, 0, radius);
    light.addColorStop(0, color);
    light.addColorStop(1, color + "00");
    c.fillStyle = light;
    c.fillRect(-radius, -radius, radius * 2, radius * 2);
  };
  const clip = () => {
    c.beginPath();
    c.rect(-w / 2, -h / 2, w, h);
    c.clip();
  };

  switch (name) {
    case "Solar Eclipse": {
      const size = r * (0.78 + 0.04 * motion);
      glow(r * 1.55, "#ff6320");
      c.shadowBlur = 42;
      c.shadowColor = "#ff8948";
      oval(size, size);
      c.fillStyle = "#1c0d0a";
      c.fill();
      stroke("#ffddab", 5);
      for (let i = 1; i <= 3; i++) {
        oval(size + i * 15, size + i * 15);
        stroke("#ffb17b57", 1.5);
      }
      break;
    }
    case "Crystal Steps":
      for (let i = 0; i < 5; i++) {
        const step = c.createLinearGradient(-w / 2, 0, w / 2, 0);
        step.addColorStop(0, "#fcfdff");
        step.addColorStop(0.7, "#aebad4");
        step.addColorStop(0.705, "#929ebd");
        step.addColorStop(1, "#c6cde1");
        c.fillStyle = step;
        c.fillRect(-w * 0.5 - i * 32, -h * 0.47 + i * h * 0.2, w, h * 0.192);
        line(
          -w * 0.5 - i * 32,
          -h * 0.47 + i * h * 0.2,
          w * 0.5 - i * 32,
          -h * 0.47 + i * h * 0.2,
          "#ffffff",
          4,
        );
      }
      break;
    case "Laser Tunnel":
      glow(r * 1.55, "#99076b");
      for (let i = 0; i < 9; i++) {
        const s = 0.93 - i * 0.085 + motion * 0.035;
        c.rotate(0.021 + motion * 0.007);
        box(
          c,
          (-w * s) / 2,
          (-h * s) / 2,
          w * s,
          h * s,
          26,
          "transparent",
          i % 2 ? "#bd74ff" : "#ff418e",
        );
        stroke(i % 2 ? "#8e61ff" : "#ff146c", 4);
      }
      break;
    case "Rose Gallery":
      for (let i = 0; i < 5; i++) {
        const a = r * (1.27 - i * 0.14);
        const b = h * (0.48 - i * 0.036);
        c.beginPath();
        c.roundRect(-a, -b, 2 * a, b + h * 0.48, [a, a, 0, 0]);
        c.fillStyle = ["#eacac0", "#f4dbd0", "#deafa4", "#eabdb3", "#b5827c"][i];
        c.fill();
        stroke("#ffebe2", 3);
      }
      break;
    case "Type Stack":
      clip();
      c.textAlign = "center";
      font(c, h * 0.48, 900, -h * 0.03);
      for (let i = -1; i <= 1; i++) {
        const offset = i * motion * 60;
        c.strokeStyle = "#ffffffa6";
        c.lineWidth = 2;
        c.strokeText("HPF HPF", offset, i * h * 0.36, w + 160);
        if (!i) {
          c.fillStyle = "#ffffff";
          c.fillText("HPF HPF", 0, 0, w + 160);
        }
      }
      break;
    case "Ink Edition":
      oval(r * 0.95, r * 0.95, -h * 0.1);
      c.fillStyle = accent;
      c.fill();
      for (let i = 0; i < 14; i++)
        line(-w * 0.49, h * 0.21 + i * 11, w * 0.49, h * 0.21 + i * 11, ink, 3);
      line(w * 0.54, -h * 0.5, w * 0.54, h * 0.5, ink);
      break;
    case "Cut Paper":
      clip();
      c.rotate(0.16);
      c.fillStyle = "#efefeb";
      c.fillRect(-w * 0.35, -h * 0.59, w * 0.84, h * 1.16);
      c.rotate(-0.36);
      c.fillStyle = "#c8102e";
      c.fillRect(-w * 0.31, -h * 0.51, w * 0.9, h * 1.01);
      for (let i = 0; i < 4; i++)
        line(-w * 0.32 - i * 11, -h * 0.51, -w * 0.32 - i * 11, h * 0.5, "#c8102e", 4);
      break;
    case "Feature Index":
      box(c, -w / 2, -h / 2, w, h, 0, "#292c30", "#55585a");
      clip();
      font(c, h * 0.62, 800, -h * 0.053);
      c.fillStyle = "#ffffff0c";
      c.fillText("01", -w * 0.48, 0, w);
      for (const side of [-1, 1])
        line(-w * 0.46, h * 0.45 * side, w * 0.46, h * 0.45 * side, accent);
      break;
    case "Blueprint":
      for (let i = -4; i <= 4; i++) {
        const px = i * w * 0.11;
        line(px, -h * 0.45 - 8, px, -h * 0.45 + 8, accent, 2);
      }
      line(-w * 0.45, -h * 0.45, w * 0.45, -h * 0.45, accent);
      line(-w * 0.45, h * 0.45, w * 0.45, h * 0.45, accent);
      c.setLineDash([10, 9]);
      for (const side of [-1, 1])
        line(side * w * 0.42, -h * 0.49, side * w * 0.42, h * 0.49, accent);
      oval(r * 0.91, r * 0.91);
      stroke(ink);
      break;
    case "Focus Lock":
      oval(r * 0.92, r * 0.92);
      c.fillStyle = "#fafafa";
      c.fill();
      stroke("#bac0c0");
      for (let i = 0; i < 80; i++) {
        c.rotate(tau / 80);
        line(0, r * 0.95, 0, r * (i % 10 ? 0.98 : 1.06), i % 10 ? "#959999" : accent, 2);
      }
      for (const dx of [-1, 1])
        for (const dy of [-1, 1]) {
          line(dx * w * 0.42, dy * h * 0.42, dx * w * 0.42, dy * h * 0.32, accent, 5);
          line(
            dx * w * 0.42,
            dy * h * 0.42,
            dx * w * 0.42 - dx * h * 0.1,
            dy * h * 0.42,
            accent,
            5,
          );
        }
      break;
    case "Signal Wave":
      glow(r * 1.68, "#007368");
      for (let i = -34; i <= 34; i++) {
        const k = i / 34;
        const length =
          h *
          (0.04 + 0.41 * Math.cos(k * 1.42) ** 2 * (0.3 + 0.7 * Math.sin(k * 8 + motion * 2) ** 2));
        line(k * w * 0.55, -length, k * w * 0.55, length, accent, 4);
      }
      break;
    case "Pixel Matrix": {
      const unit = w / 15;
      for (let i = -7; i <= 7; i++)
        for (let j = 0; j < Math.floor(h / unit); j++) {
          const t = i * 22 + j * 91;
          c.globalAlpha = 0.14 + 0.86 * Math.abs(Math.sin(t + motion));
          c.fillStyle = i % 3 === 0 ? "#ff445a" : "#c8102e";
          const size = unit * (0.21 + 0.7 * Math.abs(Math.sin(t * 0.32)));
          c.fillRect(i * unit - size / 2, -h * 0.5 + j * unit, size, size);
        }
      break;
    }
    case "Porcelain": {
      const porcelain = c.createLinearGradient(0, -r, 0, r);
      porcelain.addColorStop(0, "#f8f7f4");
      porcelain.addColorStop(1, "#e2dfdb");
      oval(r * 1.28, r * 0.94);
      c.fillStyle = porcelain;
      c.fill();
      oval(r * 0.84, r * 0.085, h * 0.427);
      c.fillStyle = "#d1cfc9";
      c.fill();
      break;
    }
    case "Midnight Orbit":
      glow(r * 1.34, "#464578");
      for (let i = -5; i <= 5; i++) {
        oval(r * 1.06, r * 0.53, 0, i * 0.16 + motion * 0.22);
        stroke(i === 0 ? "#ffffff" : "#9aa1ee99", i === 0 ? 3 : 1.6);
      }
      break;
    case "Swiss Grid":
      c.fillStyle = accent;
      c.fillRect(-w * 0.5, -h * 0.5, w, h);
      for (let i = 1; i < 4; i++) {
        line(-w * 0.5 + i * w * 0.25, -h * 0.5, -w * 0.5 + i * w * 0.25, h * 0.5, "#ffffff54");
        line(-w * 0.5, -h * 0.5 + i * h * 0.25, w * 0.5, -h * 0.5 + i * h * 0.25, "#ffffff54");
      }
      break;
    case "Sage Studio":
      clip();
      c.fillStyle = "#bacab2";
      c.fillRect(-w / 2, -h / 2, w, h);
      c.fillStyle = "#f7f6dc";
      oval(r * 0.71, r * 0.71, -r * 0.09);
      c.fill();
      for (let i = 0; i < 3; i++) {
        c.fillStyle = ["#8fa995", "#668874", "#416853"][i];
        c.beginPath();
        c.ellipse(
          i % 2 ? w * 0.33 : -w * 0.31,
          h * (0.39 + i * 0.12),
          w * 0.62,
          h * 0.44,
          i % 2 ? -0.24 : 0.23,
          0,
          tau,
        );
        c.fill();
      }
      break;
    case "Red Rush":
      clip();
      c.rotate(-0.52);
      for (let i = -11; i <= 11; i++) {
        const end = w * (0.34 + 0.27 * Math.sin(i * 0.8 + motion));
        line(-w, i * h * 0.041, end, i * h * 0.041, i % 3 ? "#ed1d38" : "#ff5464", i % 3 ? 24 : 5);
      }
      line(-w, 0, w * 0.61, 0, "#fff", h * 0.18);
      break;
    case "Encore":
      glow(r * 1.7, "#b30031");
      for (let i = 0; i < 5; i++) {
        oval(w * (0.31 + i * 0.041), r * (0.065 + i * 0.019), h * 0.38);
        stroke("#fa184e88", 2.5);
      }
      break;
    case "Silk Ribbon":
      for (let i = 0; i <= 65; i++) {
        const k = i / 65;
        c.beginPath();
        c.moveTo(-w * 0.54, h * (0.45 - 0.33 * k));
        c.bezierCurveTo(
          -w * 0.27,
          h * (-0.56 + k * 0.32),
          w * 0.21,
          h * (0.45 - k * 0.68 + motion * 0.08),
          w * 0.68,
          -h * (0.16 + 0.3 * k),
        );
        stroke(`hsl(350 88% ${40 + k * 35}%)`, 3);
      }
      break;
    case "Ultra Violet":
      glow(r * 1.7, "#782adb");
      c.rotate(motion * 0.19);
      for (let i = 0; i < 120; i++) {
        c.rotate(tau / 120);
        line(
          0,
          r * 0.46,
          0,
          r * (0.82 + 0.16 * Math.sin((i * tau) / 15)),
          i % 2 ? "#fc95ff" : "#9263fa",
          4,
        );
      }
      break;
  }
  c.restore();
}

function productImage(
  c: Context,
  hero: HTMLImageElement,
  design: Design,
  style: Style,
  frame: Frame,
  pageHeight: number,
  motion: number,
) {
  const { x, y, w, h } = frame;
  const encore = style.name === "Encore";
  const tilted = ["Red Rush", "Type Stack", "Cut Paper", "Laser Tunnel"].includes(style.name);
  const aspect = hero.width / hero.height;
  const height =
    ((Math.min(h * 0.91, (w * (encore ? 0.49 : 0.91)) / aspect) * design.scale) / 100) *
    (1 + 0.036 * motion);
  const width = height * aspect;
  c.save();
  c.translate(x + w / 2, y + h / 2 + (design.offset * pageHeight) / 100 - motion * 7);
  if (tilted) c.rotate((style.name === "Red Rush" ? -1 : 1) * (0.093 - motion * 0.025));
  c.shadowColor = "#09041155";
  c.shadowOffsetY = 18;
  c.shadowBlur = 26;
  if (encore) {
    for (const side of [-1, 1]) {
      c.save();
      c.translate(side * w * (0.26 + motion * 0.025), 0);
      c.rotate(0.12 * side);
      c.globalAlpha = 0.8;
      c.drawImage(hero, -width * 0.38, -height * 0.38, width * 0.76, height * 0.76);
      c.restore();
    }
  }
  c.drawImage(hero, -width / 2, -height / 2, width, height);
  c.restore();
}

function specList(c: Context, style: Style, specs: string[], frame: Frame, row: boolean) {
  const { ink, accent, type } = style;
  const { x, y, w, h } = frame;
  const cellW = row ? w / specs.length : w;
  const cellH = row ? h : h / specs.length;
  c.textAlign = "left";
  specs.forEach((spec, i) => {
    const px = x + (row ? i * cellW : 0);
    const py = y + (row ? 0 : i * cellH);
    const mid = py + cellH / 2;
    const end = cellW - (row ? 12 : 0);
    const labelSize = row ? 22 : 25;
    font(c, labelSize, 500, -0.6, "IBM Plex Mono");
    if (type === "technical" || type === "editorial") {
      c.fillStyle = ink + "55";
      c.fillRect(px, py, end, 2);
      c.fillStyle = accent;
      c.fillText(type === "technical" ? `[0${i + 1}]` : `0${i + 1}`, px, mid);
      const offset = type === "technical" ? 68 : 48;
      c.fillStyle = ink;
      c.fillText(spec, px + offset, mid, end - offset - 8);
    } else if (type === "minimal") {
      const textWidth = Math.min(c.measureText(spec).width, end - 36);
      const start = px + (row ? (end - textWidth - 33) / 2 : 0);
      box(c, start, mid - 6, 12, 12, 6, accent);
      c.fillStyle = ink;
      c.fillText(spec, start + 28, mid, end - 36);
    } else {
      const impact = type === "impact";
      const bh = Math.min(cellH - 9, 60);
      const bw = row ? end : Math.min(end, c.measureText(spec).width + 56);
      box(c, px, mid - bh / 2, bw, bh, impact ? 0 : bh / 2, impact ? ink : ink + "10", ink + "5a");
      c.textAlign = "center";
      c.fillStyle = impact ? style.paper : ink;
      c.fillText(spec, px + bw / 2, mid, bw - 22);
    }
  });
}

export function renderCollection(
  c: Context,
  design: Design,
  hero: HTMLImageElement,
  style: Style,
  motion: number,
  margin: number,
  top: number,
  bottom: number,
) {
  const { width: w, height: h } = formats[design.format];
  const { headline, sub, specs } = design[design.language];
  const active = specs.filter(Boolean);
  const { layout, ink, accent, type } = style;
  const vertical = w <= h && (layout === "top" || layout === "bottom");
  const copyFirst = layout === "left" || layout === "top";
  const inner = w - 2 * margin;
  const height = bottom - top;
  const span = vertical ? inner : inner * 0.456;
  const start = vertical || copyFirst ? margin : w - margin - span;
  const textX = vertical ? w / 2 : start;
  const impact = type === "impact";
  const technical = type === "technical";
  const minimal = type === "minimal";
  const titleSize = vertical ? Math.min(92, height * 0.089) : w > h ? 111 : h === w ? 87 : 106;
  const labelSize = vertical ? 20 : 22;
  const weight = impact ? 900 : minimal ? 540 : technical ? 650 : 790;
  const title = wrap(
    c,
    impact || technical ? headline.toUpperCase() : headline,
    span,
    titleSize,
    weight,
    -0.052,
    vertical ? 2 : 3,
  );
  const description = wrap(c, sub, span, vertical ? 29 : 32, 450, -0.015, 2);
  const labelHeight = vertical ? 40 : 60;
  const lineHeight = title.size * 1.015;
  const textHeight =
    labelHeight +
    lineHeight * title.lines.length +
    description.lines.length * description.size * 1.28 +
    20;
  const specHeight = active.length
    ? vertical
      ? 72
      : active.length * Math.min(74, height * 0.096)
    : 0;
  const gap = vertical ? 26 : Math.min(68, height * 0.07);
  const textTop = vertical
    ? copyFirst
      ? top
      : bottom - specHeight - textHeight - gap
    : top + (height - textHeight - specHeight - gap) / 2;
  const frame: Frame = vertical
    ? {
        x: margin,
        w: inner,
        y: copyFirst ? top + textHeight + gap : top,
        h: height - specHeight - textHeight - 2 * gap,
      }
    : {
        x: copyFirst ? w - margin - inner * 0.45 : margin,
        w: inner * 0.45,
        y: top,
        h: height,
      };
  c.save();
  c.fillStyle = style.paper;
  c.fillRect(0, 0, w, h);
  if (style.name === "Blueprint") {
    c.fillStyle = "#d2e3ff1a";
    for (let x = 0; x < w; x += 48) c.fillRect(x, 0, 1.3, h);
    for (let y = 0; y < h; y += 48) c.fillRect(0, y, w, 1.3);
  }
  if (type === "editorial") {
    c.fillStyle = ink + "aa";
    c.fillRect(margin, top - 21, inner, 2);
    c.fillRect(margin, bottom + 20, inner, 2);
  }
  scene(c, style, frame, motion);
  productImage(c, hero, design, style, frame, h, motion);
  c.textAlign = vertical ? "center" : "left";
  const group = products[design.index].group.toUpperCase();
  const labelY = textTop + labelSize / 2;
  font(c, labelSize, 500, technical ? 2 : 3, "IBM Plex Mono");
  c.fillStyle = accent;
  c.fillText(technical ? `+ ${group} +` : group, textX, labelY, span);
  c.fillStyle = ink;
  font(c, title.size, weight, -0.052 * title.size);
  let baseline = textTop + labelHeight;
  for (const line of title.lines) {
    c.fillText(line, textX, baseline + lineHeight / 2, span);
    baseline += lineHeight;
  }
  baseline += 20;
  c.fillStyle = ink + "d9";
  font(c, description.size, 450, -0.015 * description.size);
  for (const line of description.lines) {
    c.fillText(line, textX, baseline + description.size * 0.6, span);
    baseline += description.size * 1.28;
  }
  if (active.length)
    specList(
      c,
      style,
      active,
      {
        x: start,
        y: vertical ? bottom - specHeight : textTop + textHeight + gap,
        w: span,
        h: specHeight,
      },
      vertical,
    );
  c.restore();
}
