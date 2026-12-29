/** Forms that become schema.org JSON-LD. The checks are in structured-data-rules.ts. */

type Json = Record<string, unknown>;
export type FormValues = Record<string, string>;

export interface FormField {
	key: string;
	label: string;
	kind?: "area" | "select";
	options?: string[];
	hint?: string;
	example?: string;
	wide?: boolean;
}
export interface JsonLdForm {
	type: string;
	label: string;
	fields: FormField[];
	build: (values: FormValues) => Json;
}

const lines = (value: string) => value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
/** One value stays a value; several become a list. */
const many = (value: string) => {
	const all = lines(value);
	return all.length > 1 ? all : all[0];
};
const plainNumber = (value: string) => (/^\d+(?:\.\d+)?$/.test(value.trim()) ? Number(value) : value.trim());

/** Drops empty values, and nested objects that hold nothing but their type. */
function clean(value: Json): Json {
	const result: Json = {};
	for (const [key, raw] of Object.entries(value)) {
		const entry = raw && typeof raw === "object" && !Array.isArray(raw) ? clean(raw as Json) : typeof raw === "string" ? raw.trim() : raw;
		if (entry === "" || entry === undefined || (Array.isArray(entry) && !entry.length)) continue;
		if (entry && typeof entry === "object" && !Array.isArray(entry) && !Object.keys(entry).some((name) => name !== "@type")) continue;
		result[key] = entry;
	}
	return result;
}

const minutes = (value: string) => (/^\d+$/.test(value.trim()) && Number(value) > 0 ? `PT${Number(value)}M` : value.trim());
/** "1:42" or "1:02:03" to an ISO 8601 duration. */
function clock(value: string): string {
	const match = value.trim().match(/^(?:(\d+):)?(\d{1,2}):(\d{2})$/);
	if (!match) return value.trim();
	const parts = [[match[1], "H"], [match[2], "M"], [match[3], "S"]].filter(([amount]) => Number(amount)).map(([amount, unit]) => `${Number(amount)}${unit}`);
	return parts.length ? `PT${parts.join("")}` : "";
}

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
/** "Mon-Sat 09:00-18:00" to an OpeningHoursSpecification. */
export function openingHours(value: string): Json[] {
	return lines(value).map((line) => {
		const match = line.match(/^([a-z]+)(?:\s*(?:-|–|to)\s*([a-z]+))?\s+(\d{1,2}:\d{2})\s*(?:-|–|to)\s*(\d{1,2}:\d{2})$/i);
		const day = (name: string) => DAYS.findIndex((full) => name.length >= 3 && full.toLowerCase().startsWith(name.toLowerCase()));
		const from = match ? day(match[1]) : -1;
		const to = match?.[2] ? day(match[2]) : from;
		if (!match || from < 0 || to < 0) throw new Error(`Write opening hours like "Mon-Sat 09:00-18:00". This line does not fit: ${line}`);
		const days = Array.from({ length: ((to - from + 7) % 7) + 1 }, (_, index) => DAYS[(from + index) % 7]);
		return { "@type": "OpeningHoursSpecification", dayOfWeek: days.length > 1 ? days : days[0], opens: match[3].padStart(5, "0"), closes: match[4].padStart(5, "0") };
	});
}

const ADDRESS: FormField[] = [
	{ key: "street", label: "Street address" },
	{ key: "city", label: "City" },
	{ key: "region", label: "State or region" },
	{ key: "postcode", label: "Postal code" },
	{ key: "country", label: "Country code", hint: "Two letters, such as IN" },
];
const address = (v: FormValues) => ({ "@type": "PostalAddress", streetAddress: v.street, addressLocality: v.city, addressRegion: v.region, postalCode: v.postcode, addressCountry: v.country });
const IMAGES: FormField = { key: "image", label: "Image addresses, one per line", kind: "area" };
const DESCRIPTION: FormField = { key: "description", label: "Description", kind: "area" };
const PRICE: FormField[] = [
	{ key: "price", label: "Price", hint: "Digits only, such as 499.00" },
	{ key: "currency", label: "Currency code", hint: "Three letters, such as INR" },
];
const RATING: FormField[] = [
	{ key: "rating", label: "Average rating", hint: "Only from real reviews shown on the page" },
	{ key: "ratingCount", label: "Number of ratings" },
];
const rating = (v: FormValues) => ({ "@type": "AggregateRating", ratingValue: plainNumber(v.rating), ratingCount: plainNumber(v.ratingCount) });
const STOCK = ["Not stated", "InStock", "OutOfStock", "PreOrder", "BackOrder", "LimitedAvailability", "Discontinued"];
const offer = (v: FormValues, extra: Json = {}) => (v.price.trim() ? { "@type": "Offer", price: plainNumber(v.price), priceCurrency: v.currency, ...extra } : undefined);

export const JSON_LD_FORMS: JsonLdForm[] = [
	{
		type: "Article",
		label: "Article or blog post",
		fields: [
			{ key: "kind", label: "Kind of article", kind: "select", options: ["Article", "BlogPosting", "NewsArticle"] },
			{ key: "headline", label: "Headline", example: "How to keep a sourdough starter alive", wide: true },
			{ ...IMAGES, example: "https://example.com/photos/starter.jpg" },
			{ key: "author", label: "Author name", example: "Asha Rao" },
			{ key: "authorUrl", label: "Page about the author", example: "https://example.com/authors/asha-rao/" },
			{ key: "published", label: "Published", hint: "2026-03-15, or with a time and zone", example: "2026-03-15" },
			{ key: "modified", label: "Last changed", example: "2026-04-02" },
		],
		build: (v) => ({ "@type": v.kind, headline: v.headline, image: many(v.image), datePublished: v.published, dateModified: v.modified, author: { "@type": "Person", name: v.author, url: v.authorUrl } }),
	},
	{
		type: "Product",
		label: "Product",
		fields: [
			{ key: "name", label: "Product name", example: "Stoneware mug, 350 ml", wide: true },
			{ ...IMAGES, example: "https://example.com/photos/mug.jpg" },
			{ ...DESCRIPTION, example: "Hand-thrown mug with a matte white glaze." },
			{ key: "brand", label: "Brand", example: "Example Pottery" },
			{ key: "sku", label: "SKU", example: "MUG-350-W" },
			...PRICE.map((field) => ({ ...field, example: field.key === "price" ? "499.00" : "INR" })),
			{ key: "stock", label: "Availability", kind: "select", options: STOCK, example: "InStock" },
			{ key: "url", label: "Address of the product page", example: "https://example.com/mug/" },
			...RATING,
		],
		build: (v) => ({ "@type": "Product", name: v.name, image: many(v.image), description: v.description, sku: v.sku, brand: { "@type": "Brand", name: v.brand }, offers: offer(v, { availability: v.stock && v.stock !== STOCK[0] ? `https://schema.org/${v.stock}` : "", url: v.url }), aggregateRating: rating(v) }),
	},
	{
		type: "LocalBusiness",
		label: "Local business",
		fields: [
			{ key: "kind", label: "Kind of business", kind: "select", options: ["LocalBusiness", "Restaurant", "Store", "Bakery", "CafeOrCoffeeShop", "Hotel", "Dentist", "MedicalClinic", "BeautySalon", "HairSalon", "AutoRepair", "Plumber", "Electrician", "LegalService", "RealEstateAgent"], example: "Bakery" },
			{ key: "name", label: "Business name", example: "Example Bakery" },
			...ADDRESS.map((field) => ({ ...field, example: { street: "12 Fergusson College Road", city: "Pune", region: "Maharashtra", postcode: "411004", country: "IN" }[field.key] })),
			{ key: "phone", label: "Telephone", hint: "With country code", example: "+91 20 5550 0142" },
			{ key: "url", label: "Website address", example: "https://example.com/" },
			{ key: "range", label: "Price range", hint: "Such as ₹₹ or ₹100-500", example: "₹₹" },
			{ key: "hours", label: "Opening hours, one line for each set of days", kind: "area", example: "Mon-Sat 07:30-20:00\nSun 08:00-14:00" },
			{ ...IMAGES },
		],
		build: (v) => ({ "@type": v.kind, name: v.name, address: address(v), telephone: v.phone, url: v.url, priceRange: v.range, openingHoursSpecification: openingHours(v.hours), image: many(v.image) }),
	},
	{
		type: "Organization",
		label: "Organization",
		fields: [
			{ key: "name", label: "Name", example: "Example Pottery" },
			{ key: "url", label: "Website address", example: "https://example.com/" },
			{ key: "logo", label: "Logo address", example: "https://example.com/logo.png" },
			{ key: "phone", label: "Telephone" },
			{ key: "email", label: "Email" },
			{ key: "sameAs", label: "Profiles on other sites, one per line", kind: "area", example: "https://www.instagram.com/example\nhttps://www.linkedin.com/company/example" },
			{ ...DESCRIPTION },
			...ADDRESS,
		],
		build: (v) => ({ "@type": "Organization", name: v.name, url: v.url, logo: v.logo, description: v.description, telephone: v.phone, email: v.email, sameAs: many(v.sameAs), address: address(v) }),
	},
	{
		type: "BreadcrumbList",
		label: "Breadcrumb",
		fields: [{ key: "steps", label: "Steps from the top page down, one per line: name | address", kind: "area", example: "Recipes | https://example.com/recipes/\nBread | https://example.com/recipes/bread/\nSourdough for beginners", hint: "The last step may leave out its address.", wide: true }],
		build: (v) => ({
			"@type": "BreadcrumbList",
			itemListElement: lines(v.steps).map((line, index) => {
				const cut = line.lastIndexOf("|");
				return clean({ "@type": "ListItem", position: index + 1, name: cut < 0 ? line : line.slice(0, cut), item: cut < 0 ? "" : line.slice(cut + 1) });
			}),
		}),
	},
	{
		type: "Event",
		label: "Event",
		fields: [
			{ key: "name", label: "Event name", example: "Open-air pottery fair", wide: true },
			{ key: "start", label: "Starts", hint: "With a time zone, such as +05:30", example: "2027-02-06T10:00:00+05:30" },
			{ key: "end", label: "Ends", example: "2027-02-06T18:00:00+05:30" },
			{ key: "place", label: "Place", example: "Town Hall Lawn" },
			...ADDRESS.map((field) => ({ ...field, example: { street: "1 Station Road", city: "Jaipur", region: "Rajasthan", postcode: "302001", country: "IN" }[field.key] })),
			{ ...DESCRIPTION, example: "Forty potters, live wheel throwing and a children's table." },
			{ ...IMAGES },
			...PRICE,
			{ key: "url", label: "Ticket page address" },
		],
		build: (v) => ({ "@type": "Event", name: v.name, startDate: v.start, endDate: v.end, location: { "@type": "Place", name: v.place, address: address(v) }, description: v.description, image: many(v.image), offers: offer(v, { url: v.url }) }),
	},
	{
		type: "Recipe",
		label: "Recipe",
		fields: [
			{ key: "name", label: "Name of the dish", example: "Masoor dal", wide: true },
			{ ...IMAGES, example: "https://example.com/photos/masoor-dal.jpg" },
			{ key: "author", label: "Author name", example: "Asha Rao" },
			{ key: "yield", label: "Servings", example: "4 servings" },
			{ key: "prep", label: "Preparation, minutes", example: "10" },
			{ key: "cook", label: "Cooking, minutes", example: "25" },
			{ key: "ingredients", label: "Ingredients, one per line", kind: "area", example: "200 g red lentils\n1 onion, chopped\n2 tablespoons ghee" },
			{ key: "steps", label: "Steps, one per line", kind: "area", example: "Rinse the lentils and simmer them for 20 minutes.\nFry the onion in ghee until brown.\nStir the onion into the lentils and salt to taste." },
			{ ...DESCRIPTION },
		],
		build: (v) => {
			const whole = [v.prep, v.cook].map((value) => value.trim());
			return { "@type": "Recipe", name: v.name, image: many(v.image), author: { "@type": "Person", name: v.author }, description: v.description, recipeYield: v.yield, prepTime: minutes(v.prep), cookTime: minutes(v.cook), totalTime: whole.every((value) => /^\d+$/.test(value)) ? minutes(String(Number(whole[0]) + Number(whole[1]))) : "", recipeIngredient: lines(v.ingredients), recipeInstructions: lines(v.steps).map((step) => ({ "@type": "HowToStep", text: step })) };
		},
	},
	{
		type: "VideoObject",
		label: "Video",
		fields: [
			{ key: "name", label: "Video title", example: "Centring clay in two minutes", wide: true },
			{ ...IMAGES, key: "thumb", label: "Thumbnail addresses, one per line", example: "https://example.com/video/centring.jpg" },
			{ key: "uploaded", label: "Uploaded", hint: "With a time zone if you give a time", example: "2026-05-20" },
			{ key: "length", label: "Length", hint: "Minutes and seconds, such as 2:05", example: "2:05" },
			{ key: "content", label: "Address of the video file", example: "https://example.com/video/centring.mp4" },
			{ key: "embed", label: "Address of the embedded player" },
			{ ...DESCRIPTION, example: "A slow look at the hand positions that centre a kilogram of clay." },
		],
		build: (v) => ({ "@type": "VideoObject", name: v.name, description: v.description, thumbnailUrl: many(v.thumb), uploadDate: v.uploaded, duration: clock(v.length), contentUrl: v.content, embedUrl: v.embed }),
	},
	{
		type: "SoftwareApplication",
		label: "Software or web app",
		fields: [
			{ key: "kind", label: "Kind of app", kind: "select", options: ["SoftwareApplication", "WebApplication", "MobileApplication"] },
			{ key: "name", label: "App name", example: "Example Notes" },
			{ key: "category", label: "Category", hint: "A schema.org name, such as BusinessApplication", example: "BusinessApplication" },
			{ key: "system", label: "Operating system", example: "Windows, macOS" },
			{ key: "price", label: "Price", hint: "Write 0 for a free app", example: "0" },
			{ key: "currency", label: "Currency code", example: "INR" },
			...RATING,
		],
		build: (v) => ({ "@type": v.kind, name: v.name, applicationCategory: v.category, operatingSystem: v.system, offers: offer(v), aggregateRating: rating(v) }),
	},
	{
		type: "JobPosting",
		label: "Job posting",
		fields: [
			{ key: "title", label: "Job title", hint: "The title alone, without pay or place", example: "Pastry chef" },
			{ key: "company", label: "Employer", example: "Example Bakery" },
			{ key: "posted", label: "Posted", example: "2026-12-01" },
			{ key: "until", label: "Open until", example: "2027-01-31" },
			{ key: "employment", label: "Employment type", kind: "select", options: ["FULL_TIME", "PART_TIME", "CONTRACTOR", "TEMPORARY", "INTERN", "VOLUNTEER", "PER_DIEM", "OTHER"] },
			...ADDRESS.map((field) => ({ ...field, example: { street: "12 Fergusson College Road", city: "Pune", region: "Maharashtra", postcode: "411004", country: "IN" }[field.key] })),
			{ ...DESCRIPTION, label: "Full job description", hint: "HTML is allowed", example: "<p>Make laminated dough and run the morning bake for our Pune shop.</p>", wide: true },
		],
		build: (v) => ({ "@type": "JobPosting", title: v.title, description: v.description, datePosted: v.posted, validThrough: v.until, employmentType: v.employment, hiringOrganization: { "@type": "Organization", name: v.company }, jobLocation: { "@type": "Place", address: address(v) } }),
	},
	{
		type: "WebSite",
		label: "Website name",
		fields: [
			{ key: "name", label: "Site name", example: "Example Pottery" },
			{ key: "url", label: "Home page address", example: "https://example.com/" },
			{ key: "alternate", label: "Other names, one per line", kind: "area", example: "Example Pots" },
		],
		build: (v) => ({ "@type": "WebSite", name: v.name, url: v.url, alternateName: many(v.alternate) }),
	},
];

export function startingForm(form: JsonLdForm, empty = false): FormValues {
	return Object.fromEntries(form.fields.map((field) => [field.key, field.kind === "select" ? ((!empty && field.example) || (field.options?.[0] ?? "")) : empty ? "" : (field.example ?? "")]));
}

export function buildJsonLd(form: JsonLdForm, values: FormValues, extra: string): Json {
	let more: unknown = {};
	if (extra.trim()) {
		try {
			more = JSON.parse(extra);
		} catch (error) {
			throw new Error(`More properties is not valid JSON. ${(error as Error).message}`);
		}
		if (!more || typeof more !== "object" || Array.isArray(more)) throw new Error('More properties must be one JSON object, such as {"inLanguage": "en-IN"}.');
	}
	const complete = { ...startingForm(form, true), ...values };
	return { "@context": "https://schema.org", ...clean(form.build(complete)), ...(more as Json) };
}

/** "<" is escaped, so text such as </script> cannot end the tag early. */
export const scriptTag = (data: Json) => `<script type="application/ld+json">\n${JSON.stringify(data, null, 2).replace(/</g, "\\u003c")}\n</script>\n`;
