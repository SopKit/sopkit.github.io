/** Text side of the Mermaid editor: examples, clean-up of pasted code and readable errors. Drawing happens in the renderer frame. */

export interface Example {
	name: string;
	code: string;
}

export const EXAMPLES: Example[] = [
	{
		name: "Flowchart",
		code: `flowchart TD
    A[Order arrives] --> B{In stock?}
    B -->|Yes| C[Pack the box]
    B -->|No| D[Order from supplier]
    D --> C
    C --> E([Ship])`,
	},
	{
		name: "Sequence",
		code: `sequenceDiagram
    participant U as Browser
    participant S as Server
    participant D as Database
    U->>S: GET /orders/42
    S->>D: SELECT
    D-->>S: 1 row
    S-->>U: 200 OK`,
	},
	{
		name: "Class",
		code: `classDiagram
    class Account {
        +String owner
        -int balance
        +deposit(int amount)
    }
    Account <|-- SavingsAccount
    Account "1" --> "*" Transaction : records`,
	},
	{
		name: "State",
		code: `stateDiagram-v2
    [*] --> Draft
    Draft --> Review: submit
    Review --> Draft: ask for changes
    Review --> Published: approve
    Published --> [*]`,
	},
	{
		name: "Entity relationship",
		code: `erDiagram
    CUSTOMER ||--o{ ORDER : places
    ORDER ||--|{ ORDER_LINE : contains
    CUSTOMER {
        int id PK
        string email
    }
    ORDER {
        int id PK
        int customer_id FK
        date created
    }`,
	},
	{
		name: "Gantt",
		code: `gantt
    title Website move
    dateFormat YYYY-MM-DD
    section Prepare
    List pages      :done, a1, 2026-03-02, 3d
    Copy texts      :active, a2, after a1, 5d
    section Launch
    Test links      :b1, after a2, 2d
    Switch over     :milestone, after b1, 0d`,
	},
	{
		name: "Pie",
		code: `pie showData
    title Support requests in March
    "Billing" : 42
    "Login" : 27
    "Shipping" : 18`,
	},
	{
		name: "Mind map",
		code: `mindmap
  root((Trip))
    Transport
      Train
      Bus
    Stay
      Hostel
    To pack
      Charger
      Rain jacket`,
	},
	{
		name: "Git graph",
		code: `gitGraph
    commit id: "start"
    branch feature
    commit id: "form"
    commit id: "tests"
    checkout main
    commit id: "hotfix"
    merge feature`,
	},
	{
		name: "Timeline",
		code: `timeline
    title Release plan
    January : Design
    February : Build
             : Internal test
    March : Launch`,
	},
	{
		name: "User journey",
		code: `journey
    title Buying a ticket
    section Search
      Find the train: 4: Traveller
      Compare prices: 2: Traveller
    section Pay
      Enter card: 3: Traveller, Bank
      Get ticket: 5: Traveller`,
	},
];

/**
 * Leaves out what the drawing frame refuses for safety: settings blocks and lines that make a shape open a link or run code.
 * Every left-out line stays as an empty comment, so that line numbers in errors match the code on screen.
 */
export function prepareMermaid(code: string): { source: string; notes: string[] } {
	const notes: string[] = [];
	const lines = code.replace(/\r\n?/g, "\n").split("\n");
	const drop = (from: number, to: number) => {
		for (let index = from; index <= to; index += 1) lines[index] = "%%";
	};
	const first = lines.findIndex((line) => line.trim() !== "");
	if (first >= 0 && lines[first].trim() === "---") {
		const end = lines.findIndex((line, index) => index > first && line.trim() === "---");
		if (end > 0) {
			drop(first, end);
			notes.push("The settings block between the --- lines was left out. Choose the theme above.");
		}
	}
	let settings = false;
	let links = false;
	for (let index = 0; index < lines.length; index += 1) {
		if (lines[index].includes("%%{")) {
			let end = index;
			while (end < lines.length - 1 && !lines[end].includes("}%%")) end += 1;
			drop(index, end);
			index = end;
			settings = true;
		} else if (/^\s*(?:click|links?)\b/i.test(lines[index])) {
			drop(index, index);
			links = true;
		}
	}
	if (settings) notes.push("The %%{init}%% settings were left out. Choose the theme above.");
	if (links) notes.push("Lines that start with click or link were left out, because a picture cannot open links.");
	return { source: lines.join("\n"), notes };
}

/** Mermaid counts lines without comments and lists every token it would accept. This names the line on screen and what stands there. */
export function explainError(message: string, source: string): { text: string; line: number | null } {
	const found = Number(message.match(/error on line (\d+)/i)?.[1]);
	if (!found) return { text: message.split("\n")[0], line: null };
	const read = source
		.split("\n")
		.map((text, index) => ({ text: text.trim(), number: index + 1 }))
		.filter(({ text }) => !text.startsWith("%%"));
	while (read.length > 0 && !read[0].text) read.shift();
	const line = read[found - 1];
	if (!line?.text) {
		const last = read.slice(0, found).reverse().find(({ text }) => text !== "");
		return { text: `The diagram ends too early${last ? `, after line ${last.number}: ${last.text}` : ""}. A closing bracket, quotation mark or end line is missing.`, line: last?.number ?? null };
	}
	return { text: `Line ${line.number} could not be read: ${line.text}`, line: line.number };
}

/** A white sheet behind the drawing, for places that would show dark lines on a dark page. */
export function withBackground(markup: string, color: string): string {
	const box = markup.match(/viewBox="([-\d.e]+)[\s,]+([-\d.e]+)[\s,]+([\d.e]+)[\s,]+([\d.e]+)"/);
	if (!box) return markup;
	return markup.replace(/^<svg[^>]*>/, (tag) => `${tag}<rect x="${box[1]}" y="${box[2]}" width="${box[3]}" height="${box[4]}" fill="${color}"/>`);
}
