// Extract audio, WAV conversion, tempo, pitch, fades, noise gate, silence removal, channels and waveform images.
// The sound processing itself lives in src/lib/audio, where it is unit tested: this file holds the fields, and edits.ts
// what each tool does and says. The work runs in a worker, see edit.ts.

const accept = 'audio/*, video/*, .mp3, .m4a, .wav, .ogg, .opus, .flac, .mp4, .mov, .webm, .mkv';
const base = name => name.replace(/\.[^.]+$/, '') || 'audio';
const load = async () => ({ ...await import('@/lib/audio/decode'), ...await import('@/lib/audio/dsp') });
const depths = { '24-bit PCM': 24, '32-bit float': 32 };
const mp3 = 'MP3, 192 kbps';

function firstFile(files) {
  if (!files?.length) throw new Error('Choose an audio or video file first.');
  return files[0];
}

function describe(rate, count, seconds) {
  return seconds.toFixed(2) + ' s · ' + rate.toLocaleString('en-US') + ' Hz · '
    + (count === 1 ? 'mono' : count === 2 ? 'stereo' : count + ' channels');
}

/** Edits a decoded sound away from the page and returns the file. `edit` is a name from src/lib/audio/edits.ts. */
async function finish(name, edit, sound, values, { signal, onProgress } = {}, notes = []) {
  const { editSound } = await import('@/lib/audio/edit');
  const format = values.save === mp3 ? 'mp3' : 'wav';
  const saved = await editSound(edit, sound, values, { format, depth: depths[values.depth] }, signal, share => onProgress?.(share * 100));
  return [{ name: name + '.' + format, blob: saved.blob, text: [describe(saved.rate, saved.channels, saved.seconds), ...notes, ...saved.notes].join('\n') }];
}

/** The fields and the run function of a tool that changes one sound. `check` may refuse a decoded sound. */
export function soundEditor(file, choice, fields, edit, suffix, action, check) {
  return {
    fields: [file, ...fields, choice('save', 'Save as', ['WAV, 16-bit', mp3])],
    action,
    async run(values, context = {}) {
      const source = firstFile(values.files);
      const audio = await load();
      const sound = await audio.openSound(source, { signal: context.signal });
      check?.(sound, values, audio);
      return finish(base(source.name) + '-' + suffix, edit, sound, values, context);
    },
  };
}

export function createSoundTools({ number, choice, color, flag, pick, seconds, drawWaveform, context, imageResult }) {
  const file = (label = 'Audio or video file', multiple = false) => pick(accept, multiple, label);
  const kind = choice('kind', 'Sound type', ['Music or mixed sound', 'Speech only']);
  const editor = (fields, suffix, action, edit, check) => soundEditor(file(), choice, fields, edit, suffix, action, check);

  return {
    'extract-audio': {
      fields: [file('Video file'), seconds('start', 'Start'), seconds('end', 'End, 0 = end of file'), seconds('fadeIn', 'Fade in'), seconds('fadeOut', 'Fade out'),
        choice('save', 'Save as', ['WAV, 16-bit', 'Original AAC track, not re-encoded'])],
      action: 'Extract audio',
      note: 'Saves the sound of a video at full quality: as WAV, or as an exact copy of the AAC track inside MP4, MOV and MKV files. For a small file to share, use the MP4 to MP3 converter instead.',
      async run(values, context = {}) {
        const { signal } = context;
        const source = firstFile(values.files);
        const { openSound, inspectSound, numberInRange } = await load();
        const start = numberInRange(values.start || 0, 'Start', 0, 86400, 'seconds'), end = numberInRange(values.end || 0, 'End', 0, 86400, 'seconds');
        const fadeIn = numberInRange(values.fadeIn || 0, 'Fade in', 0, 86400, 'seconds'), fadeOut = numberInRange(values.fadeOut || 0, 'Fade out', 0, 86400, 'seconds');
        const info = await inspectSound(source);
        const name = base(source.name) + '-audio';
        if (values.save?.startsWith('Original')) {
          if (fadeIn || fadeOut) throw new Error('A fade changes the sound, so it cannot be part of an exact copy. Set both fades to 0, or choose WAV.');
          if (!info.aac) throw new Error('The sound in ' + source.name + ' is ' + (info.sound?.codec ?? 'not AAC') + ', so there is no AAC track to copy. Choose WAV.');
          const { wrapAdts } = await import('@/lib/audio/containers');
          const { config, frameLength, readFrames } = info.aac;
          const all = await readFrames(signal);
          const at = time => Math.round(time * config.outputRate / frameLength);
          const frames = all.slice(at(start), end ? at(end) : undefined);
          if (!frames.length) throw new Error('Start and End leave nothing to save. The sound is ' + (all.length * frameLength / config.outputRate).toFixed(2) + ' seconds long.');
          const time = frames.length * frameLength / config.outputRate, bytes = wrapAdts(frames, config);
          return [{ name: name + '.aac', blob: new Blob([bytes], { type: 'audio/aac' }), text: time.toFixed(2) + ' s · ' + config.outputRate.toLocaleString('en-US')
            + ' Hz · AAC, about ' + Math.round(bytes.length * 8 / time / 1000) + ' kbps\nCopied from ' + source.name + ' without re-encoding.' }];
        }
        return finish(name, 'extract-audio', await openSound(source, { info, signal }), values, context, info.sound ? ['Source sound: ' + info.sound.codec + ' in ' + info.container] : []);
      },
    },

    'audio-converter': {
      fields: [file('Audio or video files', true),
        choice('sampleRate', 'Sample rate', ['Same as the file', '8000 Hz (phone systems)', '16000 Hz (speech recognition)', '22050 Hz', '32000 Hz', '44100 Hz (CD)', '48000 Hz (video)', '88200 Hz', '96000 Hz', '192000 Hz']),
        choice('depth', 'WAV format', ['16-bit PCM', '24-bit PCM', '32-bit float']),
        choice('layout', 'Channels', ['Same as the file', 'Mono', 'Stereo'])],
      action: 'Convert to WAV',
      async run(values, { signal, onProgress } = {}) {
        firstFile(values.files);
        const { openSound, inspectSound } = await load();
        const rate = parseInt(values.sampleRate, 10) || undefined;
        const outputs = [], failures = [];
        for (const [index, source] of [...values.files].entries()) {
          signal?.throwIfAborted();
          try {
            const info = await inspectSound(source);
            const sound = await openSound(source, { info, rate, signal });
            const from = info.sound?.rate ? 'Source: ' + info.sound.codec + ', ' + info.sound.rate.toLocaleString('en-US') + ' Hz' : '';
            const report = share => onProgress?.((index * 100 + share) / values.files.length, source.name);
            outputs.push(...await finish(base(source.name), 'audio-converter', sound, values, { signal, onProgress: report }, [values.depth, from].filter(Boolean)));
          } catch (error) {
            if (signal?.aborted) throw error;
            failures.push(error);
          }
        }
        if (!outputs.length) throw failures[0];
        return [...outputs, ...failures.map(error => ({ name: 'Not converted', text: error.message }))];
      },
    },

    'audio-tempo': editor([number('speed', 'Speed (1 = original, 2 = twice as fast)', 1.25, .25, 4, .01), kind], 'tempo', 'Change speed', 'audio-tempo',
      (sound, values, audio) => audio.checkStretchFits(sound, 1 / audio.numberInRange(values.speed, 'Speed', .25, 4))),

    'audio-pitch': editor([number('semitones', 'Shift in semitones (12 = one octave)', 3, -24, 24, .01), kind], 'pitch', 'Shift pitch', 'audio-pitch',
      (sound, values, audio) => audio.checkStretchFits(sound, 2 ** (audio.numberInRange(values.semitones, 'Shift', -24, 24, 'semitones') / 12))),

    'audio-fade': editor([seconds('fadeIn', 'Fade in', 1), seconds('fadeOut', 'Fade out', 1)], 'faded', 'Add fades', 'audio-fade'),

    'audio-noise-gate': editor([
      number('threshold', 'Open threshold (dBFS)', -42, -100, 0), number('reduction', 'Closed reduction (dB)', 60, 0, 100),
      number('attack', 'Attack (ms)', 4, .1, 1000, .1), number('release', 'Release (ms)', 90, .1, 2000, .1),
    ], 'gated', 'Apply gate', 'audio-noise-gate'),

    'remove-silence': editor([number('threshold', 'Silence threshold (dBFS)', -45, -90, 0, .1), seconds('minimum', 'Shortest pause to cut', .5), seconds('keep', 'Pause to leave at each cut', .2)],
      'no-silence', 'Remove silence', 'remove-silence'),

    'stereo-to-mono': editor([choice('mode', 'Output', ['Mix to mono', 'Left channel only', 'Right channel only', 'Swap left and right', 'Mono to two channels'])],
      'channels', 'Convert channels', 'stereo-to-mono'),

    'audio-waveform': {
      fields: [file(), number('width', 'Width (px)', 1200, 160, 8000), number('height', 'Height (px)', 300, 64, 4000),
        color('foreground', 'Waveform', '#6d4aff'), color('background', 'Background', '#ffffff'), flag('transparent', 'Transparent background'),
        flag('mono', 'One waveform for all channels')],
      action: 'Draw waveform',
      async run(values, { signal } = {}) {
        const source = firstFile(values.files);
        const { openSound, numberInRange, toMono, peakLevel } = await load();
        const width = numberInRange(values.width, 'Width', 160, 8000, 'pixels'), height = numberInRange(values.height, 'Height', 64, 4000, 'pixels');
        const loaded = await openSound(source, { signal });
        const sound = values.mono ? toMono(loaded) : loaded;
        const image = drawWaveform(sound, { width, height, foreground: values.foreground, background: values.transparent ? 'transparent' : values.background });
        // A centre line shows silent stretches, where the waveform itself has no height.
        const ctx = context(image);
        ctx.fillStyle = values.foreground;
        sound.channels.forEach((_, index) => ctx.fillRect(0, Math.round(image.height / sound.channels.length * (index + .5)), image.width, 1));
        const peak = peakLevel(sound.channels);
        return [{ ...await imageResult(image, base(source.name) + '-waveform', 'PNG'),
          text: describe(sound.rate, sound.channels.length, sound.channels[0].length / sound.rate) + '\nLoudest point: ' + (peak ? (20 * Math.log10(peak)).toFixed(1) + ' dBFS' : 'the file is silent')
            + '\nOne pixel column = ' + (sound.channels[0].length / sound.rate / width * 1000).toFixed(1) + ' ms' }];
      },
    },
  };
}
