import { describe, expect, test } from "bun:test";
import { checkRobots, robotsReport } from "@/lib/seo-tools/robots";

const allowed = (rules: string, address: string, agent = "Googlebot") => checkRobots(rules.includes("user-agent") ? rules : `user-agent: *\n${rules}`, agent, address).allowed;

// Every row of the tables at developers.google.com/crawling/docs/robots-txt/robots-txt-spec
describe("Google: path matching", () => {
	const table: [string, string[], string[]][] = [
		["/", ["/", "/a/b"], []],
		["/*", ["/", "/a/b"], []],
		["/$", ["/"], ["/a"]],
		["/fish", ["/fish", "/fish.html", "/fish/salmon.html", "/fishheads", "/fishheads/yummy.html", "/fish.php?id=anything"], ["/Fish.asp", "/catfish", "/?id=fish", "/desert/fish"]],
		["/fish*", ["/fish", "/fish.html", "/fish/salmon.html", "/fishheads", "/fishheads/yummy.html", "/fish.php?id=anything"], ["/Fish.asp", "/catfish", "/?id=fish", "/desert/fish"]],
		["/fish/", ["/fish/", "/fish/?id=anything", "/fish/salmon.htm"], ["/fish", "/fish.html", "/animals/fish/", "/Fish/Salmon.asp"]],
		["/*.php", ["/index.php", "/filename.php", "/folder/filename.php", "/folder/filename.php?parameters", "/folder/any.php.file.html", "/filename.php/"], ["/", "/windows.PHP"]],
		["/*.php$", ["/filename.php", "/folder/filename.php"], ["/filename.php?parameters", "/filename.php/", "/filename.php5", "/windows.PHP"]],
		["/fish*.php", ["/fish.php", "/fishheads/catfish.php?parameters"], ["/Fish.PHP"]],
	];
	for (const [rule, matches, misses] of table) {
		test(`disallow: ${rule}`, () => {
			for (const path of matches) expect([path, allowed(`disallow: ${rule}`, path)]).toEqual([path, false]);
			for (const path of misses) expect([path, allowed(`disallow: ${rule}`, path)]).toEqual([path, true]);
		});
	}
});

describe("Google: order of precedence for rules", () => {
	test("the six published situations", () => {
		expect(allowed("allow: /p\ndisallow: /", "https://example.com/page")).toBe(true);
		expect(allowed("allow: /folder\ndisallow: /folder", "https://example.com/folder/page")).toBe(true);
		expect(allowed("allow: /page\ndisallow: /*.htm", "https://example.com/page.htm")).toBe(false);
		expect(allowed("allow: /page\ndisallow: /*.ph", "https://example.com/page.php5")).toBe(true);
		expect(allowed("allow: /$\ndisallow: /", "https://example.com/")).toBe(true);
		expect(allowed("allow: /$\ndisallow: /", "https://example.com/page.htm")).toBe(false);
	});
});

describe("Google: user agents", () => {
	const file = "user-agent: googlebot-news\ndisallow: /1\nuser-agent: *\ndisallow: /2\nuser-agent: googlebot\ndisallow: /3";
	test("the most specific group is the only one used", () => {
		expect(checkRobots(file, "Googlebot-News", "/x").group).toBe("googlebot-news");
		expect(checkRobots(file, "Googlebot", "/x").group).toBe("googlebot");
		expect(checkRobots(file, "GoogleOther", "/x").group).toBe("*");
		expect(checkRobots(file, "Otherbot", "/x").group).toBe("*");
	});
	test("groups for one crawler are combined, but never with *", () => {
		const fish = "user-agent: googlebot-news\ndisallow: /fish\nuser-agent: *\ndisallow: /carrots\nuser-agent: googlebot-news\ndisallow: /shrimp";
		expect(allowed(fish, "/fish", "googlebot-news")).toBe(false);
		expect(allowed(fish, "/shrimp", "googlebot-news")).toBe(false);
		expect(allowed(fish, "/carrots", "googlebot-news")).toBe(true);
	});
	test("a sitemap line does not split a group", () => {
		const file = "user-agent: a\nsitemap: https://example.com/sitemap.xml\nuser-agent: b\ndisallow: /";
		expect(allowed(file, "/x", "a")).toBe(false);
		expect(allowed(file, "/x", "b")).toBe(false);
	});
	test("googlebot/1.2 and googlebot* are googlebot", () => {
		for (const name of ["googlebot/1.2", "googlebot*", "GoogleBot"]) expect(allowed(`user-agent: ${name}\ndisallow: /`, "/x")).toBe(false);
	});
	test("Googlebot-Image falls back to googlebot, AdsBot ignores *", () => {
		expect(allowed("user-agent: googlebot\ndisallow: /", "/x", "Googlebot-Image")).toBe(false);
		expect(allowed("user-agent: *\ndisallow: /", "/x", "AdsBot-Google")).toBe(true);
		expect(allowed("user-agent: adsbot-google\ndisallow: /", "/x", "AdsBot-Google")).toBe(false);
	});
});

describe("RFC 9309", () => {
	// Section 5.1
	const simple = "User-Agent: *\nDisallow: *.gif$\nDisallow: /example/\nAllow: /publications/\n\nUser-Agent: foobot\nDisallow:/\nAllow:/example/page.html\nAllow:/example/allowed.gif\n\nUser-Agent: barbot\nUser-Agent: bazbot\nDisallow: /example/page.html\n\nUser-Agent: quxbot";
	test("the simple example", () => {
		expect(checkRobots(simple, "other", "/a/b.gif").allowed).toBe(false);
		expect(checkRobots(simple, "other", "/publications/").allowed).toBe(true);
		expect(checkRobots(simple, "foobot", "/example/page.html").allowed).toBe(true);
		expect(checkRobots(simple, "foobot", "/publications/").allowed).toBe(false);
		expect(checkRobots(simple, "bazbot", "/example/page.html").allowed).toBe(false);
		expect(checkRobots(simple, "quxbot", "/example/").allowed).toBe(true);
	});
	test("the longest match wins (section 5.2)", () => {
		const file = "User-Agent: foobot\nAllow: /example/page/\nDisallow: /example/page/disallowed.gif";
		expect(checkRobots(file, "foobot", "https://example.com/example/page/disallow.gif").allowed).toBe(true);
		expect(checkRobots(file, "foobot", "https://example.com/example/page/disallowed.gif").allowed).toBe(false);
	});
	test("encoded and raw characters are the same path", () => {
		expect(allowed("disallow: /foo/bar/ツ", "/foo/bar/%E3%83%84")).toBe(false);
		expect(allowed("disallow: /foo/bar/%E3%83%84", "/foo/bar/ツ")).toBe(false);
		expect(allowed("disallow: /foo/bar/%62%61%7A", "/foo/bar/baz")).toBe(false);
	});
	test("%2A and %24 stand for the characters themselves; $ inside a path is ordinary", () => {
		expect(allowed("disallow: /path/file-with-a-%2A.html", "/path/file-with-a-*.html")).toBe(false);
		expect(allowed("disallow: /path/file-with-a-%2A.html", "/path/file-with-a-b.html")).toBe(true);
		expect(allowed("disallow: /path/foo-%24", "/path/foo-$")).toBe(false);
		expect(allowed("disallow: /a$b", "/a$b")).toBe(false);
	});
	test("robots.txt itself is always allowed", () => {
		expect(allowed("disallow: /", "https://example.com/robots.txt")).toBe(true);
	});
});

test("the report names the rule and the lines that do nothing", () => {
	const text = robotsReport("Disallow: /early\nUser-agent: *\nDissallow: /x\nCrawl-delay: 5\nDisallow: private\nDisallow: /a\nAllow: /a/b", "Googlebot", "/a/b");
	expect(text).toStartWith("ALLOWED: Googlebot may crawl this address.");
	expect(text).toContain("Deciding rule: line 7, Allow: /a/b");
	expect(text).toContain("Also matches: line 6, Disallow: /a (shorter, so it loses)");
	expect(text).toContain("Line 1 comes before the first User-agent line");
	expect(text).toContain("Did you mean Disallow?");
	expect(text).toContain('"Crawl-delay" is not in the standard');
	expect(text).toContain('"private" does not start with /');
	expect(() => checkRobots("", "Mozilla/5.0 (compatible; Googlebot/2.1)", "/")).toThrow("only the crawler's name");
	expect(() => checkRobots("", "Googlebot", "example.com/a")).toThrow("https://");
});
