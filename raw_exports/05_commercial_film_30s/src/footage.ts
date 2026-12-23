import type { Media } from "./studio";

export const acts = [
  "Ignition",
  "The Fold",
  "GOB Armor",
  "Optical Precision",
  "Splicing",
  "Finale",
];
export const allShots = -1;
export const shotAt = (t: number) => Math.min(acts.length - 1, Math.floor(t / 5));
export const previewTimes = [3.3, 8.5, 11.8, 18, 24, 25.5];
export type Clip = { name: string; media: Media };
export type Library = Map<number, Clip>;

export function sourceAt(library: Library, t: number) {
  const index = shotAt(t);
  const override = library.get(index);
  const media = (override ?? library.get(allShots))?.media ?? null;
  return { media, position: override ? t - index * 5 : t };
}

export function release(clip?: Clip) {
  if (!clip) return;
  const media = clip.media;
  URL.revokeObjectURL(media.src);
  if (media instanceof HTMLVideoElement) {
    media.pause();
    media.onseeked = null;
    media.removeAttribute("src");
    media.load();
  }
}

export async function loadClip(input: File): Promise<Clip> {
  const url = URL.createObjectURL(input);
  try {
    if (input.type.startsWith("video/")) {
      const video = document.createElement("video");
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = "auto";
      await new Promise<void>((resolve, reject) => {
        video.onloadeddata = () => resolve();
        video.onerror = reject;
        video.src = url;
      });
      if (!Number.isFinite(video.duration) || video.duration <= 0)
        throw new Error("Invalid duration");
      return { name: input.name, media: video };
    }
    const image = new Image();
    image.src = url;
    await image.decode();
    return { name: input.name, media: image };
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
}
