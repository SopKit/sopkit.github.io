// Hand-written tool page content. Every entry here was written after reading
// the tool's component, so the steps, limits and examples describe what the
// page actually does. Entries override the generated text of the same id in
// src/data/generated-manual-content.ts; the uniqueness audit
// (bun run audit:content) still decides whether a page renders them.

import type { ManualToolContent } from "./tool-manual-content";
import { CALCULATORS_CONTENT } from "./curated/calculators";
import { IMAGE_CONTENT } from "./curated/image";
import { NEW_TOOLS_CONTENT } from "./curated/new-tools";
import { NEW_UTILITY_TOOLS_CONTENT } from "./curated/new-tools-utility";
import { PDF_CONTENT } from "./curated/pdf";
import { UTILITIES_CONTENT } from "./curated/utilities";
import { HERO_TOOLS_2026_CONTENT } from "./curated/hero-tools-2026";
import { PER_TOOL_CONTENT } from "./curated/per-tool";

export const CURATED_TOOL_CONTENT: Record<string, ManualToolContent> = {
	...PDF_CONTENT,
	...IMAGE_CONTENT,
	...CALCULATORS_CONTENT,
	...UTILITIES_CONTENT,
	...NEW_TOOLS_CONTENT,
	...NEW_UTILITY_TOOLS_CONTENT,
	...HERO_TOOLS_2026_CONTENT,
	...PER_TOOL_CONTENT,
};
