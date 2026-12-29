/** Looks for the usual parts of a prompt by their wording. It does not judge or rewrite anything. */

const PARTS = [
	{ key: "role", label: "Role", why: "Who the model should answer as.", pattern: /\b(?:act as|you are|acting as|in the role of)\b[^.\n]{0,40}/i, add: "You are [the role that fits this task]." },
	{ key: "context", label: "Readers or background", why: "Who it is for and what the model cannot know.", pattern: /\b(?:audience|readers?|context|background|for (?:my|our|a|an|the) [a-z]+)\b/i, add: "It is for [who will read it]. Background: [facts the model cannot know]." },
	{ key: "limits", label: "Limits", why: "Length, and what to leave out.", pattern: /\b(?:must|do not|don't|avoid|never|at most|at least|no more than|exactly|under \d+|up to \d+|\d+ (?:words|sentences|items|points)|short)\b/i, add: "Length: [a number of words]. Leave out [what you do not want]." },
	{ key: "format", label: "Form of the answer", why: "A table, a list, JSON or plain paragraphs.", pattern: /\b(?:json|table|bullet(?:ed)?|numbered list|list|markdown|csv|headings?|paragraphs?|outline)\b/i, add: "Give the answer as [a table, a list or paragraphs]." },
	{ key: "example", label: "Example", why: "One sample shows a style better than a description.", pattern: /\b(?:for example|e\.g\.|for instance|like this|examples?|sample)\b/i, add: "Example of what I want: [paste one]." },
];

export function checkPrompt(prompt: string) {
	return PARTS.map(({ key, label, why, pattern }) => ({ key, label, why, found: prompt.match(pattern)?.[0].trim() ?? "" }));
}

/** The prompt once, unchanged, followed by one line for each part that was not found. */
export function completePrompt(prompt: string): string {
	if (!prompt.trim()) return "";
	const missing = PARTS.filter(({ pattern }) => !pattern.test(prompt)).map(({ add }) => add);
	return [prompt.trim(), ...(missing.length ? [missing.join("\n")] : [])].join("\n\n");
}
