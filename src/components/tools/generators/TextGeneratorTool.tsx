"use client";

import { useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Copy, RefreshCw, Sparkles } from "lucide-react";

const TEMPLATES = {
	poem: {
		label: "Poem Generator",
		templates: [
			"In the {adj} light of {time},\nWhere {noun1} meets the {noun2},\nA whisper of {emotion} fills the air,\nAnd {natureMany} drift without a care.\n\nThrough {adj2} paths we wander still,\nWith {emotion2} hearts and iron will.\nThe {noun3} speaks of days gone by\nBeneath the vast and {adj3} sky.",
			"Oh {noun1}, so {adj} and true,\nYour {noun2} shines with morning dew.\nIn gardens where the {natureOne} grows,\nA {adj2} wind for ever blows.\n\nWith {emotion} we hold you near\nThrough every season, year by year.",
			"The {noun1} at {time} reminds me so\nOf {adj} days and firelight's glow,\nWhen {emotion} was all we knew\nAnd all the world felt {adj2} and new.",
		],
		adjectives: ["golden", "silver", "gentle", "quiet", "silent", "radiant", "distant"],
		adjectives2: ["peaceful", "hidden", "tender", "boundless", "restless"],
		adjectives3: ["endless", "starlit", "amber", "crimson", "sapphire"],
		nouns1: ["moonlight", "silence", "river", "forest", "ocean"],
		nouns2: ["soul", "spirit", "beauty", "grace", "melody", "flame"],
		nouns3: ["wind", "dawn", "shadow", "echo", "tide"],
		emotions: ["love", "wonder", "hope", "joy", "peace", "longing"],
		emotions2: ["grateful", "hopeful", "steadfast", "gentle", "burning"],
		natureMany: ["wildflowers", "raindrops", "sunbeams", "autumn leaves"],
		natureOne: ["wild rose", "ivy", "jasmine", "clover", "foxglove"],
		times: ["dawn", "twilight", "midnight", "sunrise", "dusk"],
	},
	excuse: {
		label: "Excuse Generator",
		openings: ["Sorry, I can't make it today.", "I would love to, but I can't.", "I have to cancel, sorry.", "Please start without me."],
		// Whole reasons, so the problem and what follows always belong together.
		reasons: [
			"My cat locked me out and I'm waiting for a locksmith.",
			"The dog chewed through my charger and I have to buy a new one before work.",
			"The washing machine flooded the kitchen and I'm still mopping.",
			"My car won't start and the breakdown service is an hour away.",
			"I locked my keys in the car and I'm waiting for someone to open it.",
			"I spilled coffee on my laptop and I'm trying to save my files.",
			"There is a leak in the ceiling and the plumber can only come between 2 and 5.",
			"The fridge has died and I have a week of food to rescue.",
			"I double-booked myself and the other one is my mother.",
			"I went to the wrong side of town and the next bus is in 50 minutes.",
			"The power went out in our building and the lift is stuck with my bike in it.",
			"My neighbour is moving house today and I said yes months ago.",
			"The parrot has learned my ringtone and I missed all six of your calls.",
			"I sat down for five minutes at noon and it is now evening.",
			"The satnav sent me to a street with the same name in another town.",
			"My tortoise has escaped and is, somehow, faster than me.",
			"The dentist had a gap today and I can't talk or eat until six.",
			"I'm in a meeting that was meant to end two hours ago.",
			"The delivery I have waited three weeks for is coming today, some time.",
			"I ironed my only clean shirt and now it has an iron-shaped hole.",
		],
		closings: ["Can we do next week?", "I owe you one.", "Tell me how it goes.", "Next time I'll bring the snacks."],
	},
};

function pick(arr) {
	return arr[Math.floor(Math.random() * arr.length)];
}

function generatePoem() {
	const t = TEMPLATES.poem;
	return pick(t.templates)
		.replace("{adj}", pick(t.adjectives))
		.replace("{adj2}", pick(t.adjectives2))
		.replace("{adj3}", pick(t.adjectives3))
		.replace("{noun1}", pick(t.nouns1))
		.replace("{noun2}", pick(t.nouns2))
		.replace("{noun3}", pick(t.nouns3))
		.replace("{emotion}", pick(t.emotions))
		.replace("{emotion2}", pick(t.emotions2))
		.replace("{natureMany}", pick(t.natureMany))
		.replace("{natureOne}", pick(t.natureOne))
		.replace("{time}", pick(t.times));
}

/** Three different reasons in one go. */
function generateExcuses() {
	const t = TEMPLATES.excuse;
	const left = [...t.reasons];
	return Array.from({ length: 3 }, () => {
		const reason = left.splice(Math.floor(Math.random() * left.length), 1)[0];
		return `${pick(t.openings)} ${reason} ${pick(t.closings)}`;
	});
}

const GENERATOR_MAP = {
	"poetry-generator": { make: () => [generatePoem()], label: "Generate Poem" },
	"excuse-generator": { make: generateExcuses, label: "Generate Excuses" },
};

export default function TextGeneratorTool({ toolId }: { toolId: keyof typeof GENERATOR_MAP }) {
	const config = GENERATOR_MAP[toolId];
	const [results, setResults] = useState<string[]>([]);

	const generate = useCallback(() => {
		setResults(config.make());
		toast.success("Generated!");
	}, [config]);

	const copyAll = () => {
		navigator.clipboard.writeText(results.join("\n\n---\n\n"));
		toast.success("Copied to clipboard");
	};

	return (
		<Card>
			<CardHeader>
				<CardTitle className="text-lg flex items-center gap-2">
					<Sparkles className="h-5 w-5 text-primary" />
					{config.label}
				</CardTitle>
			</CardHeader>
			<CardContent className="space-y-4">
				<div className="flex gap-2">
					<Button onClick={generate} className="gap-2">
						<RefreshCw className="h-4 w-4" />
						{config.label}
					</Button>
					{results.length > 0 && (
						<Button variant="outline" onClick={copyAll} className="gap-2">
							<Copy className="h-4 w-4" />
							Copy All
						</Button>
					)}
				</div>
				{results.length > 0 && (
					<div className="space-y-3">
						{results.map((result, i) => (
							<div
								key={i}
								className="p-4 rounded-lg bg-muted/40 border border-border/50 cursor-pointer hover:bg-muted/60 transition-colors"
								onClick={() => {
									navigator.clipboard.writeText(result);
									toast.success("Copied!");
								}}
							>
								<pre className="whitespace-pre-wrap text-sm font-sans leading-relaxed">{result}</pre>
							</div>
						))}
					</div>
				)}
				{results.length === 0 && (
					<div className="text-center py-12 text-muted-foreground">
						<Sparkles className="h-12 w-12 mx-auto mb-4 opacity-30" />
						<p>Press the button above.</p>
						<p className="text-xs mt-2 opacity-60">Put together from written lines on your device. No AI is used and nothing is sent.</p>
					</div>
				)}
			</CardContent>
		</Card>
	);
}
