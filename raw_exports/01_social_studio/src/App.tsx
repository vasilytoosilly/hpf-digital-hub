import { useCallback, useEffect, useRef, useState } from "react";
import {
  Clapperboard,
  Download,
  Image as Photo,
  Maximize,
  Minus,
  Plus,
  Redo2,
  Scan,
  SlidersHorizontal,
  Undo2,
  X,
} from "lucide-react";
import QRCode from "qrcode";
import { formats, initialDesign, products, type Design } from "./catalog";
import Editor from "./Editor";
import { renderPoster, type Artwork } from "./poster";

function useHistory() {
  const [design, setDesign] = useState(initialDesign);
  const history = useRef({ past: [] as Design[], future: [] as Design[], key: "", at: 0 });
  const { past, future } = history.current;
  const change = (patch: Partial<Design>, key = "") => {
    if (Object.entries(patch).every(([k, value]) => design[k as keyof Design] === value)) return;
    const h = history.current;
    if (!key || h.key !== key || Date.now() - h.at > 700) {
      past.push(design);
      if (past.length > 60) past.shift();
    }
    future.length = 0;
    h.key = key;
    h.at = Date.now();
    setDesign({ ...design, ...patch });
  };
  const step = (forward: boolean) => {
    const next = (forward ? future : past).pop();
    if (!next) return;
    history.current.key = "";
    (forward ? past : future).push(design);
    setDesign(next);
  };
  return { design, change, step, canUndo: !!past.length, canRedo: !!future.length };
}

async function loadImage(src: string) {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

function usePoster(design: Design, animated: boolean, notify: (text: string) => void) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [artwork, setArtwork] = useState<Artwork>();
  const [ready, setReady] = useState(false);
  const { index, image, qr, qrImage, badge, badgeImage } = design;
  const product = products[index];
  const { width, height } = formats[design.format];
  useEffect(() => {
    let cancelled = false;
    setReady(false);
    async function prepare() {
      const code = qr
        ? qrImage || (await QRCode.toDataURL("https://hpf.co.id/", { width: 512, margin: 3 }))
        : "";
      const [logo, studio, hero, qrAsset, partner] = await Promise.all([
        loadImage("/hpf.png"),
        loadImage("/studio.webp"),
        loadImage(image || `/products/${product.id}.webp`),
        code ? loadImage(code) : undefined,
        badge && badgeImage ? loadImage(badgeImage) : undefined,
        document.fonts.load("790 120px Inter"),
        document.fonts.load("700 24px Manrope"),
        document.fonts.load('500 24px "IBM Plex Mono"'),
      ]);
      if (!cancelled) {
        setArtwork({ logo, studio, hero, qr: qrAsset, badge: partner });
        setReady(true);
      }
    }
    prepare().catch(() => {
      if (!cancelled) notify("An image or font could not be loaded.");
    });
    return () => {
      cancelled = true;
    };
  }, [image, product.id, qr, qrImage, badge, badgeImage, notify]);

  useEffect(() => {
    const context = canvas.current?.getContext("2d");
    if (!context || !artwork || !ready) return;
    const start = performance.now();
    let frame = 0;
    function draw(now: number) {
      renderPoster(context!, design, artwork!, now - start);
      if (animated) frame = requestAnimationFrame(draw);
    }
    draw(start);
    return () => cancelAnimationFrame(frame);
  }, [artwork, design, animated, ready]);

  const download = () => {
    canvas.current?.toBlob((blob) => {
      if (!blob) return notify("Unable to export this image.");
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `HPF-${product.id}-${width}x${height}${design.template === 3 ? `-${design.slide + 1}` : ""}.png`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    }, "image/png");
  };
  return { canvas, ready, download, width, height, artwork };
}

export default function App() {
  const { design, change, step, canUndo, canRedo } = useHistory();
  const [animated, setAnimated] = useState(false);
  const [capture, setCapture] = useState(false);
  const [mobileEditor, setMobileEditor] = useState(false);
  const [zoom, setZoom] = useState(100);
  const [notice, setNotice] = useState("");
  const timer = useRef<number>(0);
  const notify = useCallback((text: string) => {
    setNotice(text);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setNotice(""), 3500);
  }, []);
  const { canvas, ready, download, width, height, artwork } = usePoster(design, animated, notify);
  const viewport = useRef<HTMLDivElement>(null);
  const level = capture ? 1 : zoom / 100;

  useEffect(() => {
    const view = viewport.current;
    if (view) {
      view.scrollTop = (view.scrollHeight - view.clientHeight) / 2;
      view.scrollLeft = (view.scrollWidth - view.clientWidth) / 2;
    }
  }, [level, width, height, capture, mobileEditor]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (document.querySelector("dialog[open]")) return;
      if (e.key === "Escape") {
        setCapture(false);
        setMobileEditor(false);
        return;
      }
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (!e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === "h" && !e.repeat) {
        setCapture((c) => !c);
      }
      if (!capture && (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        step(e.shiftKey);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [capture, step]);

  return (
    <div className={`studio ${capture ? "capture" : ""} ${mobileEditor ? "editing" : ""}`}>
      <header className="app-header flex items-center">
        <img src="/hpf.png" alt="HPF" className="wordmark" />
        <span className="header-rule" />
        <h1>Social Studio</h1>
        <div className="ml-auto flex items-center gap-1">
          <button
            className="icon-btn"
            title="Undo"
            aria-label="Undo"
            disabled={!canUndo}
            onClick={() => step(false)}
          >
            <Undo2 size={18} />
          </button>
          <button
            className="icon-btn"
            title="Redo"
            aria-label="Redo"
            disabled={!canRedo}
            onClick={() => step(true)}
          >
            <Redo2 size={18} />
          </button>
          <span className="header-rule action-rule" />
          <button
            className="action capture-btn"
            aria-label="Capture mode (H)"
            title="Capture mode — press H or Esc to exit"
            onClick={() => setCapture(true)}
          >
            <Scan size={17} />
            <span>Capture mode</span>
            <kbd>H</kbd>
          </button>
          <button className="action export-btn" onClick={download} disabled={!ready}>
            <Download size={17} /> <span>Export PNG</span>
          </button>
        </div>
      </header>

      <aside aria-label="Design controls">
        <div className="mobile-title items-center justify-between">
          <strong>Edit design</strong>
          <button
            aria-label="Close editor"
            className="icon-btn"
            onClick={() => setMobileEditor(false)}
          >
            <X size={18} />
          </button>
        </div>
        <Editor design={design} artwork={artwork} change={change} notify={notify} />
      </aside>

      <main className="workspace">
        <div className="workspace-top flex items-center justify-between">
          <div className="preview-info flex items-center">
            <span className="live-dot" />
            <span className="live-label">Live preview</span>
            <span className="dimensions mono">
              {width} × {height} px
            </span>
          </div>
          <div className="segment motion" aria-label="Motion">
            <button aria-pressed={!animated} onClick={() => setAnimated(false)}>
              <Photo size={15} />
              Static
            </button>
            <button
              title="Play a seamless 8-second loop"
              aria-pressed={animated}
              onClick={() => setAnimated(true)}
            >
              <Clapperboard size={15} />
              Animated
            </button>
          </div>
        </div>
        <div className="stage" ref={viewport}>
          <div className="canvas-holder">
            <canvas
              ref={canvas}
              width={width}
              height={height}
              aria-label={`${products[design.index].name} ${formats[design.format].name} preview`}
              style={{
                width: `min(${level * 100}cqw,${(level * 100 * width) / height}cqh)`,
                aspectRatio: `${width}/${height}`,
              }}
              onClick={() => {
                if (capture) setCapture(false);
              }}
            />
          </div>
        </div>
        <div className="workspace-bottom flex items-center justify-center gap-3">
          <button className="action edit-btn" onClick={() => setMobileEditor(!mobileEditor)}>
            <SlidersHorizontal size={15} />
            {mobileEditor ? "Done" : "Edit design"}
          </button>
          <div className="zoom flex items-center">
            <button
              className="icon-btn"
              disabled={zoom <= 25}
              aria-label="Zoom out"
              onClick={() => setZoom(zoom - 25)}
            >
              <Minus size={16} />
            </button>
            <button title="Reset zoom" className="mono zoom-value" onClick={() => setZoom(100)}>
              {zoom}%
            </button>
            <button
              className="icon-btn"
              disabled={zoom >= 300}
              aria-label="Zoom in"
              onClick={() => setZoom(zoom + 25)}
            >
              <Plus size={16} />
            </button>
            <span className="zoom-rule" />
            <button
              title="Fit to workspace"
              aria-label="Fit to workspace"
              className="icon-btn"
              onClick={() => setZoom(100)}
            >
              <Maximize size={15} />
            </button>
          </div>
        </div>
      </main>
      {!capture && notice && (
        <div role="status" className="notice">
          {notice}
        </div>
      )}
    </div>
  );
}
