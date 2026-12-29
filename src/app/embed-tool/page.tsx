import EmbedToolClient from "./EmbedToolClient";
import { getRetiredToolIds, type EmbedToolRecord } from "./embed-ids";
import { getSearchToolRecords } from "@/lib/tools";
import toolRedirects from "@/seo/redirects/tools.json";

// Server page: resolves the slim id/route list and the retired ids once at
// build time and hands them to the client body, which never imports the
// registry or the redirect JSON.
export default function EmbedToolPage() {
	const tools: EmbedToolRecord[] = getSearchToolRecords().map(({ id, route }) => ({ id, route }));
	return <EmbedToolClient tools={tools} retiredIds={getRetiredToolIds(tools, toolRedirects)} />;
}
