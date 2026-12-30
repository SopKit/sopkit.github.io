/** What to say when a picture does not open. Browsers only report that decoding failed, which tells a visitor nothing. */
export const unreadablePicture = (name = "This picture") =>
	`${name} could not be opened. The file may be damaged or cut short, or not be a picture at all. Check that it opens on your device.`;
