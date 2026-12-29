type QrCodeModule = typeof import("qrcode");

let pending: Promise<QrCodeModule> | null = null;

/**
 * Loads the bundled `qrcode` library the first time a generator needs it.
 * It used to come from public CDNs, whose copies stopped resolving and took
 * every QR generator down, so it now ships with the site.
 */
export function loadQrCodeLibrary(): Promise<QrCodeModule> {
	pending ??= import("qrcode")
		.then((mod) => (mod as { default?: QrCodeModule }).default ?? mod)
		.catch((error) => {
			pending = null;
			throw error;
		});
	return pending;
}
