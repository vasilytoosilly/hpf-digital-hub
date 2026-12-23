import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { flushSync } from "react-dom";
import {
  EyeOff,
  Download,
  Maximize,
  Minimize,
  Pause,
  Play,
  Repeat2,
  SkipBack,
  SkipForward,
  Upload,
  Volume2,
  VolumeX,
} from "lucide-react";
import { createStudio, formats, ease, type Media } from "./studio";
import { makeScore } from "./sound";
import Titles from "./Titles";
import {
  acts,
  allShots,
  release,
  sourceAt,
  previewTimes,
  shotAt,
  type Library,
  type Clip,
} from "./footage";
import FootageDialog from "./FootageDialog";
import ExportDialog from "./ExportDialog";

declare global {
  interface Window {
    __setFilmTime: (seconds: number) => Promise<void>;
    __pauseFilm: () => void;
  }
}

const clamp = (t: number) => Math.max(0, Math.min(30, t));
const clock = (t: number) => `00:${String(Math.floor(t)).padStart(2, "0")}`;

function seekClip(video: HTMLVideoElement, t: number) {
  video.pause();
  const at = t % video.duration;
  if (!video.seeking && Math.abs(video.currentTime - at) < 0.00001) return Promise.resolve();
  return new Promise<void>((resolve, reject) => {
    const timeout = setTimeout(fail, 15000);
    function clear() {
      clearTimeout(timeout);
      video.removeEventListener("seeked", done);
      video.removeEventListener("error", fail);
    }
    function done() {
      clear();
      resolve();
    }
    function fail() {
      clear();
      reject(new Error("Could not seek video"));
    }
    video.addEventListener("seeked", done);
    video.addEventListener("error", fail);
    video.currentTime = at;
  });
}

export default function App() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const studio = useRef<ReturnType<typeof createStudio> | null>(null);
  const score = useRef<ReturnType<typeof makeScore> | null>(null);
  const library = useRef<Library>(new Map());
  const current = useRef<Media | null>(null);
  const loaded = useRef<Promise<void>>(Promise.resolve());
  const playing = useRef(false),
    loop = useRef(true),
    muted = useRef(true);
  const elapsed = useRef(0),
    origin = useRef(0),
    resume = useRef(false);
  const [time, setTime] = useState(0);
  const [ready, setReady] = useState(false);
  const [running, setRunning] = useState(false);
  const [cover, setCover] = useState(true);
  const [silent, setSilent] = useState(true);
  const [repeat, setRepeat] = useState(true);
  const [full, setFull] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [format, setFormat] = useState(formats[0]);
  const [points, setPoints] = useState<number[][]>([]);
  const [panel, setPanel] = useState<"footage" | "export" | null>(null);
  const [decodedFrame, setDecodedFrame] = useState(0);
  const act = shotAt(time);
  const aspect = format.w / format.h;

  function selectSource(t: number, seekNow = false) {
    const { media, position } = sourceAt(library.current, t);
    const changed = current.current !== media;
    if (changed) {
      if (current.current instanceof HTMLVideoElement) current.current.pause();
      current.current = media;
      studio.current?.setMedia(media);
    }
    if (media instanceof HTMLVideoElement) {
      const at = position % media.duration;
      const drift = Math.abs(media.currentTime - at);
      if (seekNow || changed ? drift > 0.00001 : !media.seeking && drift > 0.11)
        media.currentTime = at;
      if (playing.current && media.paused) void media.play().catch(() => {});
    }
  }

  function syncSound() {
    if (playing.current && !muted.current) score.current?.play(elapsed.current);
    else score.current?.stop();
  }
  function toggleSound() {
    score.current ??= makeScore();
    muted.current = !muted.current;
    setSilent(muted.current);
    syncSound();
  }
  function pause() {
    playing.current = false;
    setRunning(false);
    syncSound();
    if (current.current instanceof HTMLVideoElement) current.current.pause();
  }
  function play() {
    if (elapsed.current >= 30) {
      elapsed.current = 0;
      setTime(0);
    }
    setCover(false);
    playing.current = true;
    setRunning(true);
    origin.current = performance.now() - elapsed.current * 1000;
    selectSource(elapsed.current, true);
    syncSound();
  }
  function toggle() {
    if (playing.current) pause();
    else play();
  }
  function seek(seconds: number) {
    const t = clamp(seconds);
    elapsed.current = t;
    setTime(t);
    setCover(false);
    origin.current = performance.now() - t * 1000;
    selectSource(t, true);
    syncSound();
  }
  useLayoutEffect(() => {
    let disposed = false,
      id = 0;
    const image = new Image();
    image.src = "/silk.webp";
    loaded.current = image.decode().then(() => {
      if (disposed) return;
      studio.current = createStudio(canvas.current!, image);
      studio.current.setMedia(current.current);
      setReady(true);
    });
    function tick(now: number) {
      if (playing.current && studio.current) {
        let t = Math.max(0, (now - origin.current) / 1000);
        if (t >= 30) {
          if (loop.current) {
            t %= 30;
            seek(t);
          } else {
            t = 30;
            pause();
          }
        }
        selectSource(t);
        elapsed.current = t;
        setTime(t);
      }
      id = requestAnimationFrame(tick);
    }
    id = requestAnimationFrame(tick);
    window.__pauseFilm = () => flushSync(pause);
    window.__setFilmTime = async (seconds) => {
      const t = clamp(Number.isFinite(seconds) ? seconds : 0);
      window.__pauseFilm();
      const { media, position } = sourceAt(library.current, t);
      await Promise.all([
        loaded.current,
        document.fonts.ready,
        media instanceof HTMLVideoElement ? seekClip(media, position) : null,
      ]);
      selectSource(t);
      flushSync(() => {
        setReady(true);
        setCover(false);
        elapsed.current = t;
        setTime(t);
      });
    };
    function key(e: KeyboardEvent) {
      if (e.altKey || e.metaKey || e.ctrlKey || e.repeat || document.querySelector("dialog[open]"))
        return;
      switch (e.code) {
        case "Space":
          e.preventDefault();
          toggle();
          break;
        case "KeyH":
          setHidden((value) => !value);
          break;
        case "KeyM":
          toggleSound();
          break;
        case "Escape":
          setHidden(false);
          break;
      }
    }
    function fullscreen() {
      setFull(!!document.fullscreenElement);
    }
    document.addEventListener("keydown", key);
    document.addEventListener("fullscreenchange", fullscreen);
    return () => {
      disposed = true;
      cancelAnimationFrame(id);
      studio.current?.dispose();
      studio.current = null;
      score.current?.dispose();
      library.current.forEach(release);
      library.current.clear();
      current.current = null;
      document.removeEventListener("keydown", key);
      document.removeEventListener("fullscreenchange", fullscreen);
      Reflect.deleteProperty(window, "__setFilmTime");
      Reflect.deleteProperty(window, "__pauseFilm");
    };
  }, []);
  useLayoutEffect(() => {
    const engine = studio.current;
    if (!ready || !engine) return;
    const coords = engine.draw(time, format, running);
    if (time >= 5 && time < 10) setPoints(coords);
  }, [time, format, ready, running, cover, decodedFrame]);

  function assign(index: number, clip: Clip | null) {
    const previous = library.current.get(index);
    if (clip) {
      const { media } = clip;
      if (media instanceof HTMLVideoElement)
        media.onseeked = () => {
          if (!playing.current && current.current === media) setDecodedFrame((frame) => frame + 1);
        };
      library.current.set(index, clip);
    } else library.current.delete(index);
    const target =
      index === allShots ? ([3, 0, 1, 2, 4, 5].find((i) => !library.current.has(i)) ?? act) : index;
    seek(previewTimes[target]);
    setDecodedFrame((frame) => frame + 1);
    release(previous);
  }
  function openPanel(next: "export" | "footage") {
    pause();
    setPanel(next);
  }
  async function expand() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      setHidden(true);
    }
  }
  const wallFade = 1 - ease(25, 27.4, time);
  const halo = cover
    ? 0
    : time < 5
      ? 0.22 + 0.78 * ease(0, 2.4, time)
      : time < 20
        ? 0.46
        : 1 - ease(26.35, 29.75, time);
  const transition =
    1 - 0.72 * Math.max(...[5, 10, 15].map((cut) => 1 - ease(0, 0.19, Math.abs(time - cut))));
  return (
    <main
      className={hidden ? "clean" : ""}
      style={{ "--ratio": aspect } as CSSProperties}
      onClick={hidden ? () => setHidden(false) : undefined}
    >
      {!hidden && (
        <header>
          <div className="brand">
            <img src="/hpf.svg" alt="HPF®" />
            <span />
            Foldable GOB LED Poster
          </div>
          <div className="tools">
            <button
              className="upload"
              onClick={() => openPanel("footage")}
              title="Upload footage for all shots or individual shots"
              aria-label="Upload footage"
            >
              <Upload size={16} />
              <span>
                {library.current.size ? `Footage (${library.current.size})` : "Upload footage"}
              </span>
            </button>
            <button
              className="upload primary"
              onClick={() => openPanel("export")}
              title="Export MP4"
              aria-label="Export MP4"
            >
              <Download size={16} />
              <span>Export MP4</span>
            </button>
            <button
              className="hide"
              title="Hide UI (H) — click or press H to restore"
              aria-label="Hide UI"
              onClick={() => setHidden(true)}
            >
              <EyeOff size={17} />
              <span>Hide UI</span>
              <kbd>H</kbd>
            </button>
          </div>
        </header>
      )}
      {panel === "footage" && (
        <FootageDialog
          library={library.current}
          act={act}
          assign={assign}
          preview={(index) => {
            seek(previewTimes[index]);
            setPanel(null);
          }}
          close={() => setPanel(null)}
        />
      )}
      {panel === "export" && canvas.current && (
        <ExportDialog
          format={format}
          canvas={canvas.current}
          audio={silent ? undefined : score.current?.buffer}
          close={() => setPanel(null)}
          restore={async () => {
            await window.__setFilmTime(time);
            setCover(cover);
          }}
        />
      )}
      <section className="stage">
        <div className="monitor" onClick={hidden ? undefined : toggle}>
          <div
            className={`film ${aspect > 1 ? "wide" : aspect < 0.65 ? "tall" : ""}`}
            style={{ opacity: cover ? 1 : transition }}
          >
            <div
              className="halo"
              style={{
                opacity: halo,
                transform: `translateX(${time < 5 ? -18 : time >= 15 ? 26 * (1 - ease(19, 21, time)) : 0}%)`,
              }}
            />
            <div
              className="floor"
              style={{ opacity: act === 1 ? 0.83 : 0.83 * ease(19.2, 21, time) * wallFade }}
            />
            <canvas ref={canvas} style={{ opacity: cover ? 0 : wallFade * ease(0, 0.38, time) }} />
            {cover && <div className="art" />}
            {!cover && (
              <div
                className={`shade shot-${act}`}
                style={{
                  opacity:
                    act === 3
                      ? 1 - ease(19, 20, time)
                      : act === 4
                        ? ease(20, 21, time) * (1 - ease(24, 25, time))
                        : 1,
                }}
              />
            )}
            <Titles t={time} cover={cover} points={points} aspect={aspect} />
          </div>
        </div>
      </section>
      {!hidden && (
        <footer>
          <div className="chapters">
            {acts.map((title, i) => (
              <button
                key={title}
                aria-current={act === i ? "step" : undefined}
                onClick={() => seek(i * 5)}
                title={`${clock(i * 5)} — ${title}`}
              >
                <b>0{i + 1}</b>
                <span>{title}</span>
                {library.current.has(i) && (
                  <i className="custom-shot" title={library.current.get(i)?.name} />
                )}
              </button>
            ))}
          </div>
          <div
            className="timeline"
            style={{ "--progress": `${(time / 30) * 100}%` } as CSSProperties}
          >
            <div className="track">
              {acts.map((title, i) => (
                <span
                  key={title}
                  style={
                    {
                      "--fill": `${Math.min(100, Math.max(0, (time - i * 5) * 20))}%`,
                    } as CSSProperties
                  }
                />
              ))}
            </div>
            <i />
            <input
              type="range"
              aria-label="Film time"
              min="0"
              max="30"
              step="0.01"
              value={time}
              onPointerDown={(e) => {
                resume.current = playing.current;
                pause();
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onLostPointerCapture={() => {
                if (resume.current) play();
                resume.current = false;
              }}
              onChange={(e) => seek(e.target.valueAsNumber)}
            />
          </div>
          <div className="controls">
            <div className="transport">
              <button
                title="Previous act"
                aria-label="Previous act"
                onClick={() => seek(Math.max(0, act - 1) * 5)}
              >
                <SkipBack size={17} fill="currentColor" />
              </button>
              <button
                className="play"
                title={running ? "Pause (Space)" : "Play (Space)"}
                aria-label={running ? "Pause" : "Play"}
                onClick={toggle}
              >
                {running ? (
                  <Pause size={19} fill="currentColor" />
                ) : (
                  <Play size={19} fill="currentColor" />
                )}
              </button>
              <button
                title="Next act"
                aria-label="Next act"
                onClick={() => seek(act === 5 ? 0 : (act + 1) * 5)}
              >
                <SkipForward size={17} fill="currentColor" />
              </button>
              <div className="time">
                {clock(time)} <span>/</span> <em>00:30</em>
              </div>
            </div>
            <div className="formats" aria-label="Aspect ratio" role="group">
              {formats.map((f) => (
                <button
                  key={f.label}
                  aria-pressed={f === format}
                  title={`${f.name} · ${f.w} × ${f.h}`}
                  onClick={() => setFormat(f)}
                >
                  <i style={{ aspectRatio: f.w / f.h }} />
                  {f.label}
                </button>
              ))}
            </div>
            <div className="actions">
              <button
                aria-pressed={repeat}
                aria-label="Loop"
                title={`Loop ${repeat ? "on" : "off"}`}
                onClick={() => {
                  loop.current = !repeat;
                  setRepeat(!repeat);
                }}
              >
                <Repeat2 size={22} />
              </button>
              <button
                aria-label={silent ? "Unmute" : "Mute"}
                title={silent ? "Unmute (M)" : "Mute (M)"}
                onClick={toggleSound}
              >
                {silent ? <VolumeX size={20} /> : <Volume2 size={20} />}
              </button>
              <span />
              <button
                aria-label={full ? "Exit fullscreen" : "Fullscreen"}
                title={full ? "Exit fullscreen" : "Fullscreen"}
                onClick={expand}
              >
                {full ? <Minimize size={19} /> : <Maximize size={19} />}
              </button>
            </div>
          </div>
        </footer>
      )}
    </main>
  );
}
