import {
  Muxer,
  ArrayBufferTarget,
  FileSystemWritableFileStreamTarget,
} from './mp4-muxer.mjs';
import { paint, track, source } from './render.js';

const beats = [0, 5, 10.6, 16, 21.4, 23.8, 28.6, 37.8, 45];
export function cue(s) {
  const id = /^bd[1-8]$/.test(s.image) ? Number(s.image.slice(2)) - 1 : -1;
  return id < 0
    ? null
    : {
        start: beats[id],
        length: Math.min(s.duration, beats[id + 1] - beats[id]),
      };
}
let audio;
export async function soundtrack() {
  if (!audio) {
    const res = await fetch('/studio/malik.aac');
    if (!res.ok) throw Error('Ambiance audio inaccessible.');
    audio = await res.arrayBuffer();
  }
  return audio.slice(0);
}
// The model audio is already AAC-LC. Remux its access units per illustration, without an audio encoder.
async function audioWriter(film, line, mux) {
  const data = new Uint8Array(await soundtrack()),
    frames = [];
  for (let n = 0; n < data.length;) {
    const len =
      ((data[n + 3] & 3) << 11) | (data[n + 4] << 3) | (data[n + 5] >> 5);
    if (data[n] !== 255 || len < 7 || n + len > data.length)
      throw Error('Piste audio invalide.');
    frames.push(data.subarray(n + 7, n + len));
    n += len;
  }
  const step = 1024 / 48000,
    us = (n) => Math.round(n * step * 1e6);
  let j = 0;
  const meta = {
    decoderConfig: {
      codec: 'mp4a.40.2',
      sampleRate: 48000,
      numberOfChannels: 2,
      description: new Uint8Array([0x11, 0x90]),
    },
  };
  return (end) => {
    while (j * step < end - 1e-7) {
      const t = j * step,
        i = line.at(t),
        at = t - line.starts[i],
        part = cue(film.scenes[i]);
      const chunk =
        part && at < part.length
          ? frames[1 + Math.round((part.start + at) / step)]
          : frames.at(-1);
      mux.addAudioChunkRaw(
        chunk,
        'key',
        us(j),
        Math.min(us(j + 1), Math.round(line.total * 1e6)) - us(j),
        j === 0 ? meta : undefined,
      );
      j++;
    }
  };
}
export async function exportFilm(
  film,
  width,
  signal,
  progress,
  direct = false,
) {
  if (!window.VideoEncoder)
    throw Error(
      'L’encodage H.264 nécessite un navigateur compatible. Ouvre le Studio dans Chrome sur ordinateur.',
    );
  const filename =
    (film.name || 'Film').replace(/[^\p{L}\p{N}_ -]/gu, '-') + '.mp4';
  const height = (width * 9) / 16,
    line = track(film.scenes),
    fps = 25,
    count = Math.ceil(line.total * fps - 0.00001);
  let handle;
  // Small exports can be downloaded directly, including in embedded browsers
  // where the native save dialog may never resolve. Stream longer films to disk.
  if (window.showSaveFilePicker && direct) {
    try {
      const picking = window.showSaveFilePicker({
        suggestedName: filename,
        types: [
          { description: 'Vidéo MP4', accept: { 'video/mp4': ['.mp4'] } },
        ],
      });
      handle = await Promise.race([
        picking,
        new Promise((_, reject) => {
          signal.addEventListener('abort', () => reject(signal.reason), {
            once: true,
          });
        }),
      ]);
    } catch (e) {
      if (e.name !== 'SecurityError') throw e;
    }
  }
  signal.throwIfAborted();
  const config = {
    codec: 'avc1.420028',
    width,
    height,
    framerate: fps,
    bitrate: width === 1920 ? 6500000 : 3600000,
    avc: { format: 'avc' },
    latencyMode: 'realtime',
  };
  if (!(await VideoEncoder.isConfigSupported(config)).supported)
    throw Error('Encodage H.264 indisponible. Essaie en HD dans Chrome.');
  const stream = await handle?.createWritable();
  let encoder, error;
  try {
    const target = stream
      ? new FileSystemWritableFileStreamTarget(stream)
      : new ArrayBufferTarget();
    const withSound = film.sound && film.scenes.some(cue);
    const mux = new Muxer({
      target,
      fastStart: false,
      video: { codec: 'avc', width, height },
      ...(withSound
        ? { audio: { codec: 'aac', sampleRate: 48000, numberOfChannels: 2 } }
        : {}),
    });
    const audio = withSound ? await audioWriter(film, line, mux) : null;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const images = new Map();
    encoder = new VideoEncoder({
      output: (chunk, meta) => {
        try {
          mux.addVideoChunk(chunk, meta);
        } catch (e) {
          error = e;
        }
      },
      error: (e) => {
        error = e;
      },
    });
    encoder.configure(config);
    let last = -1;
    for (let n = 0; n < count; n++) {
      signal.throwIfAborted();
      const time = n / fps,
        i = line.at(time),
        s = film.scenes[i];
      if (last !== i) {
        for (const key of images.keys())
          if (key !== film.scenes[i - 1]?.image) images.delete(key);
        if (!images.has(s.image)) {
          const img = new Image();
          img.src = source(s.image);
          await img.decode();
          images.set(s.image, img);
        }
      }
      paint(canvas, film.scenes, line, time, images);
      const frame = new VideoFrame(canvas, {
        timestamp: n * 40000,
        duration: Math.min(40000, Math.round((line.total - time) * 1e6)),
      });
      try {
        encoder.encode(frame, { keyFrame: n % 50 === 0 || i !== last });
      } finally {
        frame.close();
      }
      last = i;
      audio?.(Math.min(line.total, (n + 1) / fps));
      if (n % 8 === 0) {
        progress(n / count);
        await new Promise((resolve) => setTimeout(resolve, 0));
      }
      while (encoder.encodeQueueSize > 6 && !error) {
        signal.throwIfAborted();
        await new Promise((resolve) => setTimeout(resolve, 5));
      }
      if (error) throw error;
    }
    await encoder.flush();
    if (error) throw error;
    signal.throwIfAborted();
    mux.finalize();
    if (stream) await stream.close();
    else {
      const a = document.createElement('a');
      a.download = filename;
      a.href = URL.createObjectURL(
        new Blob([target.buffer], { type: 'video/mp4' }),
      );
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    }
    progress(1);
  } catch (e) {
    await stream?.abort().catch(() => {});
    throw e;
  } finally {
    if (encoder && encoder.state !== 'closed') encoder.close();
  }
}
