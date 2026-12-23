import { createContext } from "react";
import { Download } from "lucide-react";
import { assets } from "./brand";

export const Toast = createContext((_message: string) => {});

export function Segments({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: number;
  onChange: (index: number) => void;
}) {
  return (
    <div className="segments" role="group" aria-label={label}>
      {options.map((option, i) => (
        <button key={option} aria-pressed={i === value} onClick={() => onChange(i)}>
          {option}
        </button>
      ))}
    </div>
  );
}

export function SectionHeading({
  number,
  title,
  children,
}: {
  number: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="section-heading">
      <div className="eyebrow">Section {number}</div>
      <h2>{title}</h2>
      <p>{children}</p>
    </div>
  );
}

export function Logo({ white = false }: { white?: boolean }) {
  return (
    <img
      className="lockup"
      src={white ? "/assets/HPF-white.png" : "/assets/HPF.svg"}
      alt="HPF® Brighter Together"
    />
  );
}

export function AssetLinks() {
  return (
    <div className="flex flex-wrap gap-2">
      {assets.map(([label, file, description]) => (
        <a
          key={file}
          className="action"
          title={description}
          href={`/assets/${file}`}
          download={file}
        >
          <Download size={15} />
          {label}
        </a>
      ))}
    </div>
  );
}
