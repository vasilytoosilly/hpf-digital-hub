import { useState, type FormEvent } from "react";
import { ArrowUpRight, Check, Copy, Mail, MessageCircle } from "lucide-react";
import { Modal, useSite } from "./Media";

export const contact = "official.sinarozoralestari@gmail.com";
const models = [
  { pitch: "1.25", pixels: "512×1536", brightness: 750, units: 3, max: 650, avg: 220 },
  { pitch: "1.53", pixels: "416×1248", brightness: 700, units: 4, max: 550, avg: 185 },
  { pitch: "1.86", pixels: "344×1032", brightness: 650, units: 7, max: 450, avg: 150 },
  { pitch: "2.0", pixels: "320×960", brightness: 600, units: 8, max: 430, avg: 145 },
  { pitch: "2.5", pixels: "256×768", brightness: 600, units: 13, max: 430, avg: 145 },
].map((model, index) => ({ ...model, index, code: `SL-P${model.pitch}GDSF-${model.units}IFA` }));

export default function Specs({ quote }: { quote: (model: number) => void }) {
  const { t } = useSite();
  const [highlight, setHighlight] = useState(false);
  const [retail, setRetail] = useState(true);
  const [filter, setFilter] = useState(1);
  const specs = [
    [t("Active screen", "Layar aktif"), "640 × 1920 mm (1:3)"],
    [t("Body", "Bodi"), "646 × 2050 × 39 mm"],
    [t("Frame", "Rangka"), t("Aircraft aluminum · 43 kg", "Aluminium pesawat · 43 kg")],
    [t("Mobility", "Mobilitas"), t("180° fold · 4 × 360° wheels", "Lipatan 180° · 4 roda 360°")],
    [t("LED protection", "Proteksi LED"), "GOB (Glue on Board)"],
    [t("Refresh rate", "Laju refresh"), t(">3840 Hz · Flicker-free", ">3840 Hz · Bebas kedipan")],
    [t("Frame frequency", "Frekuensi bingkai"), "60 Hz"],
    [t("Viewing angle (H/V)", "Sudut pandang (H/V)"), "160° / 160°"],
    [t("Playback", "Pemutaran"), t("Synchronous & asynchronous", "Sinkron & asinkron")],
    [t("Connectivity", "Konektivitas"), "WiFi · USB · LAN · HDMI"],
    [t("Power supply", "Catu daya"), "AC 110–240 V, 50/60 Hz"],
  ];
  return (
    <section id="specs" className="band">
      <div className="wrap">
        <div className="reveal">
          <div className="eyebrow">{t("Technical specifications", "Spesifikasi teknis")}</div>
          <h2>{t("Compare models.", "Bandingkan model.")}</h2>
        </div>
        <div className="filters flex items-center flex-wrap gap-4">
          <select
            aria-label={t("Filter by splicing capacity", "Filter kapasitas sambungan")}
            value={filter}
            onChange={(e) => setFilter(Number(e.target.value))}
          >
            <option value="1">{t("All models", "Semua model")}</option>
            {[4, 6, 8, 13].map((n) => (
              <option key={n} value={n}>
                {t(`Splice ${n}+ units`, `Gabung ${n}+ unit`)}
              </option>
            ))}
          </select>
          <button
            role="switch"
            aria-checked={highlight}
            onClick={() => {
              setHighlight(!highlight);
              if (!highlight) setFilter(1);
            }}
          >
            <i className="switch" />
            {t("Highlight Recommended", "Sorot Rekomendasi")}
          </button>
          {highlight && (
            <select
              aria-label={t("Recommended use", "Rekomendasi penggunaan")}
              value={retail ? "retail" : "hall"}
              onChange={(e) => {
                setRetail(e.target.value === "retail");
                setFilter(1);
              }}
            >
              <option value="retail">{t("Close-range retail", "Ritel jarak dekat")}</option>
              <option value="hall">{t("Large spliced halls", "Aula layar gabungan")}</option>
            </select>
          )}
        </div>
        <div className="table-box" tabIndex={0}>
          <table>
            <thead>
              <tr>
                {[
                  "Model",
                  t("Pixel pitch", "Jarak piksel"),
                  t("Resolution", "Resolusi"),
                  t("Brightness", "Kecerahan"),
                  t("Max splicing", "Maks. gabungan"),
                  t("Power (max / avg)", "Daya (maks / rata-rata)"),
                  "",
                ].map((label) => (
                  <th key={label}>{label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {models
                .filter((m) => m.units >= filter)
                .map((m) => {
                  const recommended = highlight && (retail ? m.index < 2 : m.index > 2);
                  return (
                    <tr key={m.code} className={recommended ? "recommended" : ""}>
                      <th scope="row">
                        {m.code}
                        {recommended && <span>{t("Recommended", "Rekomendasi")}</span>}
                      </th>
                      <td>{m.pitch} mm</td>
                      <td>{m.pixels} px</td>
                      <td>{m.brightness} cd</td>
                      <td>
                        {m.units} {t("Units", "Unit")}
                      </td>
                      <td>
                        {m.max}W / {m.avg}W
                      </td>
                      <td>
                        <button onClick={() => quote(m.index)}>
                          {t("Quote", "Harga")}
                          <ArrowUpRight size={15} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
        <h3 className="shared-title">{t("Across all models", "Semua model")}</h3>
        <dl className="shared">
          {specs.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <button className="cta" onClick={() => quote(models.find((m) => m.units >= filter)!.index)}>
          {t("Request Quote", "Minta Harga")} <ArrowUpRight size={18} />
        </button>
      </div>
    </section>
  );
}

export function Quote({ initial, close }: { initial: number; close: () => void }) {
  const { t } = useSite();
  const [model, setModel] = useState(initial);
  const [quantity, setQuantity] = useState("1");
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const title = t("Request Quote", "Minta Harga");
  const selected = models[model];
  function prepare(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setCopied(false);
    setCopyFailed(false);
    setMessage(
      [
        t(
          "Hello HPF, please send me a quote for the HPF Foldable GOB LED Poster.",
          "Halo HPF, mohon penawaran harga untuk HPF Foldable GOB LED Poster.",
        ),
        `Model: ${selected.code} (${selected.pitch} mm)`,
        `${t("Quantity", "Jumlah")}: ${quantity} unit${t(Number(quantity) > 1 ? "s" : "", "")}`,
        `\n${t("Name", "Nama")}: ${data.get("name")}`,
        `Email: ${data.get("email")}`,
        `${t("Phone", "Telepon")}: ${data.get("phone")}`,
        data.get("notes") ? `\n${data.get("notes")}` : "",
      ]
        .join("\n")
        .trim(),
    );
  }
  const encoded = encodeURIComponent(message);
  return (
    <Modal label={title} className="drawer" close={close}>
      <div className="drawer-inner">
        <div className="eyebrow">HPF®</div>
        <h2>{title}</h2>
        <p>HPF Foldable GOB LED Poster</p>
        <form onSubmit={prepare} hidden={!!message}>
          <label>
            Model
            <select value={model} onChange={(e) => setModel(Number(e.target.value))}>
              {models.map((m) => (
                <option key={m.code} value={m.index}>
                  {m.code} · {m.pitch} mm
                </option>
              ))}
            </select>
          </label>
          <label>
            {t("Unit quantity", "Jumlah unit")}
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
            />
          </label>
          {Number(quantity) > selected.units && (
            <small>
              {t(
                `Up to ${selected.units} units per wall. Plan for multiple walls.`,
                `Maksimal ${selected.units} unit per layar gabungan. Siapkan beberapa layar.`,
              )}
            </small>
          )}
          <label>
            {t("Full name", "Nama lengkap")}
            <input name="name" autoComplete="name" required pattern=".*\S.*" />
          </label>
          <label>
            Email
            <input type="email" name="email" autoComplete="email" required />
          </label>
          <label>
            {t("Phone", "Telepon")}
            <input
              type="tel"
              name="phone"
              autoComplete="tel"
              placeholder="+62"
              required
              pattern="[\d\+\(\) \-]{6,24}"
            />
          </label>
          <label>
            {t("Message (optional)", "Pesan (opsional)")}
            <textarea name="notes" rows={2} maxLength={700} />
          </label>
          <button className="cta">
            {t("Prepare inquiry", "Siapkan pesan")}
            <ArrowUpRight size={17} />
          </button>
        </form>
        {message && (
          <div className="review">
            <p className="whitespace-pre-wrap">{message}</p>
            <div className="flex justify-between">
              <button onClick={() => setMessage("")}>{t("Edit details", "Ubah detail")}</button>
              <button
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(message);
                    setCopied(true);
                    setCopyFailed(false);
                  } catch {
                    setCopyFailed(true);
                  }
                }}
              >
                {copied ? <Check size={15} /> : <Copy size={15} />}
                {copied ? t("Copied", "Disalin") : t("Copy message", "Salin pesan")}
              </button>
            </div>
            {copyFailed && (
              <small>
                {t(
                  "Select the message above to copy it manually.",
                  "Pilih pesan di atas untuk menyalin secara manual.",
                )}
              </small>
            )}
            <a
              className="cta"
              target="_blank"
              rel="noreferrer"
              href={`https://wa.me/?text=${encoded}`}
            >
              <MessageCircle size={18} />
              {t("Open WhatsApp", "Buka WhatsApp")}
            </a>
            <small>
              {t(
                "Choose your HPF contact in WhatsApp, or email HPF directly below.",
                "Pilih kontak HPF di WhatsApp, atau kirim email langsung ke HPF di bawah ini.",
              )}
            </small>
          </div>
        )}
        <div className="official">
          <a href={`mailto:${contact}?subject=HPF%20Foldable%20GOB%20LED%20Poster&body=${encoded}`}>
            <Mail size={15} />
            {contact}
          </a>
          <a href="https://hpf.co.id/contact" target="_blank" rel="noreferrer">
            www.hpf.co.id · {t("Contact form", "Formulir kontak")} <ArrowUpRight size={15} />
          </a>
        </div>
      </div>
    </Modal>
  );
}
