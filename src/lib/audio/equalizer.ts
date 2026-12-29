/** A ten-band graphic equalizer: one peaking filter per octave, at the centres that hardware units use. */

export const EQ_BANDS = [31.25, 62.5, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];
export const EQ_LIMIT = 12;
/** A filter this wide covers one octave, so neighbouring sliders meet without doubling each other. */
export const EQ_Q = Math.SQRT2;

export const EQ_PRESETS: Record<string, { name: string; gains: number[] }> = {
	flat: { name: "Flat", gains: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
	bass: { name: "More bass", gains: [6, 5, 4, 2, 0, 0, 0, 0, 0, 0] },
	treble: { name: "More treble", gains: [0, 0, 0, 0, 0, 0, 1, 3, 5, 6] },
	voice: { name: "Clearer speech", gains: [-12, -9, -4, -2, 0, 1, 3, 4, 1, 0] },
	rumble: { name: "Less rumble", gains: [-12, -12, -6, 0, 0, 0, 0, 0, 0, 0] },
	hiss: { name: "Less hiss", gains: [0, 0, 0, 0, 0, 0, 0, -2, -6, -10] },
	rock: { name: "Rock", gains: [4, 3, 1, 0, -1, -1, 1, 2, 3, 3] },
	small: { name: "Small speaker", gains: [-12, -6, 2, 4, 2, 0, 0, 1, 2, 2] },
};

export const bandLabel = (hz: number) => (hz >= 1000 ? `${hz / 1000} kHz` : `${Math.round(hz)} Hz`);

/** One filter per band in a row, ending at `output`. Bands over half the sample rate are left out. Returns the filters by band. */
export function connectEqualizer(context: BaseAudioContext, input: AudioNode, output: AudioNode, gains: number[]): (BiquadFilterNode | undefined)[] {
	let last = input;
	const filters = EQ_BANDS.map((hz, index) => {
		if (hz >= context.sampleRate / 2) return undefined;
		const filter = context.createBiquadFilter();
		filter.type = "peaking";
		filter.frequency.value = hz;
		filter.Q.value = EQ_Q;
		filter.gain.value = gains[index];
		last.connect(filter);
		last = filter;
		return filter;
	});
	last.connect(output);
	return filters;
}
