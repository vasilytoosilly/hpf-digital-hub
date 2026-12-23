import { useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  ArrowUpRight,
  Boxes,
  Building2,
  ChevronRight,
  Download,
  FolderOpen,
  Globe,
  Layers,
  LayoutPanelTop,
  Mail,
  Menu,
  Moon,
  Palette,
  PanelLeft,
  Phone,
  ScanQrCode,
  Shapes,
  Sun,
  Type,
  X,
} from "lucide-react";
import Core from "./Core";
import LogoSystem from "./LogoSystem";
import PaletteLab from "./PaletteLab";
import Typography from "./Typography";
import Applications from "./Applications";
import { contact, downloadKit, paletteCSS, products } from "./brand";
import { AssetLinks, Logo, Toast } from "./ui";

const sections = [
  ["core", "Brand Core & Voice", Layers],
  ["logo", "Logo System", Shapes],
  ["colors", "Color Palette", Palette],
  ["typography", "Typography", Type],
  ["co-branding", "Co-Branding & QR", ScanQrCode],
  ["applications", "Applications", LayoutPanelTop],
] as const;

type Resource = "Asset Library" | "Product Portfolio" | "Company Details";

function ResourceDialog({ resource, close }: { resource: Resource; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={resource}
      onCancel={close}
      onClick={(event) => {
        if (event.target === ref.current) close();
      }}
    >
      <div className="dialog-body">
        <div className="flex items-center justify-between mb-6">
          <h3>{resource}</h3>
          <button aria-label="Close" className="icon-button" onClick={close}>
            <X size={20} />
          </button>
        </div>
        {resource === "Asset Library" && (
          <>
            <div className="asset-preview">
              <Logo />
              <Logo white />
            </div>
            <h4>Logo files</h4>
            <p className="my-3">
              Transparent backgrounds. PNG Light uses white lettering and PNG Dark uses black.
            </p>
            <AssetLinks />
            <h4 className="mt-6 mb-3">Color tokens</h4>
            <a
              className="action"
              download="HPF-colors.css"
              href={`data:text/css;charset=utf-8,${encodeURIComponent(paletteCSS)}`}
            >
              <Download size={16} />
              CSS variables
            </a>
          </>
        )}
        {resource === "Product Portfolio" &&
          products.map(([name, summary, path]) => (
            <a
              key={name}
              className="product-row"
              href={`${contact.site}/${path}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <div>
                <h4>{name}</h4>
                <p>{summary}</p>
              </div>
              <ArrowUpRight size={18} />
            </a>
          ))}
        {resource === "Company Details" && (
          <div className="company-details">
            <h4>{contact.name}</h4>
            <p>{contact.address}</p>
            <a href={`tel:${contact.phone.replace(/[- ]/g, "")}`}>
              <Phone />
              {contact.phone}
            </a>
            <a href={`mailto:${contact.email}`}>
              <Mail />
              {contact.email}
            </a>
            <a href={contact.site} target="_blank" rel="noopener noreferrer">
              <Globe />
              www.hpf.co.id
            </a>
          </div>
        )}
      </div>
    </dialog>
  );
}

export default function App() {
  const [active, setActive] = useState(0);
  const [dark, setDark] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [resource, setResource] = useState<Resource | null>(null);
  const [toast, setToast] = useState("");
  const timer = useRef(0);

  function notify(message: string) {
    setToast(message);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(""), 2600);
  }

  useEffect(() => {
    const nodes = sections.map(([id]) => document.getElementById(id)!);
    const update = () => {
      let index = 0;
      nodes.forEach((node, i) => {
        if (node.getBoundingClientRect().top <= 120) index = i;
      });
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2)
        index = nodes.length - 1;
      setActive(index);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      clearTimeout(timer.current);
    };
  }, []);

  useEffect(() => {
    if (!mobile) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobile(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobile]);

  function openResource(name: Resource) {
    setMobile(false);
    setResource(name);
  }

  async function saveKit() {
    try {
      await downloadKit();
      notify("Brand kit download started");
    } catch {
      notify("Could not download the kit. Please try again.");
    }
  }

  return (
    <Toast.Provider value={notify}>
      <div
        className={`portal ${dark ? "dark-ui" : ""} ${collapsed ? "collapsed" : ""} ${mobile ? "nav-open" : ""}`}
      >
        {mobile && (
          <button
            className="scrim"
            aria-label="Close navigation"
            onClick={() => setMobile(false)}
          />
        )}
        <aside>
          <a
            className="masthead"
            href="#core"
            aria-label="HPF Brand Kit home"
            onClick={() => setMobile(false)}
          >
            <span className="wordmark">
              <img alt="HPF®" src="/assets/HPF.svg" />
            </span>
            <span>Brand Kit</span>
          </a>
          <nav aria-label="Brand kit navigation">
            <h5>Guidelines</h5>
            {sections.map(([id, name, Icon], i) => (
              <a
                key={id}
                href={`#${id}`}
                aria-current={active === i ? "location" : undefined}
                onClick={() => setMobile(false)}
              >
                <Icon />
                {name}
              </a>
            ))}
            <h5>Resources</h5>
            <button onClick={() => openResource("Asset Library")}>
              <FolderOpen />
              Asset Library
            </button>
            <button onClick={() => openResource("Product Portfolio")}>
              <Boxes />
              Product Portfolio
            </button>
            <a href={contact.site} target="_blank" rel="noopener noreferrer">
              <Globe />
              HPF Website
              <ArrowUpRight className="ml-auto" />
            </a>
          </nav>
          <button className="company-link" onClick={() => openResource("Company Details")}>
            <Building2 size={19} />
            <span>
              {contact.name}
              <small>Surabaya, Indonesia</small>
            </span>
            <ChevronRight size={15} />
          </button>
        </aside>
        <div className="page">
          <header>
            <div className="crumbs">
              <button
                className="icon-button desktop-menu"
                aria-label="Toggle sidebar"
                aria-expanded={!collapsed}
                onClick={() => setCollapsed(!collapsed)}
              >
                <PanelLeft />
              </button>
              <button
                className="icon-button mobile-menu"
                aria-label="Open navigation"
                aria-expanded={mobile}
                onClick={() => setMobile(true)}
              >
                <Menu />
              </button>
              <span className="crumb-parent">Brand Guidelines</span>
              <ChevronRight className="crumb-chevron" size={14} />
              <span className="crumb-current">{sections[active][1]}</span>
            </div>
            <div className="header-actions">
              <div className="segments theme" role="group" aria-label="Interface theme">
                {[Sun, Moon].map((Icon, i) => (
                  <button
                    key={i}
                    title={i ? "Dark mode" : "Light mode"}
                    aria-label={i ? "Dark mode" : "Light mode"}
                    aria-pressed={Boolean(i) === dark}
                    onClick={() => setDark(Boolean(i))}
                  >
                    <Icon />
                  </button>
                ))}
              </div>
              <button className="action primary" onClick={saveKit} aria-label="Download Kit">
                <Download size={16} />
                <span>Download Kit</span>
              </button>
            </div>
          </header>
          <main>
            <Core />
            <LogoSystem />
            <PaletteLab />
            <Typography />
            <Applications />
            <footer>
              <span>© 2026 HPF® · {contact.name}</span>
              <a href="#core">
                Back to top <ArrowUp size={15} />
              </a>
            </footer>
          </main>
        </div>
        {resource && <ResourceDialog resource={resource} close={() => setResource(null)} />}
        <div role="status" className={`toast ${toast ? "visible" : ""}`}>
          {toast}
        </div>
      </div>
    </Toast.Provider>
  );
}
