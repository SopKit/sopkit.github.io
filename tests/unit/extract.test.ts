import { describe, expect, test } from "bun:test";
import { findDomains, findEmails, findIps, findLinks, findPhones, sortFound } from "@/lib/text/extract";

const values = (items: { value: string }[]) => items.map((item) => item.value);

describe("e-mail addresses", () => {
	test("finds, lowers and counts", () => {
		const found = findEmails("Ann <Ann.Lee+news@Example.com>, bob@mail.example.co.uk; ann.lee+news@example.com.");
		expect(values(found)).toEqual(["ann.lee+news@example.com", "bob@mail.example.co.uk"]);
		expect(found[0].count).toBe(2);
	});
	test("source code around the address", () => {
		expect(values(findEmails('<a href="mailto:info@shop.example?subject=Hi">info@shop.example</a>'))).toEqual(["info@shop.example"]);
		expect(values(findEmails("https://x.example/?to=ann@example.com&cc=joe@example.org"))).toEqual(["ann@example.com", "joe@example.org"]);
		expect(values(findEmails("'ann@example.com' (joe@example.org) *eve@example.net*"))).toEqual(["ann@example.com", "joe@example.org", "eve@example.net"]);
	});
	test("image names and handles are no addresses", () => {
		expect(findEmails("logo@2x.png, @someone, a@b, user@localhost")).toEqual([]);
	});
	test("other scripts next to the address", () => {
		expect(values(findEmails("邮箱abc@qq.com邮箱 почта:ivan@mail.ru, ईमेल ravi@example.in।"))).toEqual(["abc@qq.com", "ivan@mail.ru", "ravi@example.in"]);
		expect(values(findEmails("Schreib an jörg@müller.de"))).toEqual(["jörg@müller.de"]);
	});
});

describe("links", () => {
	test("punctuation and brackets", () => {
		expect(values(findLinks("See https://example.com/a. And (https://en.wikipedia.org/wiki/Rust_(game)), or <https://example.org/x?y=1&amp;z=2>!"))).toEqual([
			"https://example.com/a",
			"https://en.wikipedia.org/wiki/Rust_(game)",
			"https://example.org/x?y=1&z=2",
		]);
	});
	test("Markdown", () => {
		expect(values(findLinks("[one](https://a.example/1)[two](https://b.example/2) **https://c.example/3**"))).toEqual(["https://a.example/1", "https://b.example/2", "https://c.example/3"]);
	});
	test("bare names, not files or addresses", () => {
		expect(values(findLinks("Go to youtube.com and www.example.org/help, open report.pdf, index.js, README.md and main.py; write to me@mail.example.com or 3.14 e.g. this"))).toEqual(["https://youtube.com", "https://www.example.org/help"]);
		expect(findLinks("youtube.com", { bare: false })).toEqual([]);
		expect(values(findLinks("bit.ly/3abc and docs.rs/serde"))).toEqual(["https://bit.ly/3abc", "https://docs.rs/serde"]);
	});
	test("the same link is counted once", () => {
		const found = findLinks("https://Example.com https://example.com/ https://example.com/A https://example.com/a");
		expect(found.map((item) => item.count)).toEqual([2, 1, 1]);
	});
	test("other schemes", () => {
		expect(values(findLinks("ftp://files.example.com/a.zip wss://live.example.com/socket"))).toEqual(["ftp://files.example.com/a.zip", "wss://live.example.com/socket"]);
	});
});

describe("domains", () => {
	test("from links and addresses", () => {
		const found = findDomains("https://www.google.com/search?q=test hello@example.com https://docs.github.com/en HTTPS://GOOGLE.com sales@google.com http://10.0.0.1/x");
		expect(found).toEqual([
			{ value: "google.com", detail: "link and e-mail address", count: 3 },
			{ value: "docs.github.com", detail: "link", count: 1 },
			{ value: "example.com", detail: "e-mail address", count: 1 },
		]);
		expect(values(findDomains("www.google.com a@b.example.com", { keepWww: true, emails: false }))).toEqual(["www.google.com"]);
	});
});

describe("phone numbers", () => {
	test("common styles", () => {
		expect(values(findPhones("Call +91 98765 43210, +1 (415) 555-0137 or 011-23456789. Office: (030) 1234 5678; +44 (0)20 7946 0958 ext. 12"))).toEqual([
			"+91 98765 43210",
			"+1 (415) 555-0137",
			"011-23456789",
			"(030) 1234 5678",
			"+44 (0)20 7946 0958",
		]);
	});
	test("dates, IP addresses, prices, card numbers and years are left out", () => {
		expect(findPhones("2024-12-30 30/12/2024 30.12.2024 192.168.100.200 1999-2003 4111111111111111 $12345678 1 234 567 id#123456789 2024-12-30 10:15:00")).toEqual([]);
	});
	test("digits only and duplicates", () => {
		const found = findPhones("+1 (415) 555-0137, +1 415 555 0137, +44 (0)20 7946 0958", { digitsOnly: true });
		expect(found.map(({ value, count }) => [value, count])).toEqual([["+14155550137", 2], ["+442079460958", 1]]);
	});
	test("two numbers with a space between them", () => {
		expect(values(findPhones("9876543210 9123456780"))).toEqual(["9876543210", "9123456780"]);
	});
	test("one number for each line", () => {
		expect(values(findPhones("98765 43210\n91234 56780"))).toEqual(["98765 43210", "91234 56780"]);
	});
	test("shortest length", () => {
		expect(findPhones("555-0137")).toEqual([]);
		expect(values(findPhones("555-0137", { minimum: 7 }))).toEqual(["555-0137"]);
	});
});

describe("IP addresses", () => {
	test("versions and ranges", () => {
		const found = findIps("from 192.168.1.22:8080 via 8.8.8.8, [2001:db8::8a2e:370:7334]:443 fe80::1%eth0 ::1 ::ffff:192.0.2.1 10.0.0.0/8");
		expect(found.map(({ value, detail }) => [value, detail])).toEqual([
			["192.168.1.22", "IPv4, private"],
			["8.8.8.8", "IPv4, public"],
			["2001:db8::8a2e:370:7334", "IPv6, documentation"],
			["fe80::1", "IPv6, link-local"],
			["::1", "IPv6, loopback"],
			["::ffff:192.0.2.1", "IPv6, IPv4 inside IPv6, documentation"],
			["10.0.0.0", "IPv4, private"],
		]);
	});
	test("no times, hardware addresses, long versions or impossible numbers", () => {
		expect(findIps("12:30:45 aa:bb:cc:dd:ee:ff 1.2.3.4.5 256.1.1.1 std::vector a.b.c.d")).toEqual([]);
	});
	test("one address in two spellings counts once", () => {
		expect(findIps("2001:0DB8:0000:0000:0000:0000:0000:0001 2001:db8::1")).toEqual([{ value: "2001:db8::1", detail: "IPv6, documentation", count: 2 }]);
	});
	test("filters and order", () => {
		expect(values(findIps("10.0.0.1 8.8.4.4 2606:4700::1111", { publicOnly: true }))).toEqual(["8.8.4.4", "2606:4700::1111"]);
		expect(values(findIps("10.0.0.1 2606:4700::1111", { kind: "v6" }))).toEqual(["2606:4700::1111"]);
		expect(values(sortFound(findIps("10.0.0.10 10.0.0.2"), "alphabet"))).toEqual(["10.0.0.2", "10.0.0.10"]);
	});
});

test("large text stays fast", () => {
	const text = "2024-12-30 10:15:00 GET https://example.com/a?b=1 from 203.0.113.9 user ann@example.com +1 415 555 0137\n".repeat(20_000);
	const start = performance.now();
	findEmails(text);
	findLinks(text);
	findPhones(text);
	findIps(text);
	expect(performance.now() - start).toBeLessThan(6000);
	const run = "a".repeat(200_000);
	const again = performance.now();
	findEmails(run);
	findLinks(run);
	expect(performance.now() - again).toBeLessThan(3000);
}, 20_000);

describe("addresses in other scripts", () => {
	test("e-mail", () => {
		expect(values(findEmails("ann@example.com, राम@डाकघर.भारत। info@डाकघर.भारत राम@example.com 联系 用户@例子.中国谢谢 ivan@пример.рф 1234@qq.com"))).toEqual(["ann@example.com", "राम@डाकघर.भारत", "info@डाकघर.भारत", "राम@example.com", "用户@例子.中国", "ivan@пример.рф", "1234@qq.com"]);
	});
	test("one domain in two spellings counts once", () => {
		expect(findDomains("https://müller.de/a müller.de https://xn--mller-kva.de")).toEqual([{ value: "müller.de", detail: "link", count: 3 }]);
	});
});

test("main domains by the Public Suffix List", () => {
	const main = (host: string) => values(findDomains(`https://${host}/`, { main: true }))[0];
	// These pairs come from the list's own test file, tests/test_psl.txt.
	expect(["a.b.example.com", "WwW.example.COM", "test.ac.jp", "www.test.ac.jp", "b.test.ck", "a.b.test.ck"].map(main)).toEqual(["example.com", "example.com", "test.ac.jp", "test.ac.jp", "b.test.ck", "b.test.ck"]);
	expect(["shop.example.co.in", "docs.github.com", "www.example.gov.in", "mail.example.co.uk", "navigator.web.de", "ann.github.io", "www.example.com.au"].map(main)).toEqual(["example.co.in", "github.com", "example.gov.in", "example.co.uk", "web.de", "ann.github.io", "example.com.au"]);
	expect(findDomains("https://shop.example.co.uk ann@mail.example.co.uk", { main: true })).toEqual([{ value: "example.co.uk", detail: "link and e-mail address", count: 2 }]);
});

test("numbers that look like phone numbers", () => {
	expect(findPhones("Aadhaar 2345 6789 0123, card 4111 1111 1111 1111 or 3782 822463 10005, order 20261230, at 28.6139391, 77.2090212")).toEqual([]);
	expect(values(findPhones("9876543210/9123456780 or 98765 43210 / 91234 56780"))).toEqual(["9876543210", "9123456780"]);
	expect(values(findPhones("1800-180-1551, 0120-4567890, 415.555.0137, 07700 900123, +44 7700 900123"))).toEqual(["1800-180-1551", "0120-4567890", "415.555.0137", "07700 900123", "+44 7700 900123"]);
});

test("a WhatsApp export", () => {
	const chat = "12/30/26, 10:15 - +91 98765 43210: Reached\n[30/12/26, 10:16:02 AM] +44 7700 900123: ok\n30/12/2026, 10:17 - Asha: call 98765 43211 at 10:30";
	expect(values(findPhones(chat))).toEqual(["+91 98765 43210", "+44 7700 900123", "98765 43211"]);
});

test("IP ranges and names", () => {
	expect(values(findIps("172.16.0.1-172.16.0.9, 999.1.1.1, ec2-203-0-113-9, ip-10.0.0.5, 1.2.3.4-beta, 192.168.001.001"))).toEqual(["172.16.0.1", "172.16.0.9"]);
});
