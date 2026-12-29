import { countWords } from "./draft";

/**
 * Compares a resume with a job advert by plain word matching and checks
 * whether software can read the basics. It does not imitate any employer's
 * applicant tracking system; those are private and differ from one another.
 */

const FILLER = new Set(
	("a about above across after all also am an and any are around as at based be been being best better both but by can candidate candidates company could daily day days deliver do does doing during each employee employer employment ensure equal etc every excellent exceptional experience experienced fast for from full get good great growing growth has have having he help helping her high highly hire hiring his how ideal if in including into is it its job join just keep key know knowledge least level like looking love make making may minimum more most multiple must need needed needs new nice no not of offer on one only opportunity opportunities or other our out over part passion passionate people per person please plus position preferred proven provide qualification qualifications qualified related relevant required requirement requirements requires responsibilities responsibility responsible role salary seeking several should similar skill skills solid some strong such successful support team teams than that the their them then there these they things this those through time to together too tools track two understanding up us use used using various very want was way we well were what when where which while who will willing with within without work working world would year years yes you your ability able apply application applicants benefits bonus office remote hybrid onsite location reports reporting including day-to-day environment fluent familiar familiarity comfortable hands-on proficiency proficient demonstrated degree bachelor bachelors master masters field equivalent ideally desirable essential i don't eg ie inc ltd llc pvt per hour hours week weeks month months monthly weekly annual full-time part-time contract permanent send email click visit website date closing deadline duties duty tasks task include involves involve regular regularly hands full part mail").split(" "),
);

/** Two-word terms that should be judged as one. */
const PHRASES =
	"month end close|bank reconciliation|gst returns|balance sheet|vendor management|cash flow|project management|product management|machine learning|deep learning|data analysis|data science|data entry|data engineering|customer service|customer support|customer success|account management|stakeholder management|change management|risk management|supply chain|human resources|financial modelling|financial modeling|financial reporting|month end|accounts payable|accounts receivable|business analysis|business development|digital marketing|content marketing|email marketing|social media|search engine|google analytics|google ads|power bi|unit testing|test automation|web development|front end|back end|full stack|version control|cloud computing|network security|information security|quality assurance|quality control|user research|user experience|graphic design|public speaking|event planning|lead generation|cold calling|inventory management|patient care|lesson planning|classroom management|spring boot|react native|rest api|rest apis|ruby on rails|sql server|time management|problem solving|visual studio|node js|computer vision|natural language|a/b testing|ci/cd".split("|").sort((a, b) => b.length - a.length);

const TOKEN = /\.?[\p{L}\p{N}][\p{L}\p{M}\p{N}]*(?:[.+#/&'’-]+[\p{L}\p{N}]+)*(?:\+\+|#)?/gu;

function normal(word: string): string {
	return word.toLowerCase().replace(/’/g, "'").replace(/'s$/, "");
}

/** Reduce plurals and simple verb endings so "dashboards" meets "dashboard". */
export function stem(word: string): string {
	const w = normal(word);
	if (w.length < 5 || !/^[a-z]+$/.test(w)) return w;
	let out = w;
	if (out.endsWith("ies")) out = `${out.slice(0, -3)}y`;
	else if (/(ss|us|is)$/.test(out)) return out;
	else if (/(ches|shes|xes|sses|zes)$/.test(out)) out = out.slice(0, -2);
	else if (out.endsWith("s")) out = out.slice(0, -1);
	if (out.length > 6 && out.endsWith("ing")) out = out.slice(0, -3);
	else if (out.length > 5 && out.endsWith("ed")) out = out.slice(0, -2);
	if (/([b-df-hj-km-np-rtv-z])\1$/.test(out)) out = out.slice(0, -1);
	return out.length > 4 && out.endsWith("e") ? out.slice(0, -1) : out;
}

function tokens(text: string): string[] {
	// "month-end" and "month end" are the same term; so are "e-commerce" and "ecommerce".
	const plain = text.replace(/\be-(?=\p{L}{3})/giu, "e").replace(/(\p{L})[-‐‑](?=\p{L})/gu, "$1 ");
	return (plain.match(TOKEN) ?? []).flatMap((token) => (/^(ci\/cd|a\/b|tcp\/ip|pl\/sql|24\/7)$/i.test(token) ? [token] : token.split(/\/(?=\p{L}{2})/u)));
}

export interface JobTerm {
	term: string;
	uses: number;
	found: boolean;
}

/** Terms the advert uses, most repeated first, with whether the resume has them. */
export function matchTerms(resume: string, job: string, max = 30): JobTerm[] {
	const resumeStems = tokens(resume).map(stem);
	const resumeSet = new Set(resumeStems);
	const resumeLine = ` ${resumeStems.join(" ")} `;
	const jobTokens = tokens(job);
	const found = new Map<string, { term: string; uses: number; first: number; found: boolean }>();

	const stems = jobTokens.map(stem);
	const covered = new Set<number>();
	for (const phrase of PHRASES) {
		const parts = tokens(phrase).map(stem);
		for (let i = 0; i + parts.length <= stems.length; i += 1) {
			if (!parts.every((part, j) => stems[i + j] === part && !covered.has(i + j))) continue;
			parts.forEach((_, j) => covered.add(i + j));
			const known = found.get(phrase);
			if (known) known.uses += 1;
			else found.set(phrase, { term: jobTokens.slice(i, i + parts.length).join(" "), uses: 1, first: i, found: resumeLine.includes(` ${parts.join(" ")} `) });
		}
	}

	jobTokens.forEach((token, index) => {
		if (covered.has(index)) return;
		const word = normal(token);
		const key = stems[index];
		const styled = /^\.?\p{Lu}[\p{Lu}\p{N}+#./&-]*$/u.test(token) || /[+#.]/.test(token);
		if (FILLER.has(word) || FILLER.has(word.split("'")[0]) || /^\d/.test(word)) return;
		// Short words count only when they look like a name: SQL, C#, Go, R, AWS.
		if (word.length < 4 && !styled && !/^\p{Lu}/u.test(token)) return;
		const known = found.get(key);
		if (known) known.uses += 1;
		else found.set(key, { term: token, uses: 1, first: index, found: resumeSet.has(key) });
	});

	return [...found.values()]
		.sort((a, b) => b.uses - a.uses || a.first - b.first)
		.slice(0, max)
		.map(({ term, uses, found: has }) => ({ term, uses, found: has }));
}

export interface ReadCheck {
	id: string;
	ok: boolean;
	text: string;
}

/** A run of 8 to 15 digits that is not a pair of years such as 2021 - 2026. */
function hasPhone(text: string): boolean {
	return (text.match(/\+?\(?\d[\d ().-]{6,}\d/g) ?? []).some((run) => {
		const digits = run.replace(/\D/g, "");
		return digits.length >= 8 && digits.length <= 15 && !/^(?:(?:19|20)\d{2}){2}$/.test(digits);
	});
}

const HEADING = (words: string) => new RegExp(`^\\s*(?:[^\\p{L}\\n]{0,4})(?:${words})\\b[^.\\n]{0,30}$`, "imu");

export interface FileFacts {
	/** Pages in an uploaded PDF. */
	pages?: number;
	bytes?: number;
}

/** Yes/no checks on what plain text can show. Layout, fonts and colours are not visible here. */
export function readChecks(resume: string, file: FileFacts = {}): ReadCheck[] {
	const words = countWords(resume);
	const head = resume.slice(0, 600);
	const email = /[\p{L}\p{N}._%+-]+@[\p{L}\p{N}.-]+\.\p{L}{2,}/iu;
	const strange = (resume.match(/[\uE000-\uF8FF\uFFFD]/g) ?? []).length;
	const years = new Set(resume.match(/\b(19[7-9]\d|20[0-4]\d)\b/g) ?? []).size;
	const numbers = resume.split("\n").filter((line) => /\d+(\.\d+)?\s?%|[₹$£€]\s?\d|\b\d{2,}[+,]?\d*\s+\p{L}/u.test(line) && !email.test(line) && !hasPhone(line)).length;
	const checks: ReadCheck[] = [
		{
			id: "email",
			ok: email.test(head),
			text: email.test(head) ? "Email address near the top." : email.test(resume) ? "Your email address is far down. Move it to the top, in the body and not in a page header." : "No email address found. If it is on your resume, it may be in a page header or an image, which software can miss.",
		},
		{ id: "phone", ok: hasPhone(resume), text: hasPhone(resume) ? "Phone number found." : "No phone number found." },
		{ id: "experience", ok: HEADING("(?:work |professional |relevant )?experience|employment|work history|internships?").test(resume), text: "" },
		{ id: "education", ok: HEADING("education|academic|qualifications?").test(resume), text: "" },
		{ id: "skills", ok: HEADING("(?:key |technical |core )?skills|technologies|tools").test(resume), text: "" },
		{ id: "dates", ok: years >= 1, text: years >= 1 ? "Years found, so jobs can be put in order." : "No years found. Give each job and course a start and end date." },
		{
			id: "length",
			ok: words >= 150 && words <= 1100,
			text: words < 150 ? `Only ${words} words. Either the resume is very short or part of it could not be read.` : words > 1100 ? `${words} words is more than two full pages for most layouts.` : `${words} words.`,
		},
		{
			id: "numbers",
			ok: numbers >= 2,
			text: numbers >= 2 ? `${numbers} lines give a number, such as a percentage, a sum or a count.` : "Hardly any results with a number. Say how many, how much or how fast where you can.",
		},
		{
			id: "symbols",
			ok: strange === 0,
			text: strange === 0 ? "No unreadable symbols." : `${strange} unreadable ${strange === 1 ? "symbol" : "symbols"}, usually icon fonts used for phone, email or bullets. Replace them with words.`,
		},
	];
	for (const [id, name] of [["experience", "Experience"], ["education", "Education"], ["skills", "Skills"]] as const) {
		const check = checks.find((item) => item.id === id);
		if (check) check.text = check.ok ? `${name} heading found on its own line.` : `No ${name} heading on a line of its own. Plain headings are the easiest for software to sort.`;
	}
	if (file.bytes !== undefined) {
		const mb = file.bytes / 1_048_576;
		checks.push({
			id: "size",
			ok: mb <= 2.5,
			text: mb <= 2.5 ? `File size ${mb < 0.1 ? "under 0.1" : mb.toFixed(1)} MB.` : `The file is ${mb.toFixed(1)} MB. Greenhouse, one common system, does not parse resumes over 2.5 MB.`,
		});
	}
	return checks;
}
