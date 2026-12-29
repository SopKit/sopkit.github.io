/** Plain words for what a TLS handshake returned. Error names are those of OpenSSL and Node.js. */

export interface CertificateFacts {
	domain: string;
	authorized: boolean;
	authorizationError: string | null;
	issuer: string;
	subject: string;
	validFrom?: string;
	validTo?: string;
	expires: string;
	daysLeft: number;
	protocol: string;
	cipher?: string;
	serialNumber?: string;
	altNames?: string[];
}

export function explainTlsError(code: string | null, domain: string): string {
	const text = code ?? "";
	if (/CERT_HAS_EXPIRED/.test(text)) return "The certificate has expired. Browsers show a full-page warning. Renew it on the server.";
	if (/CERT_NOT_YET_VALID/.test(text)) return "The certificate is not valid yet. Check its start date and the server's clock.";
	if (/DEPTH_ZERO_SELF_SIGNED|SELF_SIGNED_CERT_IN_CHAIN/.test(text)) return "The certificate is self-signed. No public authority stands behind it, so browsers warn every visitor.";
	if (/UNABLE_TO_VERIFY_LEAF_SIGNATURE|UNABLE_TO_GET_ISSUER_CERT/.test(text)) return "The chain is incomplete. The server probably does not send the intermediate certificate. Desktop browsers sometimes repair this by themselves, phones and other programs often do not. Install the full chain file.";
	if (/ALTNAME_INVALID|Hostname\/IP does not match/i.test(text)) return `The certificate is for other names and does not cover ${domain}.`;
	if (/CERT_REVOKED/.test(text)) return "The authority has withdrawn this certificate.";
	if (!text) return "The certificate did not pass the check.";
	return `The certificate did not pass the check (${text}).`;
}

/** Whether a name on the certificate covers the host. A wildcard stands for exactly one label. */
export function nameCovers(host: string, name: string): boolean {
	const h = host.toLowerCase();
	const n = name.toLowerCase();
	if (n === h) return true;
	return n.startsWith("*.") && h.indexOf(".") > 0 && h.slice(h.indexOf(".")) === n.slice(1);
}

export function certificateDays(validFrom?: string, validTo?: string): number | null {
	const days = (Date.parse(validTo ?? "") - Date.parse(validFrom ?? "")) / 86_400_000;
	return Number.isFinite(days) ? Math.round(days) : null;
}

/** What to do at a given number of days before the end. */
export function expiryAdvice(daysLeft: number): string {
	if (daysLeft < 0) return `Expired ${-daysLeft} ${daysLeft === -1 ? "day" : "days"} ago.`;
	if (daysLeft === 0) return "Expires within 24 hours.";
	if (daysLeft <= 14) return "Renew it now. Automatic renewal should have done this already, so check that it still runs.";
	if (daysLeft <= 30) return "Renewal is due. Automatic tools often renew about 30 days before the end.";
	return "No action needed.";
}
