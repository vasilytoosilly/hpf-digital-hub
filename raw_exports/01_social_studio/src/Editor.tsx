import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import {
  ArrowUpRight,
  BadgeCheck,
  Box,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  Maximize,
  QrCode,
  Type,
  Upload,
  X,
  type LucideIcon,
} from "lucide-react";
import { formats, preset, products, type Copy, type Design } from "./catalog";
import { renderPoster, slides, type Artwork } from "./poster";
import { templates, collections, pageSize, signature } from "./templates";

type EditorProps = {
  design: Design;
  artwork?: Artwork;
  change: (patch: Partial<Design>, key?: string) => void;
  notify: (message: string) => void;
};

function Section({
  name,
  icon: Icon,
  children,
  extra,
}: {
  name: string;
  icon: LucideIcon;
  children: ReactNode;
  extra?: ReactNode;
}) {
  const [open, setOpen] = useState(true);
  return (
    <section className="editor-section">
      <div className="flex items-center gap-3">
        <button
          className="section-title flex flex-1 items-center gap-2.5"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
        >
          <Icon size={17} />
          {name}
          <ChevronDown size={16} className={`ml-auto ${open ? "" : "-rotate-90"}`} />
        </button>
        {extra}
      </div>
      {open && <div className="section-body">{children}</div>}
    </section>
  );
}

function Thumbnail({ index }: { index: number }) {
  return (
    <div className={`thumbnail thumb-${index}`} aria-hidden>
      {index === 1 && <span className="marquee">HPF</span>}
      <div className="mini-copy">
        <i />
        {index === 3 ? (
          <>
            <b>
              39<span>mm</span>
            </b>
            <small>ULTRA SLIM</small>
          </>
        ) : index === 2 ? (
          <>
            Interactive
            <br />
            Flat Panel
          </>
        ) : (
          <>
            Foldable
            <br />
            GOB LED
            <br />
            Poster<span>.</span>
          </>
        )}
      </div>
      <img alt="" src={`/products/${index === 2 ? "android" : "gob"}.webp`} />
    </div>
  );
}

function TemplateCard({
  design,
  artwork,
  index,
  choose,
  compact = false,
}: {
  design: Design;
  artwork?: Artwork;
  index: number;
  choose: (i: number) => void;
  compact?: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const format = compact ? 3 : design.format;
  const { width, height } = formats[format];
  const name = templates[index];
  const scale = (compact ? 400 : 520) / Math.max(width, height);
  useEffect(() => {
    const c = canvas.current?.getContext("2d");
    if (!c || !artwork) return;
    c.setTransform(scale, 0, 0, scale, 0, 0);
    renderPoster(c, { ...design, template: index, format }, artwork);
  }, [artwork, design, format, index, scale]);
  return (
    <button
      className="template relative overflow-hidden"
      title={name}
      aria-label={name}
      aria-pressed={index === design.template}
      onClick={() => choose(index)}
    >
      {compact && index < signature.length ? (
        <Thumbnail index={index} />
      ) : (
        <canvas
          ref={canvas}
          aria-hidden
          width={Math.round(width * scale)}
          height={Math.round(height * scale)}
          className={compact ? "mini-poster" : "gallery-poster"}
        />
      )}
      <div className="template-label">
        {compact && index === 2
          ? "Clean Corporate"
          : compact && index === 3
            ? "Product Spotlight"
            : name}
      </div>
      {index === design.template && (
        <span className="selected-check">
          <Check size={12} strokeWidth={3} />
        </span>
      )}
    </button>
  );
}

function TemplatePicker({ design, artwork, change }: Omit<EditorProps, "notify">) {
  const [page, setPage] = useState(Math.floor(design.template / pageSize));
  const [filter, setFilter] = useState(-1);
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  useEffect(() => setPage(Math.floor(design.template / pageSize)), [design.template]);
  useEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);
  const choose = (index: number) => {
    change({ template: index });
    setPage(Math.floor(index / pageSize));
    dialog.current?.close();
  };
  const cards = (collection: number, compact = false) =>
    templates.map(
      (name, index) =>
        (collection === -1 || Math.floor(index / pageSize) === collection) && (
          <TemplateCard
            key={name}
            design={design}
            artwork={artwork}
            index={index}
            choose={choose}
            compact={compact}
          />
        ),
    );
  return (
    <>
      <Section
        name="Templates"
        icon={LayoutGrid}
        extra={
          <button
            className="browse-link"
            aria-haspopup="dialog"
            onClick={() => {
              setFilter(-1);
              setOpen(true);
            }}
          >
            View all {templates.length}
            <ArrowUpRight size={14} />
          </button>
        }
      >
        <div className="grid grid-cols-2 gap-2.5">{cards(page, true)}</div>
        <div className="collection-nav">
          <button
            className="icon-btn"
            aria-label="Previous collection"
            onClick={() => setPage((page + collections.length - 1) % collections.length)}
          >
            <ChevronLeft size={16} />
          </button>
          <span aria-live="polite">
            {collections[page]}{" "}
            <span className="mono">
              {page + 1} / {collections.length}
            </span>
          </span>
          <button
            className="icon-btn"
            aria-label="Next collection"
            onClick={() => setPage((page + 1) % collections.length)}
          >
            <ChevronRight size={16} />
          </button>
        </div>
        {design.template === 3 && (
          <div className="flex items-center justify-between text-xs">
            Carousel slide
            <div className="segment language">
              {slides(design).map((s, i) => (
                <button
                  key={i}
                  title={s}
                  aria-pressed={i === design.slide % slides(design).length}
                  onClick={() => change({ slide: i })}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          </div>
        )}
      </Section>
      {open && (
        <dialog
          ref={dialog}
          className="template-gallery"
          aria-labelledby="gallery-title"
          onClose={() => setOpen(false)}
          onClick={(e) => {
            if (e.target === dialog.current) dialog.current.close();
          }}
        >
          <div className="gallery-body">
            <div className="gallery-heading">
              <h2 id="gallery-title">Template library</h2>
              <span className="mono">{templates.length}</span>
              <button
                className="icon-btn ml-auto"
                aria-label="Close template library"
                onClick={() => dialog.current?.close()}
              >
                <X size={19} />
              </button>
            </div>
            <div className="gallery-filters">
              {["All", ...collections].map((label, i) => (
                <button
                  key={label}
                  aria-pressed={filter === i - 1}
                  onClick={() => {
                    setFilter(i - 1);
                    grid.current?.scrollTo(0, 0);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            <div ref={grid} className="gallery-grid">
              {cards(filter)}
            </div>
          </div>
        </dialog>
      )}
    </>
  );
}

function UploadField({
  value,
  onChange,
  notify,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  notify: EditorProps["notify"];
  label: string;
}) {
  const [drag, setDrag] = useState(false);
  const id = useId();
  async function load(file?: File) {
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      notify("Choose a PNG, JPG or WebP image.");
      return;
    }
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.src = url;
    try {
      await image.decode();
      onChange(url);
    } catch {
      URL.revokeObjectURL(url);
      notify("Unable to read that image. Try another file.");
    }
  }
  return (
    <div
      className={`upload ${drag ? "drag" : ""}`}
      onDragOver={(e) => {
        e.preventDefault();
        setDrag(true);
      }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDrag(false);
        void load(e.dataTransfer.files[0]);
      }}
    >
      <input
        type="file"
        className="sr-only"
        id={id}
        accept="image/jpeg,image/png,image/webp"
        onChange={(e) => {
          void load(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <label
        htmlFor={id}
        className="flex flex-1 cursor-pointer items-center justify-center gap-3 py-4"
      >
        {value ? (
          <img src={value} alt="" className="size-12 object-contain" />
        ) : (
          <Upload size={19} />
        )}
        <span>
          {value ? "Replace image" : label}
          <small className="mt-1 block">PNG, JPG or WebP</small>
        </span>
      </label>
      {value && (
        <button
          className="icon-btn mr-1"
          aria-label={`Remove ${label}`}
          onClick={() => onChange("")}
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}

function Switch({
  checked,
  label,
  icon: Icon,
  onChange,
}: {
  checked: boolean;
  label: string;
  icon: LucideIcon;
  onChange: () => void;
}) {
  return (
    <button
      className="switch-row flex w-full items-center gap-2"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
    >
      <Icon size={16} />
      {label}
      <span className="toggle ml-auto" />
    </button>
  );
}

const groups = [...new Set(products.map((product) => product.group))];

export default function Editor({ design: d, change, notify, artwork }: EditorProps) {
  const copy = d[d.language];
  const update = (patch: Partial<Copy>, key: string) =>
    change({ [d.language]: { ...copy, ...patch } }, key);
  const fields = [
    ["headline", "Headline", 60],
    ["sub", "Subheadline", 105],
    ["cta", "CTA text", 32],
  ] as const;
  const textField = ([key, label, limit]: (typeof fields)[number]) => (
    <label className="field">
      {label}
      <input
        type="text"
        maxLength={limit}
        value={copy[key]}
        onChange={(e) => update({ [key]: e.target.value }, key)}
      />
    </label>
  );
  return (
    <>
      <Section name="Format" icon={Maximize}>
        <div className="grid grid-cols-4 gap-2">
          {formats.map((f, i) => (
            <button
              key={f.name}
              title={f.full || f.name}
              aria-label={`${f.full || f.name} ${f.ratio}`}
              aria-pressed={d.format === i}
              className="format-option"
              onClick={() => change({ format: i })}
            >
              <span className="format-symbol">
                <i style={{ aspectRatio: `${f.width}/${f.height}` }} />
              </span>
              <span>{f.name}</span>
              <small>{f.ratio}</small>
            </button>
          ))}
        </div>
      </Section>
      <TemplatePicker design={d} artwork={artwork} change={change} />
      <Section
        name="Content"
        icon={Type}
        extra={
          <div className="segment language" aria-label="Language">
            {(["EN", "ID"] as const).map((l) => (
              <button
                key={l}
                aria-pressed={l === d.language}
                onClick={() => change({ language: l })}
              >
                {l}
              </button>
            ))}
          </div>
        }
      >
        <label className="field">
          Product preset
          <span className="relative block">
            <Box size={16} className="select-box" />
            <select value={d.index} onChange={(e) => change(preset(Number(e.target.value)))}>
              {groups.map((group) => (
                <optgroup key={group} label={group}>
                  {products.map(
                    (p, i) =>
                      p.group === group && (
                        <option value={i} key={p.id}>
                          {p.name}
                        </option>
                      ),
                  )}
                </optgroup>
              ))}
            </select>
            <ChevronDown size={16} className="select-arrow" />
          </span>
        </label>
        {textField(fields[0])}
        {textField(fields[1])}
        <div className="field">
          Spec pills
          {copy.specs.map((spec, i) => (
            <input
              key={i}
              aria-label={`Spec pill ${i + 1}`}
              maxLength={28}
              value={spec}
              onChange={(e) =>
                update(
                  { specs: copy.specs.map((s, j) => (i === j ? e.target.value : s)) },
                  `spec-${i}`,
                )
              }
            />
          ))}
        </div>
        {textField(fields[2])}
      </Section>
      <Section name="Product image" icon={ImageIcon}>
        <UploadField
          value={d.image}
          onChange={(image) => change({ image, scale: 100, offset: 0 })}
          notify={notify}
          label="Drop or upload image"
        />
        {(["scale", "offset"] as const).map((key) => (
          <label key={key} className="field">
            <span className="flex justify-between">
              {key === "scale" ? "Scale" : "Y-offset"}
              <span className="mono">{d[key]}%</span>
            </span>
            <input
              type="range"
              min={key === "scale" ? 20 : -50}
              max={key === "scale" ? 200 : 50}
              value={d[key]}
              onChange={(e) => change({ [key]: Number(e.target.value) }, key)}
            />
          </label>
        ))}
      </Section>
      <Section name="Brand assets" icon={Layers}>
        <Switch
          label="QR code"
          checked={d.qr}
          icon={QrCode}
          onChange={() => change({ qr: !d.qr })}
        />
        {d.qr && (
          <>
            {!d.qrImage && <small>Links to www.hpf.co.id by default.</small>}
            <UploadField
              value={d.qrImage}
              onChange={(qrImage) => change({ qrImage })}
              notify={notify}
              label="Upload custom QR code"
            />
          </>
        )}
        <Switch
          label="E-Katalog / Partner badge"
          checked={d.badge}
          icon={BadgeCheck}
          onChange={() => change({ badge: !d.badge })}
        />
        {d.badge && (
          <UploadField
            value={d.badgeImage}
            onChange={(badgeImage) => change({ badgeImage })}
            notify={notify}
            label="Upload partner badge"
          />
        )}
      </Section>
    </>
  );
}
