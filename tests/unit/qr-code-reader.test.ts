import { describe, expect, test } from "bun:test";
import jsQR from "jsqr";
import QRCode from "qrcode";
import { describeQr, parseHistory, scanPasses, stretchContrast } from "../../src/lib/utilities/qr-read";

/** Paint a QR code into an RGBA buffer with chosen grey levels, 6 px a module and a 4-module margin. */
function paint(text: string, dark: number, light: number) {
	const { modules } = QRCode.create(text, { errorCorrectionLevel: "M" });
	const scale = 6;
	const size = (modules.size + 8) * scale;
	const rgba = new Uint8ClampedArray(size * size * 4).fill(255);
	for (let y = 0; y < size; y++) {
		for (let x = 0; x < size; x++) {
			const row = Math.floor(y / scale) - 4;
			const col = Math.floor(x / scale) - 4;
			const on = row >= 0 && col >= 0 && row < modules.size && col < modules.size && modules.get(row, col);
			const at = (y * size + x) * 4;
			rgba[at] = rgba[at + 1] = rgba[at + 2] = on ? dark : light;
		}
	}
	return { rgba, size };
}

describe("contrast repair", () => {
	test("a pale code the decoder misses is read after stretching", () => {
		const { rgba, size } = paint("https://example.com/low-contrast", 180, 210);
		expect(jsQR(rgba, size, size)).toBeNull();
		expect(stretchContrast(rgba)).toBe(true);
		expect(jsQR(rgba, size, size)?.data).toBe("https://example.com/low-contrast");
	});

	test("a flat picture reports that there is nothing to stretch", () => {
		expect(stretchContrast(new Uint8ClampedArray(400).fill(200))).toBe(false);
	});
});

describe("scan passes", () => {
	test("a 12 MP photo is tried at reduced sizes, then again with contrast stretched", () => {
		const passes = scanPasses(3000, 4000);
		expect(passes[0]).toEqual({ maxSide: 1000, stretch: false });
		expect(passes.every((pass) => pass.maxSide < 4000)).toBe(true);
		expect(passes.filter((pass) => pass.stretch)).toHaveLength(passes.length / 2);
	});
	test("a tiny screenshot crop is also enlarged", () => {
		expect(scanPasses(90, 90).map((pass) => pass.maxSide)).toContain(270);
	});
});

describe("reading the content", () => {
	test("Wi-Fi with escaped characters", () => {
		const wifi = describeQr("WIFI:T:WPA;S:Cafe Guest;P:pa\\;ss\\:word;;");
		expect(wifi.kind).toBe("Wi-Fi network");
		expect(wifi.fields[0]).toEqual({ label: "Network name", value: "Cafe Guest" });
		expect(wifi.fields[1].value).toBe("pa;ss:word");
	});
	test("vCard", () => {
		const card = describeQr("BEGIN:VCARD\r\nVERSION:3.0\r\nN:Lovelace;Ada\r\nTEL;TYPE=CELL:+15550100\r\nEMAIL:ada@example.com\r\nEND:VCARD");
		expect(card.fields).toEqual([
			{ label: "Name", value: "Ada Lovelace" },
			{ label: "Phone", value: "+15550100" },
			{ label: "Email", value: "ada@example.com" },
		]);
	});
	test("UPI payment warns about direction and name", () => {
		const upi = describeQr("upi://pay?pa=shop@bank&pn=Corner%20Shop&am=250.00&cu=INR");
		expect(upi.fields).toEqual([
			{ label: "Pays to", value: "shop@bank" },
			{ label: "Name in the code", value: "Corner Shop" },
			{ label: "Amount", value: "INR 250.00" },
		]);
		expect(upi.caution).toContain("sends money");
	});
	test("links: disguised host, http and plain https", () => {
		expect(describeQr("https://mybank.com@evil.example/login").caution).toContain("evil.example");
		expect(describeQr("http://example.com").caution).toContain("not encrypted");
		expect(describeQr("https://example.com/menu").caution).toBeUndefined();
	});
	test("script text is never called a link", () => {
		expect(describeQr("javascript:alert(1)").kind).toBe("Plain text");
	});
	test("SMS, telephone, map and email", () => {
		expect(describeQr("SMSTO:+15550100:Hello: there").fields[1].value).toBe("Hello: there");
		expect(describeQr("tel:+15550100").fields[0].value).toBe("+15550100");
		expect(describeQr("geo:28.6129,77.2295?q=India+Gate").fields[1].value).toBe("77.2295");
		expect(describeQr("mailto:hi@example.com?subject=Table%20for%20two").fields[1].value).toBe("Table for two");
	});
});

test("damaged saved history does not break the page", () => {
	expect(parseHistory("{not json")).toEqual([]);
	expect(parseHistory('{"a":1}')).toEqual([]);
	expect(parseHistory('["one",2,"two"]')).toEqual(["one", "two"]);
	expect(parseHistory(null)).toEqual([]);
});
