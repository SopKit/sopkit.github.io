/** Prompt templates with {{name}} placeholders. */

const PLACEHOLDER = /\{\{\s*([\p{L}\p{M}\p{N}_ -]+?)\s*\}\}/gu;

export function templateVariables(template: string): string[] {
	return [...new Set(Array.from(template.matchAll(PLACEHOLDER), (match) => match[1]))];
}

export const readableName = (name: string) => {
	const words = name.replace(/[-_]+/g, " ").trim();
	return words.charAt(0).toUpperCase() + words.slice(1);
};

/** One pass over the template, so a value that contains {{…}} or $& arrives as it was typed. */
export function fillTemplate(template: string, values: Record<string, string>): string {
	return template.replace(PLACEHOLDER, (_, name: string) => values[name]?.trim() || `[${readableName(name)}]`);
}

/** Values that usually run over several lines get a larger box. */
export const isLongValue = (name: string) => /code|duties|limits|task|instruction|transcript|text|document|email|article|context|rules|example|features|notes|data|content|resume|description/i.test(name);

export interface PromptPreset {
	name: string;
	template: string;
	example: Record<string, string>;
}

export const PROMPT_PRESETS: PromptPreset[] = [
	{
		name: "System prompt",
		template: `You are {{role}}. You help {{audience}}.

What you do:
{{duties}}

How you write:
- Tone: {{tone}}
- Format: {{format}}
- Start with the answer. Leave out greetings and closing remarks.

What you do not do:
{{limits}}

If you do not know something, say so and name what would settle it.

Background you may rely on:
{{context}}`,
		example: { role: "the support assistant of a pottery shop", audience: "customers who have already placed an order", duties: "- Explain delivery, returns and glaze care.\n- Ask for the order number when a question depends on it.", tone: "warm and plain, no exclamation marks", format: "two or three short sentences", limits: "- Do not promise refunds. Pass those to a person.", context: "Orders leave within two working days. Returns are open for 14 days." },
	},
	{
		name: "Prompt with XML tags",
		template: `<document>
{{document}}
</document>

<instructions>
{{task}}
Use only what the document says. If the answer is not there, reply "Not in the document".
</instructions>

<output_format>
{{format}}
</output_format>`,
		example: { document: "Paste the text here.", task: "List every deadline with the person responsible.", format: "A table with the columns Deadline, Person and Task." },
	},
	{
		name: "Few-shot examples",
		template: `{{task}}

<examples>
<example>
Input: {{example_1_input}}
Output: {{example_1_output}}
</example>
<example>
Input: {{example_2_input}}
Output: {{example_2_output}}
</example>
<example>
Input: {{example_3_input}}
Output: {{example_3_output}}
</example>
</examples>

Input: {{input}}
Output:`,
		example: { task: "Sort each customer message into one label: delivery, refund or product question.", example_1_input: "Where is my parcel?", example_1_output: "delivery", example_2_input: "The mug arrived cracked, I want my money back.", example_2_output: "refund", example_3_input: "Can the bowl go in the oven?", example_3_output: "product question", input: "My tracking has not moved for a week." },
	},
	{
		name: "Code review",
		template: `Review this {{language}} code. It is meant to {{purpose}}.

Look for, in this order:
1. Wrong results and unhandled cases
2. Security problems
3. Slow paths
4. Names and structure

For each finding give the line, why it matters and a corrected snippet. Mark it critical, warning or minor. If the code is fine, say so and stop.

\`\`\`{{language}}
{{code}}
\`\`\``,
		example: { language: "JavaScript", purpose: "return the average of a list of numbers", code: "const average = (list) => list.reduce((a, b) => a + b) / list.length;" },
	},
	{
		name: "Article outline",
		template: `Write an outline for an article about {{topic}}.

Readers: {{audience}}
What they should be able to do afterwards: {{goal}}
Tone: {{tone}}

Give a title, 5 to 7 section headings and two or three points under each. Mark every point that needs a source with [source].`,
		example: { topic: "keeping a sourdough starter alive in a hot kitchen", audience: "home bakers in their first month", goal: "feed a starter on a schedule that suits 35 °C", tone: "friendly, no jargon" },
	},
	{
		name: "Cold email",
		template: `Write a first email from {{sender}} to {{recipient}}.

Why I am writing to this person: {{reason}}
What I offer: {{offer}}
What I ask for: {{request}}

At most 110 words. One request. Subject line of up to six words. No flattery, and nothing about my company that is not listed above.`,
		example: { sender: "Asha, who runs a two-person pottery studio", recipient: "the buyer of a hotel group", reason: "their new restaurant serves on plain white plates", offer: "a set of 60 hand-thrown plates, delivered in five weeks", request: "ten minutes on the phone next week" },
	},
	{
		name: "Meeting summary",
		template: `Summarise this {{meeting_type}} for people who were not there.

<transcript>
{{transcript}}
</transcript>

Write three parts: Decisions, Actions (a table with owner, task and date) and Open questions. Use names as they are spoken. If no date was given, write "no date". Do not add anything that is not in the transcript.`,
		example: { meeting_type: "weekly planning call", transcript: "Asha: The kiln is booked for Friday.\nRavi: Then I will glaze the bowls by Thursday." },
	},
];
