export const formats = [
  { name: "IG Feed", ratio: "4:5", width: 1080, height: 1350 },
  { name: "Reels", full: "Reels / Story", ratio: "9:16", width: 1080, height: 1920 },
  { name: "Square", ratio: "1:1", width: 1080, height: 1080 },
  { name: "Banner", full: "LinkedIn / Web Banner", ratio: "16:9", width: 1920, height: 1080 },
];

export type Language = "EN" | "ID";
export type Copy = {
  headline: string;
  sub: string;
  specs: string[];
  cta: string;
};

function product(
  id: string,
  group: string,
  name: string,
  en: string,
  idCopy: string,
  specs: string[],
  local = specs,
  headline = name,
  localHeadline = headline,
) {
  return {
    id,
    group,
    name,
    EN: { headline, sub: en, specs, cta: "Explore Product" },
    ID: { headline: localHeadline, sub: idCopy, specs: local, cta: "Lihat Produk" },
  };
}

const signage = "Digital Signage";
const flat = "Interactive Flat Panel";
const panel = "Panel LED";
const cameras = "HPF Cameras";
const lighting = "Commercial Lighting";

export const products = [
  product(
    "gob",
    signage,
    "Foldable GOB LED Poster",
    "Unfold brilliance. Command attention.",
    "Buka layar. Tarik perhatian.",
    ["39mm Ultra Slim", "3840Hz Refresh", "GOB Protection"],
    ["Tipis 39mm", "Refresh 3840Hz", "Proteksi GOB"],
  ),
  product(
    "standing",
    signage,
    "Standing Digital Poster",
    "Bring your promotions to life.",
    "Hidupkan promosi Anda.",
    ["43″ Display", "Multi-touch", "Ultra Slim"],
    ["Layar 43″", "Multisentuh", "Ultra Tipis"],
  ),
  product(
    "wall",
    signage,
    "Wall-Mounted Digital Screen",
    "Make every wall a display.",
    "Ubah dinding jadi layar informasi.",
    ["32″–55″", "Touch Screen", "Slim Design"],
    ["32″–55″", "Layar Sentuh", "Desain Tipis"],
  ),
  product(
    "kiosk",
    signage,
    "Interactive Multimedia Kiosk",
    "Self-service, made simple.",
    "Layanan mandiri yang praktis.",
    ["32″ / 43″", "Intel Core", "HD Content"],
    ["32″ / 43″", "Intel Core", "Konten HD"],
  ),
  product(
    "android",
    flat,
    "Interactive Flat Panel – Android Series",
    "Bring ideas together with a touch.",
    "Satukan ide dalam satu sentuhan.",
    ["Android 11", "Wireless Cast", "Multi-touch"],
    ["Android 11", "Nirkabel", "Multisentuh"],
    flat,
  ),
  product(
    "dual",
    flat,
    "Interactive Flat Panel – Dual OS Series",
    "Two systems. One shared workspace.",
    "Dua sistem. Satu ruang kerja.",
    ["Dual OS", "Windows 11", "Android 11"],
    undefined,
    flat,
  ),
  product(
    "indoor",
    panel,
    "Panel LED Indoor",
    "Make every detail stand out.",
    "Tampilkan setiap detail dengan jelas.",
    ["GOB Technology", "Energy Saving", "Flicker-free"],
    ["Teknologi GOB", "Hemat Energi", "Bebas Kedip"],
  ),
  product(
    "outdoor",
    panel,
    "Panel LED Outdoor",
    "Command attention in any weather.",
    "Tarik perhatian dalam segala cuaca.",
    ["UV Resistant", "All-weather", "Flicker-free"],
    ["Tahan UV", "Tahan Cuaca", "Bebas Kedip"],
  ),
  product(
    "podium",
    "Smart Podium",
    "Smart Interactive Podium",
    "Present, annotate and connect.",
    "Presentasi dan anotasi dalam satu sentuhan.",
    ["Touch Screen", "Digital Podium", "Annotation"],
    ["Layar Sentuh", "Podium Digital", "Anotasi"],
  ),
  product(
    "wireless",
    cameras,
    "Wireless Camera",
    "Connect without the cables.",
    "Terhubung tanpa kabel.",
    ["Wireless", "Dual Mic", "Fixed Focus"],
    ["Nirkabel", "Mikrofon Ganda", "Fokus Tetap"],
  ),
  product(
    "conference",
    cameras,
    "Conference Camera",
    "Keep the speaker in focus.",
    "Tetap fokus pada pembicara.",
    ["Full HD 1080p", "30fps", "Voice Tracking"],
    ["Full HD 1080p", "30fps", "Pelacak Suara"],
  ),
  product(
    "meeting",
    cameras,
    "Meeting Camera",
    "Bring everyone into the frame.",
    "Semua terlihat dalam satu bingkai.",
    ["4K Ultra HD", "120° View", "30fps"],
    ["4K Ultra HD", "Sudut 120°", "30fps"],
  ),
  product(
    "webcam",
    cameras,
    "Webcam",
    "Look sharp on every call.",
    "Tampil jernih di setiap panggilan.",
    ["Full HD 1080p", "Autofocus", "USB Type-C"],
    ["Full HD 1080p", "Fokus Otomatis", "USB Type-C"],
  ),
  product(
    "flood",
    lighting,
    "Flood Light",
    "Light up open spaces.",
    "Terangi ruang terbuka.",
    ["LED", "Outdoor", "Flood Light"],
    ["LED", "Luar Ruang", "Lampu Sorot"],
  ),
  product(
    "street",
    lighting,
    "Street Light",
    "Illuminate the road ahead.",
    "Terangi jalan di depan Anda.",
    ["LED", "Outdoor", "Street Light"],
    ["LED", "Luar Ruang", "Lampu Jalan"],
  ),
  product(
    "solar",
    lighting,
    "Solar Street Light",
    "Power the night with sunlight.",
    "Terangi malam dengan tenaga surya.",
    ["Solar", "Outdoor", "LED"],
    ["Tenaga Surya", "Luar Ruang", "LED"],
  ),
  product(
    "mast",
    lighting,
    "High Mast",
    "Bright light for wide spaces.",
    "Cahaya terang untuk area luas.",
    ["LED", "Outdoor", "High Mast"],
    ["LED", "Luar Ruang", "Tiang Tinggi"],
  ),
  product(
    "tube",
    lighting,
    "LED T5 Tube Light",
    "A brighter everyday workspace.",
    "Ruang kerja lebih terang setiap hari.",
    ["T5", "LED", "Tube Light"],
    ["T5", "LED", "Lampu Tabung"],
  ),
];

export function preset(index: number) {
  const { EN, ID } = products[index];
  return { index, EN, ID, image: "", scale: 100, offset: 0, slide: 0 };
}

export const initialDesign = {
  ...preset(0),
  language: "EN" as Language,
  template: 0,
  format: 0,
  qr: false,
  badge: false,
  qrImage: "",
  badgeImage: "",
};

export type Design = typeof initialDesign;
