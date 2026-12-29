import { describe, expect, it } from "bun:test";
import { convertName, removeAccents } from "@/lib/text/case";

describe("kebab-case page options", () => {
	it("converts the usual sources", () => {
		expect(convertName("backgroundColor", "kebab")).toBe("background-color");
		expect(convertName("Primary Button (large)", "kebab")).toBe("primary-button-large");
		expect(convertName("don't stop", "kebab")).toBe("dont-stop");
		expect(convertName("user__first___name", "kebab")).toBe("user-first-name");
		expect(convertName("  --main-color  ", "kebab")).toBe("main-color");
	});

	it("splits numbers only when asked", () => {
		expect(convertName("version2Update", "kebab")).toBe("version2-update");
		expect(convertName("version2Update", "kebab", { splitDigits: true })).toBe("version-2-update");
	});

	it("removes accents from Latin letters and leaves other scripts whole", () => {
		expect(convertName("Café Menü 2026", "kebab", { stripAccents: true })).toBe("cafe-menu-2026");
		expect(removeAccents("Straße Łódź Ærø")).toBe("Strasse Lodz AEro");
		expect(removeAccents("हिन्दी")).toBe("हिन्दी");
	});
});
