import { describe, expect, test } from "bun:test";
import { convertStamps } from "@/lib/text/dev/timestamps";
import { csvToSql, inClause, jsonToSql, minifySql } from "@/lib/text/dev/sql";
import { compareVersions, fitsRange, raise, readVersion, versionReport, writeVersion } from "@/lib/text/dev/version";
import { ipv4Forms, ipv6Report } from "@/lib/text/dev/ip";
import { convertCurl, fromFields, readCurl, shellWords } from "@/lib/text/dev/curl";
import { buildQuery, cleanUrl, cleanUrls, queryReport, readQuery } from "@/lib/text/dev/clean-url";
import { escapeUnicode, fromMorse, morse, toMorse, unescapeUnicode } from "@/lib/text/dev/signals";
import { findHeader, findMedia, findStatus } from "@/lib/text/dev/http-reference";
import { minifyCss, minifyHtml } from "@/lib/text/dev/minify";
import { PATTERNS } from "@/lib/text/dev/patterns";
import { mockRows } from "@/lib/text/dev/mock";
import { DEFAULT_COLUMNS, SQL_NAMES } from "@/lib/text/dev/options";
import { branchName } from "@/lib/text/dev/branch";
import { ESCAPE_STYLES } from "@/lib/text/dev/signals";

const auto = { unit: "Detect", zone: "UTC" };
const insert = { table: "t", names: SQL_NAMES[0], batch: 0, create: false };

describe("timestamps", () => {
	test("units", () => {
		for (const [text, unit] of [["1767225600", "seconds"], ["1767225600000", "milliseconds"], ["1767225600000000", "microseconds"], ["1767225600000000000", "nanoseconds"]]) {
			const out = convertStamps(text, auto);
			expect(out).toContain(`Read as: Unix time in ${unit}`);
			expect(out).toContain("ISO 8601 in UTC: 2026-01-01T00:00:00Z");
		}
		expect(convertStamps("-1", auto)).toContain("1969-12-31T23:59:59Z");
		expect(convertStamps("1.5", { unit: "Seconds", zone: "UTC" })).toContain("1970-01-01T00:00:01.500Z");
		expect(convertStamps("1000", { unit: "Milliseconds", zone: "UTC" })).toContain("1970-01-01T00:00:01Z");
	});
	test("dates that do not exist are refused", () => {
		expect(() => convertStamps("2026-02-30", auto)).toThrow();
		expect(() => convertStamps("2026-13-01", auto)).toThrow();
		expect(() => convertStamps("", auto)).toThrow();
	});
	test("zones and lists", () => {
		expect(convertStamps("1767225600", { unit: "Detect", zone: "Asia/Kolkata" })).toContain("05:30:00 (UTC+05:30)");
		expect(convertStamps("0\n2026-01-01T00:00:00Z\nnonsense", auto).split("\n").slice(0, 2)).toEqual(["0\t1970-01-01T00:00:00Z", "2026-01-01T00:00:00Z\t1767225600"]);
	});
});

describe("sql", () => {
	test("json", () => {
		expect(jsonToSql('[{"id":12345678901234567890,"n":"O\'Brien"},{"id":1.50,"ok":true}]', insert)).toBe(`INSERT INTO "t" ("id", "n", "ok") VALUES\n  (12345678901234567890, 'O''Brien', NULL),\n  (1.50, NULL, TRUE);`);
		expect(jsonToSql('{"a":"c:\\\\x"}', { ...insert, names: SQL_NAMES[1], table: "db.t" })).toBe("INSERT INTO `db`.`t` (`a`) VALUES\n  ('c:\\\\x');");
		expect(jsonToSql('{"a":"नमस्ते","b":true}', { ...insert, names: SQL_NAMES[2] })).toContain("(N'नमस्ते', 1)");
		expect(() => jsonToSql("[1]", insert)).toThrow("Item 1");
	});
	test("csv keeps codes as text and numbers as numbers", () => {
		const out = csvToSql("id,zip,price\n1,01234,2.50\n2,90210,10", { ...insert, create: true });
		expect(out).toContain(`("id", "zip", "price") VALUES\n  (1, '01234', 2.50),\n  (2, '90210', 10);`);
		expect(out).toContain(`"id" INTEGER,\n  "zip" VARCHAR(50),\n  "price" DECIMAL(4, 2)`);
		expect(csvToSql("day\n2026-01-15\n", { ...insert, create: true })).toContain('"day" DATE');
		expect(csvToSql("a,b\n1,\n2,x", insert)).toContain("(1, NULL)");
		expect(csvToSql("a,b\n1,\n2,x", { ...insert, nulls: false })).toContain("(1, '')");
		expect(csvToSql("a\n1\n2\n3", { ...insert, batch: 2 }).match(/INSERT/g)).toHaveLength(2);
	});
	test("in", () => {
		const o = { type: "Numbers", column: "id", unique: true, size: 0 };
		expect(inClause("12345678901234567890\n2\n2", o)).toBe("id IN (12345678901234567890, 2)");
		expect(() => inClause("1,x", o)).toThrow('"x" is not a number');
		expect(inClause("O'Neil, 'Ada'", { ...o, type: "Text in quotes", column: "" })).toBe("IN ('O''Neil', 'Ada')");
		expect(inClause("1,2,3", { ...o, size: 2 })).toBe("(id IN (1, 2)\n OR id IN (3))");
	});
	test("minify", () => {
		expect(minifySql("SELECT  a , b -- note\nFROM t /* x */ WHERE a = 'x  -- y' AND b >= 2 ;")).toBe("SELECT a,b FROM t WHERE a='x  -- y' AND b>=2;");
		expect(minifySql("SELECT /*+ INDEX(t i) */ count( * ) FROM t")).toBe("SELECT /*+ INDEX(t i) */ count(*) FROM t");
		expect(minifySql("SELECT * FROM t WHERE a - -1 > 0")).toBe("SELECT * FROM t WHERE a- -1>0");
		expect(minifySql("DO $$ begin  x; end $$")).toBe("DO $$ begin  x; end $$");
		expect(minifySql("a IN (1) AND b")).toBe("a IN (1) AND b");
	});
});

test("versions follow semver and npm", () => {
	const sorted = ["1.0.0-alpha", "1.0.0-alpha.1", "1.0.0-alpha.beta", "1.0.0-beta", "1.0.0-beta.2", "1.0.0-beta.11", "1.0.0-rc.1", "1.0.0"];
	for (let i = 1; i < sorted.length; i++) expect(compareVersions(readVersion(sorted[i - 1]), readVersion(sorted[i]))).toBe(-1);
	const next = (v: string, step: string) => writeVersion(raise(readVersion(v), step));
	expect(next("1.2.3-beta.1", "Patch")).toBe("1.2.3");
	expect(next("1.3.0-beta", "Minor")).toBe("1.3.0");
	expect(next("1.2.3-beta", "Minor")).toBe("1.3.0");
	expect(next("2.0.0-rc.1", "Major")).toBe("2.0.0");
	expect(next("1.2.3", "Major")).toBe("2.0.0");
	expect(next("1.2.3", "Prerelease")).toBe("1.2.4-beta.0");
	expect(next("1.2.4-beta.0", "Prerelease")).toBe("1.2.4-beta.1");
	for (const [v, r, ok] of [["1.9.0", "^1.2.0", true], ["2.0.0", "^1.2.0", false], ["0.3.0", "^0.2.3", false], ["0.0.4", "^0.0.3", false], ["1.2.9", "~1.2.3", true], ["1.3.0", "~1.2.3", false], ["1.5.0", "1.x", true], ["1.5.0", ">=1.2 <2", true], ["2.0.0", "1.2 - 2", true], ["1.2.3-beta.1", "^1.2.0", false], ["1.2.3-beta.2", "^1.2.3-beta.1", true], ["2.0.0-0", "^1.0.0", false], ["3.0.0", "1 || 3", true], ["1.0.0", "*", true], ["1.3.0", "<=1.2", false], ["1.3.0", ">1.2", true], ["1.2.5", ">1.2", false]] as [string, string, boolean][])
		expect([v, r, fitsRange(readVersion(v), r)]).toEqual([v, r, ok]);
	expect(() => readVersion("1.02.3")).toThrow();
	expect(versionReport("2.0.0 1.0.0", { bump: "Minor", tag: "", range: "" })[1].text).toBe("2.1.0");
});

test("ip addresses", () => {
	const v6 = ipv6Report("::ffff:192.0.2.1");
	expect(v6).toContain("Short form: ::ffff:192.0.2.1");
	const net = ipv6Report("2001:db8::1/64");
	expect(net).toContain("Network: 2001:db8::/64");
	expect(net).toContain("Last address: 2001:0db8:0000:0000:ffff:ffff:ffff:ffff");
	expect(net).toContain("18,446,744,073,709,551,616 (2^64)");
	expect(() => ipv6Report("1::2::3")).toThrow();
	expect(() => ipv6Report("::1/129")).toThrow();
	for (const form of ["192.0.2.1", "3221225985", "0xC0000201", "C0000201", "11000000.00000000.00000010.00000001", "11000000000000000000001000000001"]) expect(ipv4Forms(form)).toContain("Address: 192.0.2.1\nNumber: 3221225985\nHexadecimal: 0xC0000201");
	expect(() => ipv4Forms("4294967296")).toThrow("4294967295");
	expect(() => ipv4Forms("1.2.3")).toThrow();
});

describe("curl", () => {
	test("words", () => {
		expect(shellWords(`curl 'a b' "c \\"d\\" \\n" $'e\\'f\\n' \\\n g\\ h`)).toEqual(["curl", "a b", 'c "d" \\n', "e'f\n", "g h"]);
		expect(() => shellWords("curl 'x")).toThrow("not closed");
	});
	test("options", () => {
		const a = readCurl("curl -sSLXPUT example.com/x -d a=1 -d b=2 -u me:pw -k");
		expect(a).toMatchObject({ url: "http://example.com/x", method: "PUT", body: "a=1&b=2", user: "me:pw", insecure: true, redirects: true });
		expect(a.headers).toEqual([["Content-Type", "application/x-www-form-urlencoded"]]);
		expect(readCurl("curl -G https://a.b/?x=1 --data-urlencode 'q=a b&c'").url).toBe("https://a.b/?x=1&q=a%20b%26c");
		expect(readCurl("curl --json '{}' https://a.b").headers.map(([n]) => n)).toEqual(["Content-Type", "Accept"]);
		expect(readCurl("curl -I https://a.b").method).toBe("HEAD");
		expect(readCurl('curl ^"https://a.b/^" ^\n  -H ^"x: ^\\^"1^\\^"^"').headers).toEqual([["x", '"1"']]);
		expect(() => readCurl("wget x")).toThrow("start with curl");
		expect(() => readCurl("curl --nonsense https://a.b")).toThrow("--nonsense");
	});
	test("targets", () => {
		const source = `curl https://a.b/x -H 'Content-Type: application/json' -d '{"a": [1, null, true], "b": "é"}' -u me:pw`;
		expect(convertCurl(source, { format: "Python requests" })).toBe('import requests\n\nresponse = requests.post(\n    "https://a.b/x",\n    headers={\n        "Content-Type": "application/json",\n    },\n    auth=("me", "pw"),\n    json={\n        "a": [\n            1,\n            None,\n            True,\n        ],\n        "b": "é",\n    },\n    timeout=30,\n)\nprint(response.status_code)\nprint(response.text)');
		const js = convertCurl(source, { format: "fetch" });
		expect(js).toContain('"Authorization": "Basic bWU6cHc="');
		expect(js).toContain("body: JSON.stringify({");
		expect(convertCurl("curl https://a.b -d 'id=12345678901234567890' -H 'Content-Type: application/json'", { format: "axios" })).toContain('data: "id=12345678901234567890"');
		expect(convertCurl("curl https://a.b -F f=@p.png -F n=1", { format: "fetch" })).toContain('form.append("f", file /* the file p.png */);\nform.append("n", "1");');
		expect(convertCurl("curl https://a.b/?a=1", { format: "curl" })).toBe("curl 'https://a.b/?a=1'");
		expect(convertCurl("curl -X PUT https://a.b -d \"it's\"", { format: "curl" })).toBe("curl --request PUT \\\n  https://a.b \\\n  --header 'Content-Type: application/x-www-form-urlencoded' \\\n  --data-raw 'it'\\''s'");
	});
	test("generator", () => {
		expect(fromFields({ url: "https://a.b/x", method: "POST", headers: "", body: '{"a":1}' }, "curl")).toContain("'Content-Type: application/json'");
		expect(fromFields({ url: "https://a.b/x", method: "GET", headers: "", body: "x" }, "curl")).toBe("# A GET request has no body, so the body is left out.\ncurl https://a.b/x");
		expect(() => fromFields({ url: "a.b", method: "GET", headers: "", body: "" }, "curl")).toThrow();
	});
});

describe("links", () => {
	test("only tracking goes", () => {
		expect(cleanUrl("https://a.b/p?utm_source=x&q=a%20b+c&fbclid=1&empty=#top")).toEqual({ url: "https://a.b/p?q=a%20b+c&empty=#top", removed: ["utm_source", "fbclid"] });
		expect(cleanUrl("https://youtu.be/abc?si=xyz&t=30").url).toBe("https://youtu.be/abc?t=30");
		expect(cleanUrl("https://shop.example/?si=5&s=red").removed).toEqual([]);
		expect(cleanUrl("https://a.b/?q=1&id=2", { all: true, keep: "id" }).url).toBe("https://a.b/?id=2");
		expect(cleanUrl("https://a.b/?q=1&id=2", { remove: "q" }).url).toBe("https://a.b/?id=2");
		expect(() => cleanUrl("a.b?utm_source=1")).toThrow("full address");
		expect(cleanUrls("https://a.b/\nhttps://c.d/?gclid=1")[0].text).toBe("https://a.b/\nhttps://c.d/");
	});
	test("query strings", () => {
		expect(readQuery("https://a.b/?u=https://c.d/?x=1&n=a+b%21")).toEqual([{ name: "u", value: "https://c.d/?x=1" }, { name: "n", value: "a b!" }]);
		expect(readQuery("a=1&a=2&b")).toHaveLength(3);
		expect(readQuery("bad=%E0%A4%A")[0].value).toBe("%E0%A4%A");
		expect(JSON.parse(queryReport("a=1&a=2&__proto__=3")[1].text).a).toEqual(["1", "2"]);
		expect(() => readQuery("https://a.b/")).toThrow("no query string");
		expect(buildQuery("q=a b&c\nn=1", { base: "https://a.b/?z=1#h", spaces: "%20" })).toBe("https://a.b/?z=1&q=a%20b%26c&n=1#h");
		expect(buildQuery("q=a b", { spaces: "+ (as forms do)" })).toBe("q=a+b");
	});
});

describe("characters", () => {
	test("morse", () => {
		expect(toMorse("SOS, ok!").text).toBe("... --- ... --..-- / --- -.- -.-.--");
		expect(toMorse("Ça é").text).toBe("-.-.. .- / ..-..");
		expect(toMorse("a日").unknown).toEqual(["日"]);
		expect(fromMorse("... --- ... / — ·").text).toBe("SOS TE");
		expect(fromMorse(toMorse("A (B) C-D: 1/2 \"E\" X@Y.Z=1+1").text).text).toBe('A (B) C-D: 1/2 "E" X@Y.Z=1+1');
		expect(() => morse("日", { mode: "Encode" })).toThrow();
	});
	test("escapes", () => {
		const text = "aé€🌐\\x";
		expect(ESCAPE_STYLES.map((style) => escapeUnicode("é🌐", { style, ascii: false }))).toEqual(["\\u00E9\\u{1F310}", "\\u00E9\\uD83C\\uDF10", "\\u00E9\\U0001F310", "\\0000E9\\01F310", "&#xE9;&#x1F310;", "U+00E9 U+1F310"]);
		for (const style of ESCAPE_STYLES.filter((name) => !name.startsWith("CSS") && !name.startsWith("U+"))) expect(unescapeUnicode(escapeUnicode(text, { style, ascii: true }))).toBe(text);
		expect(unescapeUnicode("U+0041 U+1F310")).toBe("A🌐");
		expect(unescapeUnicode("\\u00e9abcd1 %u20AC \\x41 &#233;")).toBe("éabcd1 € A é");
		expect(() => unescapeUnicode("\\u{110000}")).toThrow("U+10FFFF");
	});
});

test("http reference", () => {
	expect(findStatus("404")).toContain("404 Not Found");
	expect(findStatus("5xx").split("\n")).toHaveLength(12);
	expect(findStatus("299")).toContain("like 200");
	expect(findStatus("")).toContain("511");
	expect(findHeader("etag")).toStartWith("ETag:");
	expect(findMedia("photo.JPG\nfont/woff2\n.unknownthing")).toBe(".jpg: image/jpeg\nfont/woff2: .woff2\n.unknownthing: not in this list. Servers send application/octet-stream for unknown files.");
	expect(findMedia("https://a.b/x/report.pdf?v=2")).toBe(".pdf: application/pdf");
	expect(findMedia("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")).toContain(".xlsx");
	expect(findMedia("image/*")).toContain(".webp");
});

describe("minify", () => {
	test("css", () => {
		expect(minifyCss("a :hover , b > c + d { color : red ; margin : 0 auto !important ; }")).toBe("a :hover,b>c+d{color:red;margin:0 auto!important}");
		expect(minifyCss("@media screen and (min-width : 600px) { a { width: calc( 100% - 2px ) } }")).toBe("@media screen and (min-width:600px){a{width:calc(100% - 2px)}}");
		expect(minifyCss("/* x */ a::before { content: \"  { ; } \" ; } /*! keep */")).toBe('a::before{content:"  { ; } "}/*! keep */');
		expect(minifyCss("a{background:url( data:image/png;base64,AA== ) no-repeat;--x: ;color:#fff}")).toBe("a{background:url(data:image/png;base64,AA==) no-repeat;--x: ;color:#fff}");
		expect(minifyCss("@import url(\"a.css\") ;\n.a{ &:hover , .b & { color:red } }")).toBe('@import url("a.css");.a{&:hover,.b &{color:red}}');
		expect(minifyCss("li:nth-child( 2n + 1 ) a{}")).toBe("li:nth-child(2n + 1) a{}");
		expect(minifyCss('a[href ~= "x"]  b{}')).toBe('a[href~="x"] b{}');
		expect(() => minifyCss("a{color:red")).toThrow("never closed");
		expect(() => minifyCss("a{}}")).toThrow("closing brace");
	});
	test("html", () => {
		expect(minifyHtml("<!doctype html>\n<ul>\n  <li> <a  href='x y'\n class = \"a\" > one </a> <b>two</b> </li>\n</ul>\n<!-- c -->")).toBe('<!doctype html><ul><li><a href=\'x y\' class="a"> one </a> <b>two</b></li></ul>');
		expect(minifyHtml("<pre>\n  a\n   b</pre> <textarea>\n x </textarea><script>\n// a\nb()\n</script>")).toBe("<pre>\n  a\n   b</pre><textarea>\n x </textarea><script>\n// a\nb()\n</script>");
		expect(minifyHtml("a <!-- x --> b")).toBe("a b");
		expect(minifyHtml("<!--[if mso]> x <![endif]--><p>1 < 2&nbsp; </p>")).toBe("<!--[if mso]> x <![endif]--><p>1 < 2&nbsp;</p>");
	});
});

test("every pattern of the library does what it says", () => {
	for (const [name, { pattern, yes, no }] of Object.entries(PATTERNS)) {
		const regex = new RegExp(pattern);
		for (const text of yes) expect([name, text, regex.test(text)]).toEqual([name, text, true]);
		for (const text of no) expect([name, text, regex.test(text)]).toEqual([name, text, false]);
	}
});

test("mock rows", () => {
	const rows = mockRows(200, DEFAULT_COLUMNS, "a");
	expect(rows).toEqual(mockRows(200, DEFAULT_COLUMNS, "a"));
	expect(rows).not.toEqual(mockRows(200, DEFAULT_COLUMNS, "b"));
	expect(new Set(rows.map((row) => row.email)).size).toBe(200);
	for (const row of rows) {
		expect(String(row.email)).toEndWith("@example.com");
		expect(row.joined >= "2024-01-01" && row.joined <= "2026-12-31").toBe(true);
		expect(row.amount >= 10 && row.amount <= 500).toBe(true);
	}
	const kinds = mockRows(3, "u: uuid\np: phone\ni: integer 5 to 5\no: one of x | y\nt: time\ns: sentence\nc: company", "z")[0];
	expect(kinds.u).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
	expect(kinds.i).toBe(5);
	expect(() => mockRows(1, "a: nonsense", "")).toThrow('"nonsense"');
	expect(() => mockRows(0, "a: word", "")).toThrow();
});

test("branch names", () => {
	const options = { prefix: "feature", keepTicket: true, longest: 50 };
	expect(branchName("SHOP-142: Café menu loads twice", options)).toBe("feature/SHOP-142-cafe-menu-loads-twice");
	expect(branchName("हिन्दी पेज", { ...options, prefix: "" })).toMatch(/^[a-z]+-[a-z]+$/);
	expect(branchName("fix it", { ...options, prefix: "../a b~/" })).toBe("feature/fix-it".replace("feature", "a-b-"));
	expect(() => branchName("!!!", options)).toThrow();
});

test("reference searches: several entries, groups and subjects", () => {
	expect(findStatus("404\n410, 503").match(/^\d{3} /gm)).toEqual(["404 ", "410 ", "503 "]);
	expect(findStatus("redirect")).toContain("301 Moved");
	expect(findStatus("299\n204")).toContain("299 is not in the IANA registry");
	expect(findHeader("security")).toContain("X-Content-Type-Options");
	expect(findHeader("cors")).toContain("Access-Control-Allow-Origin");
	expect(findHeader("cache").split("\n").length).toBeGreaterThan(5);
	expect(findHeader("etag, vary").split("\n")).toHaveLength(2);
});

test("integers beyond BIGINT get a DECIMAL column", () => {
	expect(jsonToSql('[{"a":12345678901234567890}]', { ...insert, create: true })).toContain("DECIMAL(20, 0)");
});

test("CSS escapes go both ways", () => {
	const css = ESCAPE_STYLES.find((style) => style.startsWith("CSS"))!;
	const coded = escapeUnicode("a🌐b é1", { style: css, ascii: false });
	expect(unescapeUnicode(coded, true)).toBe("a🌐b é1");
	expect(unescapeUnicode("\\1F310 x")).toBe("\\1F310 x");
});
