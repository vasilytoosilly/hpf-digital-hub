// The film combines a transparent WebGL surface with HTML type and SVG callouts.
// Use the live layout for positions, tracking, opacity and transforms, without
// rasterizing the entire browser window or including player chrome.
export async function createCompositor(screen: HTMLCanvasElement, width: number, height: number) {
  const film = screen.parentElement!;
  const output = document.createElement("canvas");
  output.width = width;
  output.height = height;
  const ctx = output.getContext("2d", { alpha: false })!;
  const logo = new Image();
  logo.src = "/hpf.svg";
  await Promise.all([logo.decode(), document.fonts.ready]);
  const range = document.createRange();

  function gradient(horizontal: boolean, ...stops: [number, string][]) {
    const g = ctx.createLinearGradient(0, 0, horizontal ? width : 0, horizontal ? 0 : height);
    for (const [position, color] of stops) g.addColorStop(position, color);
    return g;
  }
  const floor = gradient(
    false,
    [0.76, "transparent"],
    [0.83, "#41303966"],
    [0.89, "#151419cc"],
    [1, "#030305"],
  );
  const studio = gradient(
    false,
    [0, "#0008"],
    [0.32, "transparent"],
    [0.78, "transparent"],
    [1, "#0006"],
  );
  const shades = [
    gradient(false, [0, "#000d"], [0.41, "transparent"]),
    studio,
    gradient(false, [0.32, "transparent"], [0.5, "#0404053b"], [0.95, "#010103e6"]),
    gradient(true, [0, "#030306e0"], [0.64, "transparent"]),
    studio,
  ];

  function overlay(node: Element, bounds: DOMRect) {
    const style = getComputedStyle(node);
    if (+style.opacity === 0) return;
    ctx.save();
    ctx.globalAlpha *= +style.opacity;
    if (node instanceof HTMLImageElement || node.matches(".hud i")) {
      const box = node.getBoundingClientRect();
      const x = box.left - bounds.left,
        y = box.top - bounds.top;
      if (node instanceof HTMLImageElement) ctx.drawImage(logo, x, y, box.width, box.height);
      else {
        ctx.beginPath();
        ctx.arc(x + box.width / 2, y + box.height / 2, box.width / 2, 0, 2 * Math.PI);
        ctx.fillStyle = style.backgroundColor;
        ctx.shadowColor = "#fe2241";
        ctx.shadowBlur = (box.width * width) / bounds.width;
        ctx.fill();
      }
    } else if (node instanceof SVGPolylineElement) {
      const points = Array.from(node.points, (p) => [
        (p.x * bounds.width) / 100,
        (p.y * bounds.height) / 100,
      ]);
      const length = points
        .slice(1)
        .reduce((d, [x, y], i) => d + Math.hypot(x - points[i][0], y - points[i][1]), 0);
      ctx.beginPath();
      for (const [x, y] of points) ctx.lineTo(x, y);
      ctx.strokeStyle = style.stroke;
      ctx.setLineDash([length, length]);
      ctx.lineDashOffset = Number(node.getAttribute("stroke-dashoffset")) * length;
      ctx.stroke();
    } else {
      for (const child of node.childNodes) {
        if (child instanceof Element) {
          overlay(child, bounds);
        } else if (child instanceof Text && child.data.trim()) {
          range.selectNodeContents(child);
          const rect = range.getBoundingClientRect();
          const text = style.textTransform === "uppercase" ? child.data.toUpperCase() : child.data;
          ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
          ctx.letterSpacing = style.letterSpacing === "normal" ? "0px" : style.letterSpacing;
          ctx.fillStyle = style.color;
          const metrics = ctx.measureText(text);
          const baseline =
            (rect.height + metrics.fontBoundingBoxAscent - metrics.fontBoundingBoxDescent) / 2;
          ctx.fillText(text, rect.left - bounds.left, rect.top - bounds.top + baseline);
        }
      }
    }
    ctx.restore();
  }

  function compose(shot: number) {
    const bounds = film.getBoundingClientRect();
    if (!bounds.width || !bounds.height) throw new Error("Film viewport unavailable.");
    const halo = film.querySelector<HTMLElement>(".halo")!;
    const dx = (new DOMMatrixReadOnly(getComputedStyle(halo).transform).m41 / bounds.width) * width;
    ctx.globalAlpha = 1;
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, width, height);
    ctx.save();
    ctx.globalAlpha = +halo.style.opacity;
    ctx.translate(dx + width * 0.5, height * 0.57);
    ctx.scale(width * 0.68, height * 0.58);
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    glow.addColorStop(0, "#fa193d");
    glow.addColorStop(0.23, "#8f061c");
    glow.addColorStop(0.51, "#35040d");
    glow.addColorStop(0.82, "#080507");
    glow.addColorStop(1, "black");
    ctx.fillStyle = glow;
    ctx.fillRect(-0.5 / 0.68, -0.57 / 0.58, 1 / 0.68, 1 / 0.58);
    ctx.restore();
    ctx.globalAlpha = +film.querySelector<HTMLElement>(".floor")!.style.opacity;
    ctx.fillStyle = floor;
    ctx.fillRect(0, 0, width, height);
    ctx.globalAlpha = +screen.style.opacity;
    ctx.drawImage(screen, 0, 0, width, height);
    if (shades[shot]) {
      ctx.globalAlpha = +film.querySelector<HTMLElement>(".shade")!.style.opacity;
      ctx.fillStyle = shades[shot];
      ctx.fillRect(0, 0, width, height);
    }
    ctx.save();
    ctx.globalAlpha = 1;
    ctx.scale(width / bounds.width, height / bounds.height);
    overlay(film.lastElementChild!, bounds);
    ctx.restore();
    ctx.globalAlpha = 1 - Number(film.style.opacity);
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, width, height);
  }
  return { output, compose };
}
