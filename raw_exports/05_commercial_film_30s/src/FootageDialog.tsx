import { useRef, useState } from "react";
import { Eye, Layers, Upload, X } from "lucide-react";
import { acts, allShots, loadClip, type Library, type Clip } from "./footage";
import StudioDialog from "./StudioDialog";

export default function FootageDialog({
  library,
  act,
  assign,
  preview,
  close,
}: {
  library: Library;
  act: number;
  assign: (index: number, clip: Clip | null) => void;
  preview: (index: number) => void;
  close: () => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const slot = useRef(allShots);
  const [loading, setLoading] = useState<number | null>(null);
  const [error, setError] = useState("");
  const base = library.get(allShots);

  async function upload(file: File) {
    const index = slot.current;
    setError("");
    setLoading(index);
    try {
      assign(index, await loadClip(file));
    } catch {
      setError("Couldn’t read this file. Try another MP4, WebM or image.");
    } finally {
      setLoading(null);
    }
  }
  return (
    <StudioDialog title="Screen footage" close={loading === null ? close : undefined}>
      <p>
        Choose a default for the film or upload a separate clip or image for any shot. Individual
        clips start at the beginning of their shot.
      </p>
      <input
        ref={input}
        type="file"
        accept="image/*,video/mp4,video/webm"
        hidden
        onChange={(e) => {
          const selected = e.target.files?.[0];
          if (selected) void upload(selected);
          e.target.value = "";
        }}
      />
      <div className="slots">
        {[allShots, ...acts.keys()].map((i) => {
          const global = i === allShots;
          const title = global ? "All shots" : acts[i];
          const clip = library.get(i);
          const label =
            clip?.name ?? (!global && base ? `Default · ${base.name}` : "Original animation");
          return (
            <div
              key={i}
              className={`slot ${global ? "default-slot" : ""}`}
              aria-current={i === act || undefined}
            >
              <b>{global ? <Layers size={17} /> : `0${i + 1}`}</b>
              <div>
                <strong>{title}</strong>
                <small title={label}>{label}</small>
              </div>
              {!global && (
                <button
                  title={`Preview ${title}`}
                  aria-label={`Preview ${title}`}
                  disabled={loading !== null}
                  onClick={() => preview(i)}
                >
                  <Eye size={16} />
                </button>
              )}
              <button
                className="pick"
                disabled={loading !== null}
                aria-label={`${clip ? "Replace" : "Upload"} footage for ${title}`}
                onClick={() => {
                  slot.current = i;
                  input.current?.click();
                }}
              >
                <Upload size={14} />
                {loading === i ? "Loading…" : clip ? "Replace" : "Upload"}
              </button>
              {clip && (
                <button
                  aria-label={`Remove footage for ${title}`}
                  title="Remove footage"
                  disabled={loading !== null}
                  onClick={() => assign(i, null)}
                >
                  <X size={16} />
                </button>
              )}
            </div>
          );
        })}
      </div>
      {error && (
        <p className="panel-error" role="alert">
          {error}
        </p>
      )}
      <div className="panel-bottom">
        <small>MP4, WebM or image · Local to this session</small>
        <button className="primary" disabled={loading !== null} onClick={close}>
          Done
        </button>
      </div>
    </StudioDialog>
  );
}
