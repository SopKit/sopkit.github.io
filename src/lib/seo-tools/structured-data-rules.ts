/**
 * Checks JSON-LD against the properties Google asks for.
 *
 * Read on 30 December 2026, one page per type, under
 * https://developers.google.com/search/docs/appearance/structured-data/
 * (article, organization, local-business, product-snippet, merchant-listing, event,
 * recipe, video, software-app, breadcrumb, job-posting, review-snippet) and
 * https://developers.google.com/search/docs/appearance/site-names .
 * Retired result types: https://developers.google.com/search/updates .
 */

type Json = Record<string, unknown>;

interface TypeRule {
	/** What Google can show for it. */
	feature: string;
	/** Each entry is a property, or a list of which one is enough. */
	required: (string | string[])[];
	recommended: string[];
}

const RULES: Record<string, TypeRule> = {
	Article: { feature: "article", required: [], recommended: ["headline", "image", "datePublished", "dateModified", "author"] },
	Organization: { feature: "organization details", required: [], recommended: ["name", "url", "logo", "sameAs", "address", "contactPoint"] },
	LocalBusiness: { feature: "local business", required: ["name", "address"], recommended: ["url", "telephone", "openingHoursSpecification", "geo", "priceRange"] },
	Product: { feature: "product snippet", required: ["name", ["offers", "review", "aggregateRating"]], recommended: ["image", "description", "brand"] },
	Event: { feature: "event", required: ["name", "startDate", "location"], recommended: ["endDate", "description", "image", "eventStatus", "offers", "organizer"] },
	Recipe: { feature: "recipe", required: ["name", "image"], recommended: ["author", "recipeIngredient", "recipeInstructions", "prepTime", "cookTime", "recipeYield", "description", "aggregateRating", "video"] },
	VideoObject: { feature: "video", required: ["name", "thumbnailUrl", "uploadDate"], recommended: ["description", "duration", "contentUrl"] },
	WebSite: { feature: "site name", required: ["name", "url"], recommended: [] },
	SoftwareApplication: { feature: "software app", required: ["name", "offers", ["aggregateRating", "review"]], recommended: ["applicationCategory", "operatingSystem"] },
	BreadcrumbList: { feature: "breadcrumb", required: ["itemListElement"], recommended: [] },
	JobPosting: { feature: "job posting", required: ["title", "description", "datePosted", "hiringOrganization", ["jobLocation", "applicantLocationRequirements"]], recommended: ["validThrough", "employmentType", "baseSalary", "identifier"] },
	Review: { feature: "review snippet", required: ["author", "reviewRating"], recommended: ["datePublished"] },
	AggregateRating: { feature: "review snippet", required: ["ratingValue", ["ratingCount", "reviewCount"]], recommended: [] },
	Offer: { feature: "price", required: [["price", "priceSpecification"]], recommended: ["priceCurrency", "availability"] },
	AggregateOffer: { feature: "price", required: ["lowPrice", "priceCurrency"], recommended: [] },
};
/** Schema.org subtypes that Google reads with the rules of their parent. */
const SUBTYPE: Record<string, string> = {
	NewsArticle: "Article",
	BlogPosting: "Article",
	TechArticle: "Article",
	WebApplication: "SoftwareApplication",
	MobileApplication: "SoftwareApplication",
	Corporation: "Organization",
	OnlineStore: "Organization",
	OnlineBusiness: "Organization",
	NGO: "Organization",
	EducationalOrganization: "Organization",
	NewsMediaOrganization: "Organization",
	...Object.fromEntries("Restaurant Store Bakery CafeOrCoffeeShop Hotel LodgingBusiness Dentist MedicalClinic Physician AutoRepair BeautySalon HairSalon HealthClub Plumber Electrician LegalService RealEstateAgent TravelAgency ProfessionalService FoodEstablishment ClothingStore ElectronicsStore GroceryStore BookStore JewelryStore FurnitureStore Pharmacy AccountingService".split(" ").map((type) => [type, "LocalBusiness"])),
	...Object.fromEntries("MusicEvent SportsEvent BusinessEvent EducationEvent Festival TheaterEvent ComedyEvent ExhibitionEvent SocialEvent ScreeningEvent".split(" ").map((type) => [type, "Event"])),
};
const RETIRED: Record<string, string> = {
	FAQPage: "Google stopped showing FAQ rich results on 7 May 2026. The markup does no harm, but it does not add questions to a Google result.",
	HowTo: "Google no longer shows how-to rich results.",
	SpecialAnnouncement: "Google has retired the special announcement result.",
	SearchAction: "Google has removed the sitelinks search box, so SearchAction changes nothing in its results.",
};
const DATE_KEYS = new Set(["datePublished", "dateModified", "uploadDate", "startDate", "endDate", "datePosted", "validThrough", "priceValidUntil"]);
const URL_KEYS = new Set(["url", "sameAs", "image", "logo", "thumbnailUrl", "contentUrl", "embedUrl", "item"]);
const DURATION_KEYS = new Set(["duration", "prepTime", "cookTime", "totalTime"]);
const AVAILABILITY = ["BackOrder", "Discontinued", "InStock", "InStoreOnly", "LimitedAvailability", "MadeToOrder", "OnlineOnly", "OutOfStock", "PreOrder", "PreSale", "Reserved", "SoldOut"];

const has = (object: object, key: string) => Object.prototype.hasOwnProperty.call(object, key);
const isObject = (value: unknown): value is Json => Boolean(value) && typeof value === "object" && !Array.isArray(value);
const list = (value: unknown): unknown[] => (value === undefined || value === null ? [] : Array.isArray(value) ? value : [value]);
const filled = (value: unknown): boolean => {
	if (typeof value === "string") return value.trim() !== "";
	if (Array.isArray(value)) return value.some(filled);
	return isObject(value) ? Object.keys(value).some((key) => key !== "@type") : typeof value === "number" || typeof value === "boolean";
};
const typesOf = (entity: Json) =>
	list(entity["@type"])
		.filter((type): type is string => typeof type === "string" && type.trim() !== "")
		.map((type) => type.trim().replace(/^(?:https?:\/\/schema\.org\/|schema:)/, ""));
const ruleFor = (type: string): TypeRule | undefined => RULES[has(SUBTYPE, type) ? SUBTYPE[type] : type];
const oneOf = (need: string | string[]) => (typeof need === "string" ? need : `one of ${need.join(", ")}`);

export function isIsoDate(value: string): boolean {
	const match = value.match(/^(\d{4}-\d{2}-\d{2})(?:[T ](?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?$/);
	if (!match) return false;
	const date = new Date(`${match[1]}T00:00:00Z`);
	return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === match[1];
}
const isDuration = (value: string) => /^P(?=.)(?:\d+Y)?(?:\d+M)?(?:\d+W)?(?:\d+D)?(?:T(?=.)(?:\d+H)?(?:\d+M)?(?:\d+(?:\.\d+)?S)?)?$/.test(value);

export interface Finding {
	type: string;
	/** What Google can show for this type, when it has rules for it. */
	feature?: string;
	fix: string[];
	check: string[];
}

/** Every item with its own meaning on the page, checked. */
export function auditStructuredData(blocks: unknown[]): { findings: Finding[]; general: string[] } {
	const findings: Finding[] = [];
	const general: string[] = [];
	const byId = new Map<string, Json>();
	const index = (value: unknown): void => {
		if (Array.isArray(value)) value.forEach(index);
		else if (isObject(value)) {
			if (typeof value["@id"] === "string" && value["@type"]) byId.set(value["@id"], value);
			Object.values(value).forEach(index);
		}
	};
	index(blocks);
	/** A bare {"@id": …} stands for the item with that id elsewhere on the page. */
	const resolve = (value: unknown) => (isObject(value) && !value["@type"] && typeof value["@id"] === "string" ? (byId.get(value["@id"]) ?? value) : value);

	const inspect = (entity: Json, path: string, finding: Finding, nestedIn: string) => {
		const types = typesOf(entity);
		const at = path ? `${path}: ` : "";
		if (!types.length && !entity["@id"]) finding.fix.push(`${path || "This item"} has no @type.`);
		for (const type of types) {
			if (has(RETIRED, type)) finding.check.push(RETIRED[type]);
			const rule = ruleFor(type);
			if (!rule) {
				const known = [...Object.keys(RULES), ...Object.keys(SUBTYPE)].find((name) => name.toLowerCase() === type.toLowerCase());
				if (known) finding.fix.push(`${at}type names are case-sensitive. Write ${known}, not ${type}.`);
				continue;
			}
			if (!path) finding.feature ??= rule.feature;
			for (const need of rule.required) if (!list(need).some((key) => filled(entity[key as string]))) finding.fix.push(`${at}add ${oneOf(need)}.`);
			if (!nestedIn) {
				if (["Review", "AggregateRating"].includes(type) && !filled(entity.itemReviewed)) finding.fix.push("add itemReviewed, because this rating is not inside the thing it rates.");
				const missing = rule.recommended.filter((key) => !filled(entity[key]) && !(key === "contentUrl" && filled(entity.embedUrl)));
				if (missing.length) finding.check.push(`Not required, but useful: ${missing.join(", ")}.`);
			} else if (type === "Offer" && nestedIn === "Product") {
				const missing = rule.recommended.filter((key) => !filled(entity[key]));
				if (missing.length) finding.check.push(`${at}not required, but useful: ${missing.join(", ")}.`);
			}
			if (type === "Offer" && isObject(entity.priceSpecification) && !filled(entity.price) && !list(entity.priceSpecification).some((spec) => isObject(spec) && filled(spec.price))) finding.fix.push(`${at}priceSpecification has no price.`);
			if (has(SUBTYPE, type) ? SUBTYPE[type] === "Event" : type === "Event") {
				const places = list(entity.location).map(resolve).filter(isObject);
				if (filled(entity.location) && !places.some((place) => typesOf(place).includes("VirtualLocation") || filled(place.address))) finding.fix.push(`${at}location needs an address.`);
			}
			if (type === "Review") {
				const rating = resolve(entity.reviewRating);
				if (filled(entity.reviewRating) && !(isObject(rating) && filled(rating.ratingValue))) finding.fix.push(`${at}reviewRating needs a ratingValue.`);
			}
			if (type === "BreadcrumbList") {
				const steps = list(entity.itemListElement);
				if (steps.length === 1) finding.check.push("Google asks for at least two steps in a breadcrumb.");
				steps.forEach((step, number) => {
					if (!isObject(step)) return;
					const inner = isObject(step.item) ? step.item : {};
					if (!filled(step.name) && !filled(inner.name)) finding.fix.push(`step ${number + 1} needs a name.`);
					if (!filled(step.position)) finding.fix.push(`step ${number + 1} needs a position.`);
					else if (Number(step.position) !== number + 1) finding.check.push(`Step ${number + 1} has position ${String(step.position)}.`);
					if (!filled(step.item) && number < steps.length - 1) finding.fix.push(`step ${number + 1} needs item, the address of that page. Only the last step may leave it out.`);
				});
			}
			if (type === "Article" || SUBTYPE[type] === "Article") {
				for (const author of list(entity.author).map(resolve)) {
					if (typeof author === "string") finding.check.push("Write author as an object with @type, name and url, so Google can tell a person from an organization.");
					else if (isObject(author) && !filled(author.name)) finding.fix.push("author needs a name.");
					else if (isObject(author) && !filled(author.url) && !filled(author.sameAs)) finding.check.push("Add author.url, a page about the author.");
				}
			}
		}
		for (const [key, raw] of Object.entries(entity)) {
			if (key.startsWith("@")) continue;
			const where = path ? `${path}.${key}` : key;
			for (const value of list(raw)) {
				if (typeof value === "string") {
					if (DATE_KEYS.has(key) && !isIsoDate(value)) finding.fix.push(`${where}: "${value.slice(0, 60)}" is not an ISO 8601 date. Write 2026-03-15, or 2026-03-15T19:30:00+05:30.`);
					else if (DATE_KEYS.has(key) && key !== "priceValidUntil" && /T/.test(value) && !/(?:Z|[+-]\d{2}:?\d{2})$/.test(value)) finding.check.push(`${where} has a time without a zone. Add one, such as +05:30.`);
					if (URL_KEYS.has(key) && !/^https?:\/\/[^/\s]/i.test(value)) (key === "item" ? finding.check : finding.fix).push(`${where}: "${value.slice(0, 80)}" is not a full address. Start it with https://.`);
					if (DURATION_KEYS.has(key) && !isDuration(value)) finding.fix.push(`${where}: "${value.slice(0, 40)}" is not an ISO 8601 duration. Forty minutes is PT40M.`);
					if ((key === "price" || key === "lowPrice" || key === "highPrice") && !/^\d+(?:\.\d+)?$/.test(value.trim())) finding.fix.push(`${where}: "${value.slice(0, 40)}" is not a plain number. Write digits only, such as 499.00, without a currency sign or a comma.`);
					if (key === "priceCurrency" && !/^[A-Z]{3}$/.test(value)) finding.fix.push(`${where}: "${value.slice(0, 20)}" is not a three-letter currency code such as INR or USD.`);
					if (key === "availability" && !AVAILABILITY.includes(value.replace(/^https?:\/\/schema\.org\//, ""))) finding.fix.push(`${where}: "${value.slice(0, 60)}" is not a schema.org value. In stock is https://schema.org/InStock.`);
				} else if (isObject(value)) {
					if (value["@type"] && ruleFor(typesOf(value)[0] ?? "") === RULES.Organization && key !== "mainEntity") continue;
					inspect(value, where, finding, types.map((type) => SUBTYPE[type] ?? type)[0] ?? "item");
				}
			}
		}
	};

	blocks.forEach((block, number) => {
		const name = blocks.length > 1 ? `Block ${number + 1}` : "The JSON-LD";
		if (!block || typeof block !== "object") throw new Error(`${name} must be a JSON object or a list of objects.`);
		const roots = Array.isArray(block) ? block : [block];
		if (!roots.length) throw new Error(`${name} is an empty list.`);
		for (const root of roots) {
			if (!isObject(root)) throw new Error(`${name} must hold objects only.`);
			const contexts = list(root["@context"]);
			if (!contexts.length) general.push(`${name} has no "@context": "https://schema.org". Without it the types mean nothing to a search engine.`);
			else if (!contexts.some((context) => isObject(context) || /^https?:\/\/(?:www\.)?schema\.org\/?$/i.test(String(context)))) general.push(`${name} has @context ${JSON.stringify(root["@context"]).slice(0, 80)}. Google reads https://schema.org.`);
			const graph = has(root, "@graph") ? list(root["@graph"]) : [root];
			if (!graph.length || !graph.every(isObject)) throw new Error(`${name}: @graph must hold one or more objects.`);
			for (const entity of graph as Json[]) {
				const finding: Finding = { type: typesOf(entity).join(" + ") || "Item without a type", fix: [], check: [] };
				inspect(entity, "", finding, "");
				findings.push({ ...finding, fix: [...new Set(finding.fix)], check: [...new Set(finding.check)] });
			}
		}
	});
	return { findings, general: [...new Set(general)] };
}

/** Property names keep their spelling, because capitals count in them. */
export const asSentence = (line: string) => (/^(?:add|type|step) /.test(line) ? line.charAt(0).toUpperCase() + line.slice(1) : line);

export function structuredDataReport(blocks: unknown[]): string {
	const { findings, general } = auditStructuredData(blocks);
	const errors = general.length + findings.reduce((sum, finding) => sum + finding.fix.length, 0);
	const sections = findings.map(({ type, feature, fix, check }, index) => {
		const title = findings.length > 1 ? `${index + 1}. ${type}` : type;
		const verdict = fix.length
			? `${fix.length} ${fix.length === 1 ? "problem" : "problems"} to fix.`
			: feature
				? `Has what Google requires for its ${feature} feature.`
				: has(RETIRED, type)
					? "Valid JSON-LD, but the result it was for is gone."
					: "Google lists no required properties for this type in the rules used here.";
		return [title, verdict, ...(fix.length ? ["To fix", ...fix.map((line) => `- ${asSentence(line)}`)] : []), ...(check.length ? ["Worth checking", ...check.map((line) => `- ${asSentence(line)}`)] : [])].join("\n");
	});
	return [
		errors ? `The JSON is valid. ${errors} ${errors === 1 ? "problem" : "problems"} to fix.` : "The JSON is valid and nothing required is missing.",
		...(general.length ? [general.map((line) => `- ${line}`).join("\n")] : []),
		...sections,
		"This checks the markup only. Google also requires the same facts to be visible on the page, and it decides for itself whether to show a rich result.",
	].join("\n\n");
}
