/** Typing test for program code. A wrong key does not move on, so the finished text is always right and every slip is counted. */

export interface Snippet {
	language: string;
	name: string;
	code: string;
}

export const SNIPPETS: Snippet[] = [
	{ language: "JavaScript", name: "Group a list", code: 'const byCity = new Map();\nfor (const { city, name } of people) {\n  if (!byCity.has(city)) byCity.set(city, []);\n  byCity.get(city).push(name);\n}\nconsole.log([...byCity.entries()]);' },
	{ language: "JavaScript", name: "Wait for a pause", code: "export function debounce(fn, ms = 250) {\n  let timer;\n  return (...args) => {\n    clearTimeout(timer);\n    timer = setTimeout(() => fn(...args), ms);\n  };\n}" },
	{ language: "TypeScript", name: "Typed result", code: 'type Result<T> = { ok: true; value: T } | { ok: false; error: string };\n\nfunction parsePort(text: string): Result<number> {\n  const port = Number(text);\n  if (!Number.isInteger(port) || port < 1 || port > 65535) {\n    return { ok: false, error: `Bad port: ${text}` };\n  }\n  return { ok: true, value: port };\n}' },
	{ language: "TypeScript", name: "Pick keys", code: "function pick<T, K extends keyof T>(source: T, keys: K[]): Pick<T, K> {\n  const out = {} as Pick<T, K>;\n  for (const key of keys) out[key] = source[key];\n  return out;\n}" },
	{ language: "Python", name: "Count words", code: 'from collections import Counter\n\ndef top_words(path, n=10):\n    with open(path, encoding="utf-8") as f:\n        words = f.read().lower().split()\n    return Counter(w.strip(".,!?") for w in words).most_common(n)' },
	{ language: "Python", name: "Retry", code: "def retry(times, *errors):\n    def wrap(fn):\n        def run(*args, **kwargs):\n            for left in range(times - 1, -1, -1):\n                try:\n                    return fn(*args, **kwargs)\n                except errors:\n                    if left == 0:\n                        raise\n        return run\n    return wrap" },
	{ language: "Java", name: "Binary search", code: "static int find(int[] sorted, int key) {\n    int low = 0, high = sorted.length - 1;\n    while (low <= high) {\n        int mid = (low + high) >>> 1;\n        if (sorted[mid] < key) low = mid + 1;\n        else if (sorted[mid] > key) high = mid - 1;\n        else return mid;\n    }\n    return -(low + 1);\n}" },
	{ language: "Java", name: "Stream", code: 'Map<String, Long> perStatus = orders.stream()\n    .filter(o -> o.total() > 0 && !o.cancelled())\n    .collect(Collectors.groupingBy(Order::status, Collectors.counting()));' },
	{ language: "Go", name: "HTTP handler", code: 'func health(w http.ResponseWriter, r *http.Request) {\n    if r.Method != http.MethodGet {\n        http.Error(w, "method not allowed", http.StatusMethodNotAllowed)\n        return\n    }\n    w.Header().Set("Content-Type", "application/json")\n    fmt.Fprintln(w, `{"ok": true}`)\n}' },
	{ language: "Go", name: "Worker pool", code: "jobs := make(chan int, 100)\nvar wg sync.WaitGroup\nfor i := 0; i < 4; i++ {\n    wg.Add(1)\n    go func() {\n        defer wg.Done()\n        for id := range jobs {\n            process(id)\n        }\n    }()\n}" },
	{ language: "Rust", name: "Parse a pair", code: 'fn pair(line: &str) -> Option<(&str, i64)> {\n    let (key, value) = line.split_once(\'=\')?;\n    Some((key.trim(), value.trim().parse().ok()?))\n}' },
	{ language: "Rust", name: "Match", code: 'match args.get(1).map(|s| s.as_str()) {\n    Some("add") => add(&args[2..])?,\n    Some("list") | None => list()?,\n    Some(other) => eprintln!("unknown command: {other}"),\n}' },
	{ language: "SQL", name: "Rank per group", code: "SELECT city, name, total,\n       RANK() OVER (PARTITION BY city ORDER BY total DESC) AS place\nFROM customers\nWHERE total > 0 AND created_at >= '2026-01-01'\nORDER BY city, place;" },
	{ language: "SQL", name: "Insert or update", code: "INSERT INTO stock (sku, qty)\nVALUES ('A-100', 5), ('B-200', 12)\nON CONFLICT (sku) DO UPDATE\nSET qty = stock.qty + excluded.qty;" },
	{ language: "CSS", name: "Card grid", code: ".cards {\n  display: grid;\n  grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));\n  gap: clamp(1rem, 2vw, 2rem);\n}\n\n.card:hover { transform: translateY(-2px); }" },
	{ language: "HTML", name: "Form field", code: '<label for="email">Email</label>\n<input id="email" name="email" type="email" required\n       autocomplete="email" aria-describedby="email-hint">\n<p id="email-hint">We only use it for the receipt.</p>' },
];

export const LANGUAGES = [...new Set(SNIPPETS.map((snippet) => snippet.language))];
export const MOST_CHARACTERS = 2000;

/** Own code made typeable: tabs become four spaces, spaces at line ends and empty lines around the code go. */
export function cleanCode(code: string): string {
	return code
		.replace(/\r\n?/g, "\n")
		.replace(/\t/g, "    ")
		.replace(/[^\S\n]+$/gm, "")
		.replace(/^\n+|\n+$/g, "")
		.slice(0, MOST_CHARACTERS)
		.trimEnd();
}

export interface Progress {
	/** Position of the next character to type. */
	at: number;
	/** Keys that matched. Indents are filled in, so they are not counted. */
	right: number;
	wrong: number;
	/** How often each expected character was missed. */
	missed: Record<string, number>;
}

export const START: Progress = { at: 0, right: 0, wrong: 0, missed: {} };

/** Phone keyboards turn straight quotes into curly ones. */
const straight = (key: string) => ({ "“": '"', "”": '"', "„": '"', "‘": "'", "’": "'", "\u00a0": " " })[key] ?? key;

export function skipIndent(code: string, at: number): number {
	if (at > 0 && code[at - 1] !== "\n") return at;
	let next = at;
	// Empty lines are passed as well: pressing Enter once is enough.
	while (code[next] === " " || code[next] === "\n") next += 1;
	return next;
}

export function press(code: string, progress: Progress, keys: string): Progress {
	let { at, right, wrong } = progress;
	const missed = { ...progress.missed };
	for (const raw of keys) {
		if (at >= code.length) break;
		if (straight(raw) === code[at]) {
			right += 1;
			at += 1;
			if (code[at - 1] === "\n") at = skipIndent(code, at);
		} else {
			wrong += 1;
			missed[code[at]] = (missed[code[at]] ?? 0) + 1;
		}
	}
	return { at, right, wrong, missed };
}

export interface Score {
	/** Five keys count as one word, as in ordinary typing tests. */
	wpm: number;
	perMinute: number;
	accuracy: number;
	seconds: number;
}

export function score({ right, wrong }: Pick<Progress, "right" | "wrong">, milliseconds: number): Score {
	const minutes = milliseconds / 60_000;
	return {
		wpm: minutes > 0 ? right / 5 / minutes : 0,
		perMinute: minutes > 0 ? right / minutes : 0,
		accuracy: right + wrong > 0 ? (right / (right + wrong)) * 100 : 100,
		seconds: milliseconds / 1000,
	};
}

export const nameOf = (character: string) => (character === " " ? "Space" : character === "\n" ? "Enter" : character);

export const mostMissed = (missed: Record<string, number>): [string, number][] =>
	Object.entries(missed)
		.sort((a, b) => b[1] - a[1])
		.slice(0, 8);
