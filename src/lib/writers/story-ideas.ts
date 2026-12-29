/** Story ideas: every genre has its own people, places, problems, obstacles and turns. */

import { seededRandom } from "./pick-lists";

export const STORY_PARTS = ["who", "where", "problem", "obstacle", "turn"] as const;
export type StoryPart = (typeof STORY_PARTS)[number];

export const PART_LABELS: Record<StoryPart, string> = { who: "Main character", where: "Place", problem: "Problem", obstacle: "What stands in the way", turn: "Turn" };

export type Genre = "fantasy" | "scifi" | "mystery" | "romance" | "thriller" | "adventure" | "horror" | "comedy";

export const GENRES: { value: Genre; label: string }[] = [
	{ value: "fantasy", label: "Fantasy" },
	{ value: "scifi", label: "Science fiction" },
	{ value: "mystery", label: "Mystery" },
	{ value: "romance", label: "Romance" },
	{ value: "thriller", label: "Thriller" },
	{ value: "adventure", label: "Adventure" },
	{ value: "horror", label: "Horror" },
	{ value: "comedy", label: "Comedy" },
];

/**
 * who: "a ..."; where: "in/on/at ..."; problem: verb phrase after "who"; obstacle and turn: whole sentences
 * that make sense with any problem of the genre.
 */
export const STORY_LISTS: Record<Genre, Record<StoryPart, string[]>> = {
	fantasy: {
		who: ["a mapmaker who has never left her village", "a knight who has sold his sword", "a hedge witch with one spell left", "a stable boy who can hear horses speak", "a royal food taster", "a bridge troll who is tired of tolls", "a bell ringer in a temple without a god", "a dragon's last servant"],
		where: ["in a city built on the back of a sleeping giant", "in a kingdom where winter comes only when the king dies", "at a market where people trade memories", "in a forest that moves one mile each night", "on an island that is on no chart", "in a castle with one more door every morning", "at a school for spells that are out of use", "in a valley where names have power"],
		problem: ["must return a stolen crown before the new moon", "is chosen to marry the river", "wakes a guardian that was meant to sleep for ever", "agrees to carry a letter that cannot be read aloud", "has to find the child who was swapped at birth", "breaks the oath that kept the peace", "inherits a debt owed to a ghost", "must teach an enemy's heir to use magic"],
		obstacle: ["Every use of magic costs a year of life.", "The only guide speaks in lies.", "The temple has already named someone else as the hero.", "An old friend is hunting the same prize.", "Nobody who enters may leave with their own name.", "The road closes behind each traveller."],
		turn: ["The villain turns out to be keeping something worse asleep.", "The prophecy was written last week.", "The prize has a will of its own and does not want to be found.", "The helper has been dead since the first chapter.", "The price must be paid by someone who never agreed to it.", "The wrong they want to undo is what holds the kingdom together."],
	},
	scifi: {
		who: ["a repair technician on her last contract", "a translator for a species that does not lie", "a cargo pilot with a false licence", "a retired terraformer", "an android that failed its own recall", "a botanist who smuggles seeds", "a clerk who files the dreams of sleeping colonists", "a teenage radio operator"],
		where: ["on a station that has lost contact with Earth", "in a colony under two kilometres of ice", "aboard a ship that will arrive in three hundred years", "in a city where rain is rationed", "on a moon owned by one company", "in a town where every memory is backed up nightly", "at an outpost on the edge of a dying star", "in a habitat run by a vote taken every hour"],
		problem: ["receives a distress call in their own voice", "finds one passenger too many", "has nine days of air for ten people", "is ordered to switch off a machine that asks to live", "discovers that the crew's orders were forged", "must land a ship that nobody admits to building", "is the only one who remembers yesterday", "learns that the planet is awake"],
		obstacle: ["Any message takes four years to arrive.", "The ship's computer has started to leave things out.", "Half the crew has voted to do nothing.", "The only spare part is inside a person.", "Going back would erase the way home.", "The company's lawyer controls the airlock."],
		turn: ["Earth has been listening the whole time.", "The danger is a rescue that went wrong.", "The mission ended years ago and nobody told them.", "Another crew has already lived through this.", "The ship has been making the choices.", "The experiment was on the crew."],
	},
	mystery: {
		who: ["a night-shift librarian", "a retired judge", "a crossword setter", "a village postwoman who knows every envelope", "a detective who cannot recognise faces", "an insurance investigator", "a piano tuner with perfect pitch", "a hotel maid who notices everything"],
		where: ["in a seaside hotel closed for the winter", "in a village with one road in", "on an overnight train stuck in snow", "at a family reunion on a private island", "in an auction house before a famous sale", "in a boarding school at half-term", "at a theatre on opening night", "in a block of flats during a power cut"],
		problem: ["finds a body that everyone claims not to know", "receives a confession to a crime that has not happened", "discovers that a painting has been swapped for a perfect copy", "is left a house by a stranger", "hears a voice on a tape that should be blank", "opens a letter posted forty years ago", "notices that one guest never eats", "is asked to prove that a dead man is alive"],
		obstacle: ["Every witness tells the same story, word for word.", "The police closed the case that morning.", "The main suspect is the one who asked for help.", "The storm has cut the telephone line.", "The only clue is in a language nobody will admit to speaking.", "Someone tidies the scene each night."],
		turn: ["The victim planned it.", "The wrong person was meant to find the clue.", "Two people did it, and neither knows about the other.", "The first witness was never in the room.", "The motive is thirty years older than the crime.", "The crime hides a smaller one that matters more."],
	},
	romance: {
		who: ["a wedding planner who has given up on love", "a widowed baker", "a pilot who is home two days a month", "a bookshop owner about to sell", "a vet who prefers animals", "a speechwriter for hire", "a cook who has lost her sense of taste", "a divorce lawyer"],
		where: ["in a hill town during the festival season", "on a ferry that runs twice a day", "at a vineyard before the harvest", "in a city flat with a shared wall", "at a language school for beginners", "in a hospital canteen on the night shift", "on a long train journey south", "in a village that is moving to make way for a dam"],
		problem: ["has to pretend to be engaged for one weekend", "keeps getting letters meant for the previous tenant", "must share a workshop with a rival", "is hired to write someone else's love letters", "meets the one who left, now with a child", "bids against a stranger for the same house", "agrees to teach a dance to someone who hates music", "is stranded with an ex for three days"],
		obstacle: ["One of them leaves the country on Sunday.", "Their families have not spoken for a generation.", "One of them has a secret that the other would have to report.", "They agreed on day one that it would never happen.", "A promise to someone else comes first.", "Neither will be the first to say it."],
		turn: ["A friend arranged the whole meeting.", "The one who seemed cold has been helping in secret.", "An old heartbreak turns out to rest on one message that never arrived.", "The pretence was an open secret to everyone but them.", "The secret was known from the first day.", "The goodbye is what brings them together."],
	},
	thriller: {
		who: ["a court stenographer", "a former bodyguard", "a bank clerk with a clean record", "an air traffic controller", "a journalist who has lost her sources", "a locksmith who asks no questions", "a surgeon on suspension", "a translator at peace talks"],
		where: ["in a capital city during a summit", "at an airport that has just been sealed", "in a border town after midnight", "in an office tower on the last working day of the year", "on a motorway with no exits for an hour", "at a remote clinic with one doctor", "in a courthouse during a blackout", "on an oil platform in a storm"],
		problem: ["overhears a name that was meant to be secret", "is given someone else's bag and told to keep walking", "has until dawn to clear their name", "recognises the hostage as the planner", "is paid far too much for a simple job", "finds their own face on a wanted notice", "must choose which of two calls to answer", "receives a photo taken inside their home"],
		obstacle: ["The only person they trust works for the other side.", "Every phone call gives away their position.", "The deadline moves forward by an hour each time they ask for help.", "The proof would also convict them.", "Someone in the team is reporting every step.", "They cannot use their own name."],
		turn: ["The target was never the one they were protecting.", "The threat was a test, and they passed it.", "The enemy is trying to stop something worse.", "The person who sent them has been dead for a week.", "The deadline was never real.", "The person giving orders is a recording."],
	},
	adventure: {
		who: ["a river guide with a fear of deep water", "a museum cataloguer", "a park ranger who is about to retire", "a disgraced mountaineer", "a ship's cook", "a schoolteacher on her first holiday in ten years", "a pilot of very old planes", "a grandfather with one last map"],
		where: ["in a canyon that floods without warning", "on a glacier that is breaking up", "in a desert where the wells are marked wrong", "along a pilgrims' road that has been closed for a century", "on a chain of islands in monsoon season", "in a jungle around a lost railway", "in caves under an old monastery", "on a frozen lake at the start of the thaw"],
		problem: ["must deliver medicine before the pass closes", "finds half of a map in a borrowed coat", "sets out to find a plane that vanished in 1962", "has to bring a rival back alive", "bets everything on a race that has no rules", "follows a trail left by a missing sister", "is the only one who can read the markers", "has to cross a border that moved overnight"],
		obstacle: ["The supplies are gone by the second morning.", "Another team is one day ahead.", "The only guide has never been this far.", "The weather gives them two days.", "One of the group wants them to fail.", "The bridge on the map does not exist."],
		turn: ["What they find at the end is a warning.", "The person they set out to help does not want help.", "The way out was the way in.", "Someone made this journey before them and left help on the way.", "The lost place still has people in it.", "The whole errand was invented to bring them there."],
	},
	horror: {
		who: ["a night nurse", "a house painter working alone", "a sound engineer", "a boy who no longer sleeps", "a couple expecting their first child", "a cleaner in an empty office", "an estate agent with one house left to sell", "a lighthouse keeper's replacement"],
		where: ["in a hospital wing that is due to be demolished", "in a house where the clocks stop at 3:10", "in a village that locks its doors at noon", "at a campsite with one tent too many", "in a flat above a closed cinema", "in a school during the summer break", "on a farm where the dogs will not go near the well", "in a tunnel between two stations"],
		problem: ["finds a room that is not on the plans", "hears their own footsteps a second too late", "starts to get calls from a disconnected number", "sees the same stranger in every old photograph", "cannot count the children the same way twice", "discovers scratches on the inside of the cellar door", "is thanked for something they do not remember doing", "finds a diary that describes tomorrow"],
		obstacle: ["Nobody else can see it.", "It learns something new each night.", "Leaving makes it worse for whoever stays.", "The neighbours ask them not to mention it.", "It only moves when the light is on.", "The last tenant left a list of rules, and one is missing."],
		turn: ["They let it in on the first day.", "It was trying to warn them.", "They are what haunts the place.", "The room they thought was safest is where it sleeps.", "It has already taken their place once.", "The one who believed them is not alive."],
	},
	comedy: {
		who: ["a magician whose tricks have started to work", "a very honest estate agent", "a retired spy in a gardening club", "a wedding singer who knows four songs", "a substitute teacher with the wrong timetable", "a mayor elected by mistake", "a chef who can only cook for one", "a ghost who is afraid of people"],
		where: ["at a village fête with a strict committee", "in a hotel that is booked twice over", "on a coach tour with no driver's mate", "at a school reunion for the wrong year", "in an office where nobody knows what the company does", "at a pet show", "in a very small airport", "at a family dinner for thirty"],
		problem: ["has to hide a goat until Monday", "is mistaken for the guest of honour", "must give a speech about a person they never met", "accidentally wins a contest they were judging", "loses the only key to the only toilet", "agrees to three dates on one evening", "has to keep a surprise party secret from the wrong person", "sends a private message to the whole town"],
		obstacle: ["Their mother has decided to help.", "The local paper is already there.", "Every lie needs a second one within five minutes.", "Two people who must never meet arrive together.", "The one sensible person has just resigned.", "Nobody can remember who is in charge."],
		turn: ["Everyone else was pretending too.", "The mistake turns out to be the best thing on the programme.", "The person they fear most is also an impostor.", "The secret was printed in last week's newsletter.", "The town votes to do it again every year.", "The most important person in the room has been serving the drinks."],
	},
};

export type StoryIdea = Record<StoryPart, number>;

/** A new idea. Kept parts stay; every other part changes when the list has another entry. */
export function nextIdea(genre: Genre, seed: number, current?: StoryIdea, keep: readonly StoryPart[] = []): StoryIdea {
	const random = seededRandom(seed);
	const idea = {} as StoryIdea;
	for (const part of STORY_PARTS) {
		const size = STORY_LISTS[genre][part].length;
		const draw = Math.floor(random() * size);
		if (current && keep.includes(part)) idea[part] = current[part];
		else idea[part] = current && draw === current[part] ? (draw + 1) % size : draw;
	}
	return idea;
}

export const partText = (genre: Genre, idea: StoryIdea, part: StoryPart) => STORY_LISTS[genre][part][idea[part]];

/** The idea as three sentences. */
export function ideaText(genre: Genre, idea: StoryIdea): string {
	const get = (part: StoryPart) => partText(genre, idea, part);
	const where = get("where");
	return `${where.charAt(0).toUpperCase()}${where.slice(1)}, ${get("who")} ${get("problem")}. ${get("obstacle")} ${get("turn")}`;
}

export const ideaCount = (genre: Genre) => STORY_PARTS.reduce((total, part) => total * STORY_LISTS[genre][part].length, 1);
