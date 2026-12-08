import { constructPageMetadata } from "@/seo/metadata";
import type { Metadata } from "next";
import HubPage from "@/components/seo/HubPage";
import { getAllToolsByCategory } from "@/lib/tools";

export const metadata: Metadata = constructPageMetadata({
	title: "Security Tools — AES-GCM, Keys & Hashing | SopKit",
	description: "Encrypt files and text with AES-256-GCM, compute SHA file checksums, generate TOTP codes, and create RSA, ECDSA, and Ed25519 keys offline.",
	pathname: "/security-tools",
});

export default function SecurityToolsHub() {
	return (
		<HubPage
			title="Security & Encryption Tools"
			description="Perform local cryptographic operations powered by WebCrypto: AES-256-GCM file and text encryption, SHA checksum verification, TOTP codes, and asymmetric keys."
			route="/security-tools"
			tools={getAllToolsByCategory("security")}
			guideTitle="Cryptographic Browser Workflows"
			guidePoints={[
				"Derive AES-256-GCM encryption keys with PBKDF2 directly in the browser without uploading files or passphrases.",
				"Verify software downloads with SHA-1, SHA-256, SHA-384, SHA-512, and HMAC digests.",
				"Generate Ed25519, ECDSA, and RSA key pairs exported cleanly in PEM, OpenSSH, and JWK formats.",
			]}
			faqs={[
				{
					question: "Are passphrases or private keys transmitted over the network?",
					answer: "No. All encryption, hashing, and key generation runs inside your browser WebCrypto engine and stays on your device.",
				},
				{
					question: "What encryption standard is used?",
					answer: "Text and file encryption tools use authenticated AES-256-GCM with random 16-byte salts, 12-byte IVs, and 600,000 PBKDF2-SHA256 iterations.",
				},
			]}
		/>
	);
}
