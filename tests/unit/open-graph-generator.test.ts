import { describe, expect, test } from "bun:test";
import { buildOpenGraph, openGraphAdvice, type OpenGraphInput } from "@/lib/seo-tools/head-tags";

// The example on https://ogp.me, "The Rock" on IMDB.
const rock: OpenGraphInput = { title: "The Rock", type: "video.movie", url: "https://www.imdb.com/title/tt0117500/", image: "https://ia.media-imdb.com/images/rock.jpg", imageAlt: "", imageWidth: "", imageHeight: "", description: "", siteName: "", locale: "" };

describe("open-graph-generator", () => {
	test("writes the four required properties of the ogp.me example", () => {
		const lines = buildOpenGraph(rock).split("\n");
		expect(new Set(lines)).toEqual(
			new Set([
				'<meta property="og:title" content="The Rock">',
				'<meta property="og:type" content="video.movie">',
				'<meta property="og:url" content="https://www.imdb.com/title/tt0117500/">',
				'<meta property="og:image" content="https://ia.media-imdb.com/images/rock.jpg">',
			]),
		);
		expect(openGraphAdvice(rock).fix).toEqual([]);
	});
	test("image properties come after og:image, as the protocol asks", () => {
		const html = buildOpenGraph({ ...rock, imageWidth: "1200", imageHeight: "630", imageAlt: "Poster" });
		expect(html.indexOf('"og:image"')).toBeLessThan(html.indexOf("og:image:width"));
		expect(html.indexOf('"og:image"')).toBeLessThan(html.indexOf("og:image:alt"));
	});
	test("names what is missing and rejects relative images", () => {
		expect(openGraphAdvice({ ...rock, image: "" }).fix.join()).toContain("og:image");
		expect(openGraphAdvice({ ...rock, image: "/rock.jpg" }).fix).toHaveLength(1);
	});
	test("Facebook's published sizes: 200 x 200 minimum, 600 x 315 for a large picture", () => {
		const size = (imageWidth: string, imageHeight: string) => openGraphAdvice({ ...rock, imageAlt: "x", imageWidth, imageHeight });
		expect(size("199", "199").fix).toHaveLength(1);
		expect(size("400", "210").check.join()).toContain("small picture");
		expect(size("1200", "630")).toEqual({ fix: [], check: [] });
		expect(size("1200", "1200").check.join()).toContain("1.91:1");
	});
	test("locale uses an underscore", () => {
		expect(openGraphAdvice({ ...rock, locale: "en-IN" }).fix).toHaveLength(1);
		expect(openGraphAdvice({ ...rock, locale: "en_GB" }).fix).toHaveLength(0);
	});
});
