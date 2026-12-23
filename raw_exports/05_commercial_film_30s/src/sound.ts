// Build the score once as a seekable PCM buffer, so scrubbing never leaves
// scheduled oscillators running and each hinge/impact remains on its frame.
export function makeScore() {
  const audio = new AudioContext();
  const rate = audio.sampleRate;
  const buffer = audio.createBuffer(1, 30 * rate, rate);
  const pcm = buffer.getChannelData(0);
  let seed = 7;
  const noise = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 1073741824 - 1;
  };
  const tau = 2 * Math.PI;
  function layer(start: number, length: number, wave: (t: number, p: number) => number) {
    const from = Math.round(start * rate);
    for (let i = 0; i < length * rate && from + i < pcm.length; i++)
      pcm[from + i] += wave(i / rate, i / rate / length);
  }
  layer(
    0,
    30,
    (t, p) =>
      Math.sin(p * Math.PI) *
      (0.065 * Math.sin(tau * t * 55) +
        0.04 * Math.sin(tau * t * 82.47) +
        0.036 * Math.sin(tau * t * 110.3)),
  );
  for (const at of [0.36, 2.31, 5, 8.24, 10, 12.63, 15, 20, 21.68, 23.48, 26]) {
    layer(
      at,
      1.96,
      (t) =>
        Math.min(1, t * 275) *
        Math.exp(-3.25 * t) *
        (0.55 * Math.sin(tau * (42 * t - 2.4 * Math.exp(-36 * t))) +
          0.11 * Math.sin(84 * tau * t) +
          0.14 * noise() * Math.exp(-56 * t)),
    );
  }
  for (const at of [1.92, 5, 8.19, 10, 12.6, 15, 20, 23.46, 26]) {
    let filtered = 0;
    layer(at - 1.43, 1.84, (t, p) => {
      filtered += (noise() - filtered) * (0.013 + 0.18 * p * p);
      return (
        (0.28 * filtered + 0.035 * Math.sin(tau * (56 * t + 44 * t * t))) *
        Math.sin(Math.PI * p ** 3) ** 2
      );
    });
  }
  for (const at of [5.82, 5.9, 8.23, 8.27, 21.65, 21.72, 23.39, 23.47, 23.52]) {
    layer(
      at,
      0.21,
      (t) =>
        Math.exp(-41 * t) * (0.17 * noise() + 0.1 * Math.sin(7400 * t) + 0.16 * Math.sin(1700 * t)),
    );
  }
  for (const f of [220, 330, 440, 554.37])
    layer(
      26 + (f - 220) * 0.001,
      3.54,
      (t, p) => 0.064 * Math.sin(tau * t * f) * Math.min(1, t * 9) * (1 - p) ** 2,
    );
  let node: AudioBufferSourceNode | undefined;
  function stop() {
    node?.stop();
    node?.disconnect();
    node = undefined;
  }
  return {
    buffer,
    stop,
    play(t: number) {
      stop();
      void audio.resume();
      node = audio.createBufferSource();
      node.buffer = buffer;
      node.connect(audio.destination);
      node.start(0, t);
    },
    dispose() {
      stop();
      void audio.close();
    },
  };
}
