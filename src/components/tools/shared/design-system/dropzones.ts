/** File zones that are on the page now. A file dropped beside them goes to the only one, or nowhere. */
const zones = new Set<object>();

export const countDropzones = () => zones.size;

export function addDropzone(): () => void {
	const zone = {};
	zones.add(zone);
	return () => zones.delete(zone);
}
