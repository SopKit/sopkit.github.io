/** Passages for the English typing test, written for this site. Plain keyboard characters only, so every key is reachable. */

export interface EnglishPassage {
	id: string;
	title: string;
	text: string;
}

export const ENGLISH_PASSAGES: EnglishPassage[] = [
	{
		id: "tea",
		title: "The tea stall",
		text: "The tea stall opens before the first bus arrives. By six in the morning the kettle is already loud, and the owner knows who wants less sugar without asking. Drivers stand near the road with their glasses, students share one bench, and an old radio reads the news to nobody in particular. When it rains the plastic sheet leaks in two places, so regular customers have learned where not to stand. He says the secret is patience: boil the ginger first, add the milk later, and never hurry the last minute.",
	},
	{
		id: "bridge",
		title: "How a bridge moves",
		text: "A long bridge is never completely still. Steel grows a little in the heat of the afternoon and shrinks again at night, so engineers leave narrow gaps between the sections of the road. You can hear them as a soft double knock when a car passes over. Wind matters too. A deck that is too light can start to swing, and for that reason models are tested in a wind tunnel before anything is built. The aim is not to stop every movement but to make sure that each one stays small.",
	},
	{
		id: "library",
		title: "A letter to the library",
		text: "Dear Ms Fernandes, I am writing about the reading room on the second floor. It has been closed since 14 March, and the notice on the door does not say when it will open again. Many of us prepare for exams there because it is quiet and has good light. If the work will take longer than a month, could the hall downstairs stay open until 9 pm? I would be glad to help with moving the chairs. Thank you for your time, and please let me know if you need the names of other readers.",
	},
	{
		id: "bread",
		title: "Waiting for bread",
		text: "Good bread needs four things and a lot of waiting. Mix flour, water, salt and a little yeast until no dry flour is left, then cover the bowl and walk away. After an hour the dough looks smooth, although nobody has kneaded it. Fold it over itself a few times and let it rest again. A cool kitchen slows the yeast and gives more flavour; a warm one saves time. Bake it hot, and do not cut the loaf at once, because the inside is still setting while it cools.",
	},
	{
		id: "maps",
		title: "Maps and flat paper",
		text: "Every flat map of the world is wrong somewhere, and it has to be. The skin of a ball cannot be pressed onto a table without stretching or tearing. Some maps keep the shapes of countries and pay for it with size, so land near the poles looks enormous. Others keep the areas true and bend the coastlines. Sailors once preferred a map on which a straight line meant a steady compass course. None of these maps is a mistake. Each one answers a different question, and trouble starts only when we forget which.",
	},
	{
		id: "night",
		title: "The night train",
		text: "The night train left eleven minutes late, which everyone agreed was a good sign. A family across the aisle unpacked dinner on a newspaper and offered some to the whole coach. Someone asked about the fan; someone else had a cousin who once repaired it. By midnight the lights were low and the wheels had found their rhythm. I woke at a small station with no name that I could see. A man walked along the platform selling hot milk, and then the dark fields began again.",
	},
	{
		id: "office",
		title: "Minutes of a meeting",
		text: "The meeting began at 10:30 with seven people present. Mr Rao reported that 240 orders were sent in October, 18 of them late. Two causes were named: a printer that failed twice, and labels typed by hand. It was agreed to replace the printer before 5 December and to copy addresses from the order form instead of typing them again. Ms Khan will check the first fifty parcels herself. The next meeting is on Tuesday, and each team should bring one figure, not a long report.",
	},
	{
		id: "birds",
		title: "Counting birds",
		text: "Once a year a group of volunteers counts the birds around the lake. They start in the dark, because ducks leave as soon as the fishermen arrive. Counting a flock is harder than it sounds: nobody can point at five hundred birds one by one. Instead you count twenty, learn how much space they fill, and move that space across the flock. Two people do it separately and compare. If the numbers are far apart, they laugh, pour some coffee, and count again while the light is still good.",
	},
];

/** Lower case with no punctuation, for a first try or for practising the letters alone. */
export function plainText(text: string): string {
	return text
		.toLowerCase()
		.replace(/[^a-z0-9\s]/g, "")
		.replace(/\s+/g, " ")
		.trim();
}

/** Fast typists reach about 200 words a minute, so the text never runs out before the clock. */
const WORDS_PER_MINUTE = 200;

/** The chosen passage first, then the others in turn, until there is enough for the time. */
export function buildEnglishTest(id: string, minutes: number, plain: boolean): string[][] {
	const first = Math.max(0, ENGLISH_PASSAGES.findIndex((p) => p.id === id));
	const out: string[][] = [];
	for (let i = 0, words = 0; words < minutes * WORDS_PER_MINUTE; i++) {
		const { text } = ENGLISH_PASSAGES[(first + i) % ENGLISH_PASSAGES.length];
		const next = (plain ? plainText(text) : text).split(" ");
		out.push(next);
		words += next.length;
	}
	return out;
}
