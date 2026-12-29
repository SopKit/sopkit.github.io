import type { ManualToolContent } from "@/data/tool-manual-content";
import portedExtraJson from "@/data/ported-manual-content-extra.json";

// The JSON is also the comparison text of scripts/audit-content-uniqueness.ts, so its
// entries stay after a tool has its own file in src/data/curated/per-tool.
export const PORTED_TOOL_CONTENT = portedExtraJson as Record<string, ManualToolContent>;
