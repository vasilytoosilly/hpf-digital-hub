import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { RotateCcw, Upload, X } from "lucide-react";

type Asset = { url: string; video: boolean };
type Site = {
  id: boolean;
  t: (en: string, id: string) => string;
  editing: boolean;
  assets: Record<string, Asset>;
  replace: (slot: string, file?: File) => void;
};

export const SiteContext = createContext<Site>(null!);
export const useSite = () => useContext(SiteContext);

export function useAssets() {
  const [assets, setAssets] = useState<Record<string, Asset>>({});
  const urls = useRef(new Set<string>());
  useEffect(() => {
    const active = urls.current;
    return () => active.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  function replace(slot: string, file?: File) {
    const next = { ...assets };
    if (next[slot]) {
      URL.revokeObjectURL(next[slot].url);
      urls.current.delete(next[slot].url);
      delete next[slot];
    }
    if (file) {
      const url = URL.createObjectURL(file);
      urls.current.add(url);
      next[slot] = { url, video: file.type === "video/mp4" || /\.mp4$/i.test(file.name) };
    }
    setAssets(next);
  }
  return { assets, replace };
}

export default function Media({
  name,
  className = "",
  children,
  frame,
  progress,
  showDefault,
}: {
  name: string;
  className?: string;
  children: ReactNode;
  frame?: (content: ReactNode) => ReactNode;
  progress?: number;
  showDefault?: boolean;
}) {
  const { t, assets, editing, replace } = useSite();
  const [drag, setDrag] = useState(false);
  const [error, setError] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const clip = useRef<HTMLVideoElement>(null);
  const asset = assets[name];
  function scrub() {
    const video = clip.current;
    if (video && progress !== undefined && Number.isFinite(video.duration)) {
      video.currentTime = progress * video.duration;
    }
  }
  useEffect(scrub, [progress, asset]);
  function load(file?: File) {
    setDrag(false);
    if (!file) return;
    if (!/\.(png|mp4|jpe?g|webp)$/i.test(file.name)) {
      setError(true);
      return;
    }
    setError(false);
    replace(name, file);
  }
  const content =
    !asset || showDefault ? (
      children
    ) : asset.video ? (
      <video
        className="replacement"
        key={asset.url}
        ref={clip}
        src={asset.url}
        muted
        playsInline
        autoPlay={progress === undefined}
        loop
        onLoadedMetadata={scrub}
        onError={() => setError(true)}
      />
    ) : (
      <img className="replacement" src={asset.url} alt={name} onError={() => setError(true)} />
    );
  return (
    <div
      className={`media ${className} ${drag ? "dragging" : ""} ${asset ? "custom" : ""}`}
      onDragOver={
        editing
          ? (e) => {
              e.preventDefault();
              setDrag(true);
            }
          : undefined
      }
      onDragLeave={() => setDrag(false)}
      onDrop={
        editing
          ? (e) => {
              e.preventDefault();
              load(e.dataTransfer.files[0]);
            }
          : undefined
      }
    >
      {frame ? frame(content) : content}
      {editing && (
        <div className="slot-tools">
          <input
            hidden
            type="file"
            ref={input}
            accept=".mp4,.png,.jpg,.jpeg,.webp"
            onChange={(e) => {
              load(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <button
            onClick={() => input.current?.click()}
            title={t(
              "Drop or choose a local file for this preview",
              "Pilih file lokal untuk pratinjau ini",
            )}
          >
            <Upload size={14} />
            MP4 / PNG
          </button>
          {asset && (
            <button
              aria-label={t("Restore original", "Pulihkan media awal")}
              onClick={() => {
                replace(name);
                setError(false);
              }}
            >
              <RotateCcw size={14} />
            </button>
          )}
          {error && <span>{t("Try a valid PNG or MP4", "Gunakan PNG atau MP4 yang valid")}</span>}
        </div>
      )}
    </div>
  );
}

export function Modal({
  children,
  close,
  label,
  className,
}: {
  children: ReactNode;
  close: () => void;
  label: string;
  className: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const { t } = useSite();
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = "";
    };
  }, []);
  return (
    <dialog
      aria-label={label}
      ref={ref}
      className={className}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="relative">
        <button className="close" aria-label={t("Close", "Tutup")} onClick={close}>
          <X size={20} />
        </button>
        {children}
      </div>
    </dialog>
  );
}
