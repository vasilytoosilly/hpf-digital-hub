type Context = CanvasRenderingContext2D;

export function box(
  c: Context,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  bg: string,
  stroke?: string,
) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = bg;
  c.fill();
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = 1.5;
    c.stroke();
  }
}

export function font(c: Context, size: number, weight: number, tracking = 0, family = "Inter") {
  c.font = `${weight} ${size}px "${family}", sans-serif`;
  c.letterSpacing = `${tracking}px`;
}

// Fit copy to a bounded number of lines, including long user-supplied words.
export function wrap(
  c: Context,
  value: string,
  width: number,
  maxSize: number,
  weight: number,
  tracking: number,
  count: number,
) {
  let size = maxSize;
  let lines: string[];
  do {
    font(c, size, weight, tracking * size);
    lines = [""];
    for (const word of value.trim().split(/\s+/)) {
      const prev = lines[lines.length - 1];
      const next = prev ? `${prev} ${word}` : word;
      if (prev && c.measureText(next).width > width) lines.push(word);
      else lines[lines.length - 1] = next;
    }
    if (lines.length <= count && lines.every((line) => c.measureText(line).width <= width)) break;
    size -= 2;
  } while (size > 14);
  return { lines, size };
}
