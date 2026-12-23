import {
  AudioSample,
  AudioSampleSource,
  BufferTarget,
  CanvasSource,
  Mp4OutputFormat,
  Output,
  Quality,
  canEncodeAudio,
  getFirstEncodableVideoCodec,
} from "mediabunny";
import type { Format } from "./studio";
import { shotAt } from "./footage";
import { createCompositor } from "./composite";

export async function exportFilm(
  screen: HTMLCanvasElement,
  format: Format,
  buffer: AudioBuffer | undefined,
  signal: AbortSignal,
  progress: (frames: number) => void,
) {
  const frameRate = 30,
    quality = new Quality(12_000_000);
  const codec = await getFirstEncodableVideoCodec(["avc", "vp9"], {
    width: format.w,
    height: format.h,
    frameRate,
    quality,
  });
  if (!codec)
    throw new Error(
      "MP4 encoding is unavailable in this browser. Try a recent version of Chrome or Edge.",
    );
  const { output: canvas, compose } = await createCompositor(screen, format.w, format.h);
  const output = new Output({
    format: new Mp4OutputFormat({ fastStart: "in-memory" }),
    target: new BufferTarget(),
  });
  const video = new CanvasSource(canvas, { codec, quality, latencyMode: "quality" });
  output.addVideoTrack(video, { frameRate });
  let audio: AudioSampleSource | undefined;
  if (buffer) {
    const audioQuality = new Quality(128000);
    if (
      !(await canEncodeAudio("aac", {
        numberOfChannels: buffer.numberOfChannels,
        sampleRate: buffer.sampleRate,
        quality: audioQuality,
      }))
    ) {
      const { registerAacEncoder } = await import("@mediabunny/aac-encoder");
      registerAacEncoder();
    }
    audio = new AudioSampleSource({ codec: "aac", quality: audioQuality });
    output.addAudioTrack(audio);
  }
  signal.throwIfAborted();
  await output.start();
  try {
    if (audio && buffer) {
      // Send the mono score in AAC-sized blocks, including the final partial frame.
      const pcm = buffer.getChannelData(0);
      for (let start = 0; start < pcm.length; start += 1024) {
        signal.throwIfAborted();
        const sample = new AudioSample({
          format: "f32-planar",
          data: pcm.subarray(start, start + 1024),
          numberOfChannels: 1,
          sampleRate: buffer.sampleRate,
          timestamp: start / buffer.sampleRate,
        });
        try {
          await audio.add(sample);
        } finally {
          sample.close();
        }
      }
      audio.close();
    }
    // Encode exact timeline samples, not a real-time screen recording. Even a
    // slow video seek or GPU frame cannot change the length of the export.
    for (let frame = 0; frame < 30 * frameRate; frame++) {
      signal.throwIfAborted();
      const time = frame / frameRate;
      await window.__setFilmTime(time);
      signal.throwIfAborted();
      compose(shotAt(time));
      await video.add(time, 1 / frameRate);
      progress(frame + 1);
      if (frame % 5 === 0) await new Promise((resolve) => setTimeout(resolve, 0));
    }
    video.close();
    await output.finalize();
    signal.throwIfAborted();
    return new Blob([output.target.buffer!], { type: "video/mp4" });
  } finally {
    if (output.state === "started") await output.cancel();
  }
}
