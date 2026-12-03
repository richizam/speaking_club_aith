// Pull the sound out of a meeting video in the browser, so a 1-hour
// Zoom/Telemost video (300 MB to 1 GB) becomes a 20-60 MB audio file
// before upload. Uses Mediabunny (MPL-2.0), loaded only when needed.
//
// Pass 1 copies the audio track as-is: fast, no quality loss.
// Pass 2, only if the copy is still too big or can't be copied,
// re-encodes it as mono Opus at 32 kbps (about 15 MB per hour).

const LIMIT = 95 * 1024 * 1024; // the server accepts up to 100 MB
const VIDEO_EXT = /\.(mp4|m4v|mov|mkv|webm|avi)$/i;

export function needsExtraction(file) {
  return file.type.startsWith("video/") || VIDEO_EXT.test(file.name) || file.size > LIMIT;
}

// onProgress(fraction 0..1, label)
export async function extractAudio(file, onProgress = () => {}) {
  const mb = await import("/vendor/mediabunny-1.66.5.min.mjs");
  const { Input, BlobSource, ALL_FORMATS } = mb;

  const probe = new Input({ source: new BlobSource(file), formats: ALL_FORMATS });
  let track;
  try {
    track = await probe.getPrimaryAudioTrack();
  } catch {
    throw new Error("This file format isn't supported. Try the mp4 from Zoom or Telemost, or an audio file.");
  }
  if (!track) throw new Error("This video has no sound.");

  // Pass 1: copy the audio track into a container that supports its codec.
  const copyFormat = [new mb.Mp4OutputFormat({ fastStart: "in-memory" }), new mb.WebMOutputFormat(), new mb.OggOutputFormat()]
    .find((f) => f.getSupportedAudioCodecs().includes(track.codec));

  let out = null;
  if (copyFormat) {
    out = await convert(mb, file, copyFormat, {}, (p) => onProgress(p, "Taking the audio out of the video"));
  }

  // Pass 2: compress to mono Opus when needed.
  if (!out || out.size > LIMIT) {
    if (!(await mb.canEncodeAudio("opus"))) {
      throw new Error("This browser can't compress the audio. Try Chrome, or upload the audio-only file.");
    }
    out = await convert(mb, file, new mb.WebMOutputFormat(),
      { codec: "opus", numberOfChannels: 1, bitrate: 32000, forceTranscode: true },
      (p) => onProgress(p, "Compressing the audio"));
    if (out.size > LIMIT) throw new Error("Even compressed, this recording is over 100 MB. Is it longer than 6 hours?");
  }
  return out;
}

async function convert(mb, file, format, audio, onProgress) {
  const input = new mb.Input({ source: new mb.BlobSource(file), formats: mb.ALL_FORMATS });
  const output = new mb.Output({ format, target: new mb.BufferTarget() });
  const conversion = await mb.Conversion.init({
    input, output, tracks: "primary",
    video: { discard: true },
    audio,
    showWarnings: false,
  });
  if (!conversion.isValid) return null;
  conversion.onProgress = (p) => onProgress(p);
  await conversion.execute();

  const base = file.name.replace(/\.[^.]+$/, "");
  const ext = format.fileExtension || (format instanceof mb.Mp4OutputFormat ? ".m4a" : ".webm");
  const type = format instanceof mb.Mp4OutputFormat ? "audio/mp4" : format.mimeType.replace("video/", "audio/");
  return new File([output.target.buffer], `${base}-audio${format instanceof mb.Mp4OutputFormat ? ".m4a" : ext}`, { type });
}
