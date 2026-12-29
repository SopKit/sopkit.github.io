import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Your LinkedIn headline is the line under your name, and it holds up to 220 characters. Fill in your title, skills, who you help and one piece of proof, and this page sets them in up to seven formats with a character count on each. You can also paste the headline you have now to check its length and wording.

## What the formats look like

These come from the example that loads with the page, a payroll consultant:

- Plain title: Payroll Consultant
- Title and skills: Payroll Consultant | Tally, Zoho Payroll, PF and ESI filings
- Who you help: Payroll Consultant helping small factories pay 50 to 500 workers on time
- Title and proof: Payroll Consultant | 9 years, 60+ audits
- Help and proof: Payroll Consultant | I help small factories pay 50 to 500 workers on time | 9 years, 60+ audits

A format appears only when its boxes are filled, so you never get a headline with a hole in it.

## Choosing between them

Recruiters who search by job title need the title people really use. If your company calls you "Happiness Lead", put "Customer Support Manager" in the title box. The two formats with skills suit employees in roles where tools matter, such as developers and accountants. The "who you help" formats suit freelancers and consultants, because the reader is a customer and wants to know if you are for them.

Whatever you pick, put the important part first. LinkedIn shows your headline next to your name in search results, comments and invitations, and long ones are cut off there.

## Proof beats adjectives

"9 years, 60+ audits" takes 19 characters. "Passionate results-driven leader" takes 32 and could belong to anyone. The checker names words of this kind when it finds them in a headline you paste. Good proof can be a number, a known client you are allowed to name, a licence, or an exam rank.

## If you are looking for work

Fill in the "Open to" box to get a format that ends with the roles you want. Remember that it is public: your present employer can see it. LinkedIn's own Open to Work setting can be limited to recruiters, which is the safer choice if your search is private.

Students can use the course and year as the title, for example "Final-year Mechanical Engineering student", with two skills and one project.`,
	features: [
		"Up to seven headline formats built from one short form",
		"Character count against the 220 limit on every line, with a copy button",
		"Hides formats that would have a gap",
		"Checker for a headline you already use",
		"Points out adjectives that say nothing and suggests a number or skill",
	],
	howToUse: {
		name: "How to write a LinkedIn headline",
		steps: [
			{ name: "Clear the example", text: "Press Clear the form, then type the job title people would search for." },
			{ name: "List your skills", text: "Separate them with commas, strongest first. The formats use the first three or four." },
			{ name: "Say who you help and what they can do", text: "Start the second box with a verb, such as pay, sell, pass or move." },
			{ name: "Add proof", text: "One number, licence or client is enough." },
			{ name: "Copy one and test it", text: "Paste it into your profile, then look yourself up in LinkedIn search to see where it is cut." },
		],
	},
	faqs: [
		{ question: "How many characters can a LinkedIn headline have?", answer: "220, counting spaces. Emoji and symbols count too, so keep them few." },
		{ question: "Should I put my company name in the headline?", answer: "Yes if people know it or if you sell for it. Otherwise use the space for skills, because the company already appears in your experience section." },
		{ question: "Are the bars between parts required?", answer: "No. A bar, a comma or a dot all work. The bar is common because it is easy to see at small sizes." },
		{ question: "Does this use AI or read my profile?", answer: "Neither. It arranges what you type and never connects to LinkedIn." },
		{ question: "How often should I change it?", answer: "When your work or your audience changes. Before a job search, match the title to the adverts you are answering." },
	],
	seoDescription: "Set your title, skills, clients and proof into up to seven LinkedIn headline formats, each counted against the 220-character limit. Checks old ones too.",
};
