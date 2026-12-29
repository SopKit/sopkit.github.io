import { describe, expect, test } from "bun:test";
import jsQR from "jsqr";
import QRCode from "qrcode";
import { contactPayload, contrast, hexRgb, qrWarnings, wifiNotes, wifiPayload } from "@/lib/utilities/qr-make";

/** Draw with one library, read with another. */
function roundTrip(text: string, level: "L" | "M" | "Q" | "H" = "M"): string | undefined {
	const { modules } = QRCode.create(text, { errorCorrectionLevel: level });
	const unit = 4;
	const side = (modules.size + 8) * unit;
	const data = new Uint8ClampedArray(side * side * 4).fill(255);
	for (let y = 0; y < side; y++) {
		for (let x = 0; x < side; x++) {
			const [col, row] = [Math.floor(x / unit) - 4, Math.floor(y / unit) - 4];
			if (col < 0 || row < 0 || col >= modules.size || row >= modules.size || !modules.get(row, col)) continue;
			data.fill(0, (y * side + x) * 4, (y * side + x) * 4 + 3);
		}
	}
	return jsQR(data, side, side)?.data;
}

const wifi = { ssid: "Office", security: "WPA / WPA2 / WPA3", password: "abcdefgh", hidden: false };

describe("wifi-qr", () => {
	test("escapes backslash ; , : and quotes, as the ZXing format asks", () => {
		// Name and password from the ZXing wiki: "foo;bar\baz" with quotes.
		expect(wifiPayload({ ...wifi, ssid: '"foo;bar\\baz"' })).toBe('WIFI:T:WPA;S:\\"foo\\;bar\\\\baz\\";P:abcdefgh;;');
		expect(wifiPayload({ ...wifi, password: "a:b,c;d\\e" })).toContain("P:a\\:b\\,c\\;d\\\\e;");
	});
	test("security types and hidden networks", () => {
		expect(wifiPayload({ ...wifi, hidden: true })).toBe("WIFI:T:WPA;S:Office;P:abcdefgh;H:true;;");
		expect(wifiPayload({ ...wifi, security: "WPA3 only" })).toBe("WIFI:T:WPA;R:1;S:Office;P:abcdefgh;;");
		expect(wifiPayload({ ...wifi, security: "Open, no password", password: "ignored" })).toBe("WIFI:T:nopass;S:Office;;");
		expect(wifiPayload({ ...wifi, security: "WEP (old)", password: "abcde" })).toBe("WIFI:T:WEP;S:Office;P:abcde;;");
	});
	test("refuses names and passwords no router accepts", () => {
		expect(() => wifiPayload({ ...wifi, password: "short" })).toThrow("8 to 63 characters. This one has 5");
		expect(() => wifiPayload({ ...wifi, password: "x".repeat(64) })).toThrow("8 to 63");
		expect(wifiPayload({ ...wifi, password: "ab".repeat(32) })).toContain("abab");
		expect(() => wifiPayload({ ...wifi, security: "WEP (old)", password: "abcdef" })).toThrow("5 or 13");
		expect(() => wifiPayload({ ...wifi, ssid: " " })).toThrow("network name");
		expect(() => wifiPayload({ ...wifi, ssid: "घर".repeat(6) })).toThrow("32 bytes");
		expect(wifiNotes({ ...wifi, ssid: "Office " })).toHaveLength(1);
	});
});

describe("vcard-qr", () => {
	const person = { first: "Zoë, Jr;", last: "O\\Neil", organization: "A;B, Co", phone: "+1 555 0100", email: "zoe@example.com", web: "example.com/a,b;c" };
	test("vCard 3.0 with CRLF, escaped text and an unescaped address", () => {
		const card = contactPayload(person);
		expect(card.replaceAll("\r\n", "")).not.toContain("\n");
		expect(card.split("\r\n")).toEqual([
			"BEGIN:VCARD",
			"VERSION:3.0",
			"N:O\\\\Neil;Zoë\\, Jr\\;;;;",
			"FN:Zoë\\, Jr\\; O\\\\Neil",
			"ORG:A\\;B\\, Co",
			"TEL;TYPE=CELL,VOICE:+1 555 0100",
			"EMAIL;TYPE=INTERNET:zoe@example.com",
			"URL:https://example.com/a,b;c",
			"END:VCARD",
		]);
	});
	test("title and address appear only when given; empty names and broken emails are refused", () => {
		expect(contactPayload({ ...person, title: "Chef", address: "12 High St, Leeds" })).toContain("ADR;TYPE=WORK:;;12 High St\\, Leeds;;;;");
		expect(() => contactPayload({ ...person, first: "", last: " " })).toThrow("name");
		expect(() => contactPayload({ ...person, email: "zoe@example" })).toThrow("incomplete");
	});
});

describe("qr codes read back with jsQR", () => {
	for (const level of ["L", "M", "Q", "H"] as const) {
		test(`level ${level}`, () => {
			for (const text of ["https://example.com/menu?table=7", wifiPayload({ ...wifi, ssid: 'Caf;é "1"', password: "p;a,s:s\\w" }), "मेन्यू 🍲", "0123456789"]) {
				expect(roundTrip(text, level)).toBe(text);
			}
		});
	}
});

describe("warnings", () => {
	const look = { dark: "#000000", light: "#ffffff", margin: 4, size: 512, modules: 25 };
	test("contrast uses the WCAG formula", () => {
		expect(contrast(hexRgb("#000")!, hexRgb("#fff")!)).toBeCloseTo(21, 5);
		// #767676 on white is the well-known 4.54 to 1 pair.
		expect(contrast(hexRgb("#767676")!, hexRgb("#ffffff")!)).toBeCloseTo(4.54, 2);
	});
	test("quiet for a plain code, loud for pale, inverted, tight and tiny ones", () => {
		expect(qrWarnings(look)).toEqual([]);
		expect(qrWarnings({ ...look, dark: "#ffff00" })[0]).toContain("too close");
		expect(qrWarnings({ ...look, dark: "#ffffff", light: "#000000" })[0]).toContain("lighter than the background");
		expect(qrWarnings({ ...look, margin: 1 })[0]).toContain("asks for 4");
		expect(qrWarnings({ ...look, size: 128, modules: 57 })[0]).toContain("pixels wide");
		expect(hexRgb("#ab")).toBeNull();
	});
});
