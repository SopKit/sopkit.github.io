// Hand-written tool page content. Every entry here was written after reading
// the tool's component, so the steps, limits and examples describe what the
// page actually does. Entries override the generated text of the same id in
// src/data/generated-manual-content.ts; the uniqueness audit
// (bun run audit:content) still decides whether a page renders them.
// New texts go into src/data/curated/per-tool, one file per tool.

import type { ManualToolContent } from "./tool-manual-content";
import { NEW_TOOLS_CONTENT } from "./curated/new-tools";
import { NEW_UTILITY_TOOLS_CONTENT } from "./curated/new-tools-utility";
import { PER_TOOL_CONTENT } from "./curated/per-tool";

export const CURATED_TOOL_CONTENT: Record<string, ManualToolContent> = {
	...NEW_TOOLS_CONTENT,
	...NEW_UTILITY_TOOLS_CONTENT,
	...PER_TOOL_CONTENT,
};
