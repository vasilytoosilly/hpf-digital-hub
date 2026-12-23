import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Box,
  Columns3,
  Globe,
  Menu,
  Play,
  ShieldCheck,
  X,
  Activity,
  Layers2,
} from "lucide-react";
import Media, { Modal, SiteContext, useAssets, useSite } from "./Media";
import Story from "./Story";
import Specs, { Quote, contact } from "./Specs";

const sections = [
  ["overview", "Overview", "Ikhtisar"],
  ["foldable", "Foldable", "Lipat"],
  ["armor", "GOB Armor", "Proteksi GOB"],
  ["splicing", "Splicing", "Sambungan"],
  ["control", "Connectivity", "Koneksi"],
  ["gallery", "Gallery", "Galeri"],
  ["specs", "Specs", "Spesifikasi"],
];

function Navigation({
  language,
  swap,
  quote,
}: {
  language: () => void;
  swap: () => void;
  quote: () => void;
}) {
  const { id, t, editing } = useSite();
  const [menu, setMenu] = useState(false);
  const [active, setActive] = useState(0);
  useEffect(() => {
    const panels = sections.map(([key]) => document.getElementById(key)!);
    const scroll = () => {
      const current = panels.filter((el) => el.getBoundingClientRect().top < innerHeight * 0.45);
      setActive(Math.max(0, current.length - 1));
    };
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    return () => window.removeEventListener("scroll", scroll);
  }, []);
  const links = (indexes: number[], dots = false) =>
    indexes.map((i) => (
      <a
        key={i}
        href={`#${sections[i][0]}`}
        className={i === active ? "active" : ""}
        aria-current={i === active ? "location" : undefined}
        onClick={() => setMenu(false)}
      >
        <span>{sections[i][id ? 2 : 1]}</span>
        {dots && <i />}
      </a>
    ));
  return (
    <>
      <header
        onKeyDown={(e) => {
          if (e.key === "Escape") setMenu(false);
        }}
      >
        <div className="header-inner flex items-center justify-between">
          <a href="#overview" onClick={() => setMenu(false)}>
            <img className="logo" src="/media/hpf.png" alt="HPF® Brighter Together" />
          </a>
          <nav className="desktop">{links([0, 2, 1, 3, 6])}</nav>
          <div className="utilities flex items-center">
            <button
              className="language"
              onClick={language}
              aria-label={t("Switch to Indonesian", "Ganti ke bahasa Inggris")}
            >
              <Globe size={16} />
              <span className={!id ? "on" : ""}>EN</span>
              <b>/</b>
              <span className={id ? "on" : ""}>ID</span>
            </button>
            <button
              className="swap"
              role="switch"
              aria-checked={editing}
              onClick={swap}
              title={t("Swap Media / 3D Slots", "Ganti Media / Slot 3D")}
              aria-label={t("Swap Media / 3D Slots", "Ganti Media / Slot 3D")}
            >
              <Box size={17} />
              <span>{t("Swap Media", "Ganti Media")}</span>
              <i className="switch" />
            </button>
            <button
              className="cta"
              onClick={() => {
                setMenu(false);
                quote();
              }}
            >
              {t("Request Quote", "Minta Harga")}
              <ArrowUpRight size={17} />
            </button>
            <button
              className="menu"
              aria-label="Menu"
              aria-expanded={menu}
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        {menu && <nav className="mobile-nav">{links([0, 1, 2, 3, 4, 5, 6])}</nav>}
        {editing && !menu && (
          <div className="edit-note">
            {t(
              "Media swaps are local to this preview. Reloading resets them.",
              "Media hanya untuk pratinjau ini. Muat ulang untuk mereset.",
            )}
          </div>
        )}
      </header>
      <nav className="rail" aria-label={t("Sections", "Bagian")}>
        {links([0, 1, 2, 3, 4, 5, 6], true)}
      </nav>
    </>
  );
}

function Hero() {
  const { t } = useSite();
  const [film, setFilm] = useState(false);
  const metrics = [
    [Layers2, "39mm", t("Ultra-Thin", "Ultra Tipis")],
    [Activity, ">3840Hz", t("Refresh Rate", "Laju Refresh")],
    [ShieldCheck, "GOB", t("Protected", "Terlindungi")],
    [Columns3, t("Up to 13", "Hingga 13"), t("Units Spliced", "Unit Tersambung")],
  ] as const;
  return (
    <section id="overview">
      <Media name="hero" className="stage">
        <div className="stage-art">
          <img src="/media/stage.webp" alt="HPF Foldable GOB LED Poster" fetchPriority="high" />
          <div className="light-sweep" />
        </div>
      </Media>
      <div className="intro wrap">
        <div className="eyebrow">HPF Digital Signage</div>
        <h1>
          Foldable
          <br />
          GOB LED
          <br />
          Poster<span>.</span>
        </h1>
        <p>Smart Display. Powerful Impact.</p>
        <div className="hero-actions flex items-center">
          <a className="cta" href="#foldable">
            {t("Explore Features", "Jelajahi Fitur")}
            <ArrowDown size={18} />
          </a>
          <button className="play" onClick={() => setFilm(true)}>
            <i>
              <Play fill="currentColor" size={15} />
            </i>
            {t("Watch Film", "Tonton Video")}
          </button>
        </div>
      </div>
      <div className="ticker wrap">
        {metrics.map(([Icon, value, label]) => (
          <div key={value} className="metric">
            <Icon strokeWidth={1.45} />
            <div>
              <strong>{value}</strong>
              <span>{label}</span>
            </div>
          </div>
        ))}
      </div>
      {film && (
        <Modal label="HPF Foldable GOB LED Poster" className="film" close={() => setFilm(false)}>
          <video
            controls
            autoPlay
            playsInline
            src="/media/film.mp4"
            aria-label={t("HPF product film, no audio", "Video produk HPF, tanpa audio")}
          />
        </Modal>
      )}
    </section>
  );
}

export default function App() {
  const [id, setId] = useState(false);
  const [editing, setEditing] = useState(false);
  const [model, setModel] = useState<number | null>(null);
  const t = (en: string, indo: string) => (id ? indo : en);
  const media = useAssets();
  useEffect(() => {
    document.documentElement.lang = t("en", "id");
  }, [id]);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ target, isIntersecting }) => {
          if (isIntersecting) {
            target.classList.add("visible");
            observer.unobserve(target);
          }
        });
      },
      { rootMargin: "0px 0px -6% 0px" },
    );
    document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  return (
    <SiteContext.Provider value={{ ...media, id, t, editing }}>
      <Navigation
        language={() => setId(!id)}
        swap={() => setEditing(!editing)}
        quote={() => setModel(0)}
      />
      <main>
        <Hero />
        <Story />
        <Specs quote={setModel} />
      </main>
      <footer className="wrap flex items-center justify-between flex-wrap gap-6">
        <img className="logo" src="/media/hpf.png" alt="HPF® Brighter Together" />
        <a href="https://hpf.co.id" target="_blank" rel="noreferrer">
          www.hpf.co.id
        </a>
        <a href={`mailto:${contact}`}>{contact}</a>
        <a href="https://hpf.co.id/contact" target="_blank" rel="noreferrer">
          {t("Contact HPF", "Hubungi HPF")} <ArrowUpRight size={15} />
        </a>
        <a href="#overview">
          {t("Back to top", "Kembali ke atas")} <ArrowUp size={15} />
        </a>
      </footer>
      {model !== null && <Quote initial={model} close={() => setModel(null)} />}
    </SiteContext.Provider>
  );
}
