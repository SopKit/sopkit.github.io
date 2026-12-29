// Extract audio, WAV conversion, tempo, pitch, fades, noise gate, silence removal, channels and waveform images.
// The sound processing itself lives in src/lib/audio, where it is unit tested; this file holds the fields and messages.

const accept = 'audio/*, video/*, .mp3, .m4a, .wav, .ogg, .opus, .flac, .mp4, .mov, .webm, .mkv';
const base = name => name.replace(/\.[^.]+$/, '') || 'audio';
const load = async () => ({ ...await import('@/lib/audio/decode'), ...await import('@/lib/audio/dsp') });
// Background noise in a pause is quieter than this (dBFS). Above it there is no threshold worth suggesting.
const loudPause = -20;
const kinds = { 'Music or mixed sound': 'music', 'Speech only': 'speech' };

function firstFile(files) {
  if (!files?.length) throw new Error('Choose an audio or video file first.');
  return files[0];
}

function describe({ rate, channels }) {
  const count = channels.length;
  return (channels[0].length / rate).toFixed(2) + ' s · ' + rate.toLocaleString('en-US') + ' Hz · '
    + (count === 1 ? 'mono' : count === 2 ? 'stereo' : count + ' channels');
}

export function createSoundTools({ number, choice, color, flag, pick, seconds, encodeWav, drawWaveform, context, imageResult }) {
  const file = (label = 'Audio or video file', multiple = false) => pick(accept, multiple, label);
  const saveAs = choice('save', 'Save as', ['WAV, 16-bit', 'MP3, 192 kbps']);
  const kind = choice('kind', 'Sound type', Object.keys(kinds));

  async function result(name, sound, values, signal, notes = []) {
    if (values.save?.startsWith('MP3')) {
      const { encodeSound, mp3Rate } = await import('@/lib/audio/mp3');
      const { changeRate, toStereo } = await load();
      const ready = await changeRate(toStereo(sound), mp3Rate(sound.rate), signal);
      return [{ name: name + '.mp3', blob: await encodeSound(ready, 192, signal), text: [describe(ready), ...notes].join('\n') }];
    }
    return [{ name: name + '.wav', blob: encodeWav(sound, values.depth), text: [describe(sound), ...notes].join('\n') }];
  }

  /** `change` returns the new sound, or { sound, notes } when there is something to say about it. */
  const editor = (fields, suffix, action, change, extra = {}) => ({
    fields: [file(), ...fields, saveAs],
    action,
    ...extra,
    async run(values, { signal } = {}) {
      const source = firstFile(values.files);
      const audio = await load();
      const sound = await audio.openSound(source, { signal });
      const changed = await change(sound, values, audio, signal);
      signal?.throwIfAborted();
      const { sound: output, notes } = changed.sound ? changed : { sound: changed, notes: [] };
      return result(base(source.name) + '-' + suffix, output, values, signal, notes);
    },
  });

  return {
    'extract-audio': {
      fields: [file('Video file'), seconds('start', 'Start'), seconds('end', 'End, 0 = end of file'), seconds('fadeIn', 'Fade in'), seconds('fadeOut', 'Fade out'),
        choice('save', 'Save as', ['WAV, 16-bit', 'Original AAC track, not re-encoded'])],
      action: 'Extract audio',
      note: 'Saves the sound of a video at full quality: as WAV, or as an exact copy of the AAC track inside MP4, MOV and MKV files. For a small file to share, use the MP4 to MP3 converter instead.',
      async run(values, { signal } = {}) {
        const source = firstFile(values.files);
        const { openSound, inspectSound, trimSound, applyFades, numberInRange } = await load();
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
        const sound = applyFades(trimSound(await openSound(source, { info, signal }), start, end), fadeIn, fadeOut);
        return result(name, sound, {}, signal, info.sound ? ['Source sound: ' + info.sound.codec + ' in ' + info.container] : []);
      },
    },

    'audio-converter': {
      fields: [file('Audio or video files', true),
        choice('sampleRate', 'Sample rate', ['Same as the file', '8000 Hz (phone systems)', '16000 Hz (speech recognition)', '22050 Hz', '32000 Hz', '44100 Hz (CD)', '48000 Hz (video)', '88200 Hz', '96000 Hz', '192000 Hz']),
        choice('depth', 'WAV format', ['16-bit PCM', '24-bit PCM', '32-bit float']),
        choice('layout', 'Channels', ['Same as the file', 'Mono', 'Stereo'])],
      action: 'Convert to WAV',
      async run(values, { signal } = {}) {
        firstFile(values.files);
        const { openSound, inspectSound, changeRate, toMono, toStereo } = await load();
        const rate = parseInt(values.sampleRate, 10) || undefined;
        const outputs = [], failures = [];
        for (const source of values.files) {
          signal?.throwIfAborted();
          try {
            const info = await inspectSound(source);
            // The browser filters and converts while it decodes; changeRate only acts when it could not use this rate.
            let sound = await openSound(source, { info, rate, signal });
            if (rate) sound = await changeRate(sound, rate, signal);
            if (values.layout === 'Mono') sound = toMono(sound);
            if (values.layout === 'Stereo') sound = sound.channels.length === 1 ? { ...sound, channels: [sound.channels[0], sound.channels[0]] } : toStereo(sound);
            const from = info.sound?.rate ? 'Source: ' + info.sound.codec + ', ' + info.sound.rate.toLocaleString('en-US') + ' Hz' : '';
            outputs.push(...await result(base(source.name), sound, { depth: values.depth }, signal, [values.depth, from].filter(Boolean)));
          } catch (error) {
            if (signal?.aborted) throw error;
            failures.push(error);
          }
        }
        if (!outputs.length) throw failures[0];
        return [...outputs, ...failures.map(error => ({ name: 'Not converted', text: error.message }))];
      },
    },

    'audio-tempo': editor([number('speed', 'Speed (1 = original, 2 = twice as fast)', 1.25, .25, 4, .01), kind], 'tempo', 'Change speed', async (sound, values, audio, signal) => {
      const speed = audio.numberInRange(values.speed, 'Speed', .25, 4);
      audio.checkStretchFits(sound, 1 / speed);
      return { sound: await audio.changeTempo(sound, speed, kinds[values.kind], signal),
        notes: ['Was ' + audio.soundSeconds(sound).toFixed(2) + ' s. Speed ' + speed + ', pitch unchanged.'] };
    }),

    'audio-pitch': editor([number('semitones', 'Shift in semitones (12 = one octave)', 3, -24, 24, .01), kind], 'pitch', 'Shift pitch', async (sound, values, audio, signal) => {
      const semitones = audio.numberInRange(values.semitones, 'Shift', -24, 24, 'semitones');
      audio.checkStretchFits(sound, 2 ** (semitones / 12));
      return { sound: await audio.changePitch(sound, semitones, kinds[values.kind], signal),
        notes: [(semitones > 0 ? '+' : '') + semitones + ' semitones: every frequency × ' + (2 ** (semitones / 12)).toFixed(4) + '. Length unchanged.'] };
    }),

    'audio-fade': editor([seconds('fadeIn', 'Fade in', 1), seconds('fadeOut', 'Fade out', 1)], 'faded', 'Add fades', (sound, values, audio) => {
      const up = audio.numberInRange(values.fadeIn || 0, 'Fade in', 0, 86400, 'seconds'), down = audio.numberInRange(values.fadeOut || 0, 'Fade out', 0, 86400, 'seconds');
      const time = audio.soundSeconds(sound);
      if (!up && !down) throw new Error('Both fades are 0, so nothing would change. Enter a length for at least one.');
      return { sound: audio.applyFades(sound, up, down), notes: ['Fade in ' + up + ' s, fade out ' + down + ' s.',
        ...up + down > time ? ['The two fades overlap in this ' + time.toFixed(2) + ' s sound, so it never reaches full volume.'] : []] };
    }),

    'audio-noise-gate': editor([
      number('threshold', 'Open threshold (dBFS)', -42, -100, 0), number('reduction', 'Closed reduction (dB)', 60, 0, 100),
      number('attack', 'Attack (ms)', 4, .1, 1000, .1), number('release', 'Release (ms)', 90, .1, 2000, .1),
    ], 'gated', 'Apply gate', (sound, values, audio) => {
      const threshold = audio.numberInRange(values.threshold, 'Open threshold', -100, 0, 'dBFS');
      const { closedShare, ...output } = audio.noiseGate(sound, { threshold, reduction: audio.numberInRange(values.reduction, 'Closed reduction', 0, 100, 'dB'),
        attack: audio.numberInRange(values.attack, 'Attack', .1, 1000, 'ms'), release: audio.numberInRange(values.release, 'Release', .1, 2000, 'ms') });
      const hint = audio.quietLevel(sound);
      const share = closedShare < .005 ? 'The gate never closed: nothing stayed under ' + threshold + ' dBFS. ' + (hint > loudPause ? 'Even the quietest parts reach about ' + hint.toFixed(0) + ' dBFS, so this sound has no pauses to turn down.'
        : 'The quietest parts reach about ' + hint.toFixed(0) + ' dBFS, so try ' + (Math.round(hint) + 4) + '.')
        : closedShare > .995 ? 'The gate never opened: the whole sound is under ' + threshold + ' dBFS. Lower the threshold.'
          : 'Gate closed for ' + (closedShare * 100).toFixed(0) + '% of the time.';
      return { sound: output, notes: [share] };
    }),

    'remove-silence': editor([number('threshold', 'Silence threshold (dBFS)', -45, -90, 0, .1), seconds('minimum', 'Shortest pause to cut', .5), seconds('keep', 'Pause to leave at each cut', .2)],
      'no-silence', 'Remove silence', (sound, values, audio) => {
        const threshold = audio.numberInRange(values.threshold, 'Silence threshold', -90, 0, 'dBFS');
        const minimum = audio.numberInRange(values.minimum, 'Shortest pause to cut', .02, 86400, 'seconds');
        const keep = audio.numberInRange(values.keep || 0, 'Pause to leave at each cut', 0, 86400, 'seconds');
        if (keep >= minimum) throw new Error('The pause to leave must be shorter than the shortest pause to cut, or nothing would be removed.');
        const pauses = audio.findPauses(sound, threshold, minimum), before = audio.soundSeconds(sound);
        if (!pauses.length) {
          const hint = audio.quietLevel(sound);
          throw new Error('No pause of ' + minimum + ' s or longer stays under ' + threshold + ' dBFS. ' + (hint > loudPause ? 'Even the quietest parts of this file reach about ' + hint.toFixed(0) + ' dBFS, so it seems to have no pauses.'
            : 'The quietest parts of this file reach about ' + hint.toFixed(0) + ' dBFS. Try a threshold of ' + (Math.round(hint) + 4) + ', or enter a shorter pause.'));
        }
        if (pauses.length === 1 && pauses[0].start === 0 && pauses[0].end === sound.channels[0].length) {
          throw new Error('The whole file is under ' + threshold + ' dBFS, so everything would be cut. Lower the threshold, for example to ' + Math.max(-90, threshold - 15) + '.');
        }
        const output = audio.cutPauses(sound, pauses, keep), after = audio.soundSeconds(output);
        return { sound: output, notes: [pauses.length + (pauses.length === 1 ? ' pause' : ' pauses') + ' shortened, ' + (before - after).toFixed(2) + ' s removed. Was ' + before.toFixed(2) + ' s.'] };
      }),

    'stereo-to-mono': editor([choice('mode', 'Output', ['Mix to mono', 'Left channel only', 'Right channel only', 'Swap left and right', 'Mono to two channels'])],
      'channels', 'Convert channels', (sound, values, audio) => {
        const { channels } = sound, count = channels.length;
        const alike = count === 2 ? audio.correlation(channels[0], channels[1]) : undefined;
        const notes = ['Source: ' + (count === 1 ? 'mono' : count === 2 ? 'stereo' : count + ' channels') + '.'];
        if (count === 2 && alike === undefined) notes.push('One side of this file is silent. Use Left channel only or Right channel only to keep full volume.');
        else if (alike > .9999) notes.push('Left and right are the same, so this file was mono in two channels.');
        else if (alike < -.3 && values.mode === 'Mix to mono') notes.push('Left and right are close to opposite, so they cancel in the mix. Compare with Left channel only.');
        return { sound: audio.changeChannels(sound, values.mode), notes };
      }),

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
          text: describe(sound) + '\nLoudest point: ' + (peak ? (20 * Math.log10(peak)).toFixed(1) + ' dBFS' : 'the file is silent')
            + '\nOne pixel column = ' + (sound.channels[0].length / sound.rate / width * 1000).toFixed(1) + ' ms' }];
      },
    },
  };
}
