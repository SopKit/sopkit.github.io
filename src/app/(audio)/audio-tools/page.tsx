import CollectionPageJsonLd from "@/components/seo/CollectionPageJsonLd";
import HubPage, { HubParagraph, HubProse } from "@/components/seo/HubPage";
import { generateToolMetadata } from "@/lib/seo";
import { getAllToolsByCategory } from "@/lib/tools";

const DESCRIPTION =
	"Convert MP4 to MP3, record your voice, cut, speed up, repitch and clean audio in the browser. See which tool fits the job and what each one saves.";

export const metadata = generateToolMetadata({
	name: "Audio Tools",
	description: DESCRIPTION,
	route: "/audio-tools",
	category: "audio",
});

const GROUPS: { heading: string; blurb: string; ids: string[] }[] = [
	{
		heading: "Convert and record",
		blurb: "Get sound out of a video, change the file type or make a new recording.",
		ids: ["audio-to-mp3", "extract-audio", "audio-converter", "voice-recorder"],
	},
	{
		heading: "Cut and join",
		blurb: "Change what the listener hears first, last and in between.",
		ids: ["audio-trimmer", "audio-joiner", "remove-silence", "audio-fade", "reverse-audio"],
	},
	{
		heading: "Speed and pitch",
		blurb: "Tempo changes only the speed, pitch only the key, and speed changes both together.",
		ids: ["audio-tempo", "audio-pitch", "audio-speed"],
	},
	{
		heading: "Volume, noise and channels",
		blurb: "Even out levels, quieten the gaps between words and repair one-sided sound.",
		ids: ["audio-volume", "normalize-audio", "audio-noise-gate", "audio-equalizer", "stereo-to-mono"],
	},
	{
		heading: "Look inside a file",
		blurb: "Measure a recording or draw it, without changing it.",
		ids: ["audio-inspector", "audio-waveform", "audio-spectrogram", "audio-bpm-detector"],
	},
	{
		heading: "Tones, noise and practice",
		blurb: "Sounds made by the page itself, for testing speakers, tuning and keeping time.",
		ids: ["tone-generator", "frequency-sweep", "noise-generator", "binaural-beats", "dtmf-generator", "metronome", "guitar-tuner"],
	},
	{
		heading: "Speech and text",
		blurb: "Read text aloud, or write down what is said.",
		ids: ["text-to-speech", "speech-to-text"],
	},
];

export default function AudioHub() {
	const tools = getAllToolsByCategory("audio").filter((tool) => tool.route !== "/audio-tools");
	const named = new Set(GROUPS.flatMap((group) => group.ids));
	const groups = [
		...GROUPS.map(({ heading, blurb, ids }) => ({ heading, blurb, tools: ids.flatMap((id) => tools.find((tool) => tool.id === id) ?? []) })),
		{ heading: "More audio tools", tools: tools.filter((tool) => !named.has(tool.id)) },
	];

	return (
		<>
			<CollectionPageJsonLd groupKey="audio" name="Audio Tools" description={DESCRIPTION} />
			<HubPage
				title="Audio Tools"
				description="Convert, record, cut, repitch, clean and measure sound. Each tool does one job and reads both audio files and the sound of a video."
				route="/audio-tools"
				tools={tools}
				groups={groups}
				badge="Audio tools"
				guideTitle="An order that works for a spoken recording"
				guidePoints={[
					"Trim the start and end first, so later steps do not waste time on sound you will drop.",
					"If two people were recorded on separate sides, or only one side has sound, fix the channels before anything else is measured.",
					"Cut long pauses next, if you want them gone. A noise gate then only has the short gaps left to quieten.",
					"Set the loudness near the end with Normalize. Every earlier step can move the peaks.",
					"Save as WAV between steps and make the MP3 once, at the very end. Each MP3 save removes a little more detail.",
				]}
				faqs={[
					{
						question: "Why did my 5 MB MP3 turn into a 50 MB WAV?",
						answer: "WAV stores every sample without compression: CD-quality stereo takes about 10 MB a minute. The sound is the same, only the packing differs. Convert the finished file to MP3 to make it small again.",
					},
					{
						question: "How long can a file be?",
						answer: "The editing tools hold the decoded sound in memory, about 21 MB for each minute of CD-quality stereo. An hour is realistic on a computer; phones run out sooner. The MP3 converter works through MP4 and M4A files in pieces, so it accepts much longer recordings.",
					},
					{
						question: "Which file types can I open?",
						answer: "Your browser does the decoding. MP3, WAV, FLAC, OGG, M4A and the sound in MP4, MOV and WebM videos open in current Chrome. WMA, AMR and Dolby sound do not, and the tools that meet one tell you which format they found.",
					},
				]}
				includeSiteSchema={false}
				includeItemList={false}
				inLayoutMain
			>
				<HubProse title="Three tools that sound alike">
					<HubParagraph>
						Changing speed, tempo and pitch are different jobs. Change Audio Speed works like a tape: faster is also higher.
						The tempo tool makes a lecture shorter or a solo slower to practise, and voices stay natural. The pitch tool
						moves a song to another key and leaves its length alone.
					</HubParagraph>
				</HubProse>
				<HubProse title="MP3, WAV or the original track">
					<HubParagraph>
						To share the sound of a video, use the MP3 converter: the result is small and plays everywhere. To edit it
						afterwards, use Extract Audio, which saves an uncompressed WAV or copies the AAC track out of an MP4 without
						touching it. The WAV converter is for programs that ask for an exact format, such as 16 kHz mono for speech
						recognition.
					</HubParagraph>
				</HubProse>
				<HubProse title="Noise gate, remove silence or volume">
					<HubParagraph>
						A noise gate turns the sound down between sentences and keeps the timing, so it suits video, where the voice
						must match the picture. Remove Silence cuts those gaps out and makes the recording shorter. Neither takes
						noise away from under a voice. If the whole recording is too quiet, Normalize raises it until the loudest
						moment reaches the level you choose.
					</HubParagraph>
				</HubProse>
			</HubPage>
		</>
	);
}
