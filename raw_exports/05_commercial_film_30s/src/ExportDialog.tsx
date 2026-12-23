import { useEffect, useRef, useState } from "react";
import { Check, Download } from "lucide-react";
import type { Format } from "./studio";
import StudioDialog from "./StudioDialog";

export default function ExportDialog({
  format,
  canvas,
  audio,
  close,
  restore,
}: {
  format: Format;
  canvas: HTMLCanvasElement;
  audio?: AudioBuffer;
  close: () => void;
  restore: () => Promise<void>;
}) {
  const task = useRef<AbortController | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const filename = `HPF-Foldable-GOB-LED-Poster-${format.w}x${format.h}.mp4`;
  const busy = progress !== null;
  useEffect(
    () => () => {
      task.current?.abort();
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );

  async function start() {
    const controller = new AbortController();
    task.current = controller;
    setProgress(0);
    setError("");
    try {
      const { exportFilm } = await import("./exportFilm");
      const blob = await exportFilm(canvas, format, audio, controller.signal, setProgress);
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = filename;
      setUrl(link.href);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (exception) {
      if (!controller.signal.aborted)
        setError(
          exception instanceof Error ? exception.message : "Couldn’t export this film. Try again.",
        );
    } finally {
      task.current = null;
      if (canvas.isConnected) {
        try {
          await restore();
        } finally {
          setProgress(null);
        }
      }
    }
  }
  return (
    <StudioDialog
      title={busy ? "Exporting MP4" : url ? "Your MP4 is ready" : "Export MP4"}
      close={busy ? undefined : close}
    >
      <p>
        {busy
          ? "Keep this tab open while the film renders locally."
          : url
            ? "Your download has started. You can save another copy below."
            : "Render the full film with your selected footage, titles and effects, without the player controls."}
      </p>
      <dl className="export-details">
        <div>
          <dt>Format</dt>
          <dd>
            {format.name} · {format.label} · {format.w} × {format.h}
          </dd>
        </div>
        <div>
          <dt>Duration</dt>
          <dd>00:30 · 30 fps</dd>
        </div>
        <div>
          <dt>Soundtrack</dt>
          <dd>{audio ? "Included" : "Muted"}</dd>
        </div>
      </dl>
      {busy && (
        <div className="render-progress">
          <progress aria-label="Frames rendered" value={progress} max={900} />
          <span>{progress === 900 ? "Finalizing…" : `Frame ${progress} / 900`}</span>
          <span>{Math.floor(progress / 9)}%</span>
        </div>
      )}
      {error && (
        <p role="alert" className="panel-error">
          {error}
        </p>
      )}
      <div className="panel-bottom export-actions">
        {busy ? (
          <button className="upload" onClick={() => task.current?.abort()}>
            Cancel export
          </button>
        ) : url ? (
          <>
            <button onClick={close}>
              <Check size={15} />
              Done
            </button>
            <a href={url} download={filename} className="primary">
              <Download size={16} />
              Download MP4
            </a>
          </>
        ) : (
          <>
            <button onClick={close}>Cancel</button>
            <button className="primary" onClick={start}>
              <Download size={16} />
              Export &amp; download
            </button>
          </>
        )}
      </div>
    </StudioDialog>
  );
}
