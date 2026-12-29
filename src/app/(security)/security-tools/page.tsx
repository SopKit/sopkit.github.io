import { constructPageMetadata } from "@/seo/metadata";
import type { Metadata } from "next";
import HubPage from "@/components/seo/HubPage";
import { getAllToolsByCategory } from "@/lib/tools";

export const metadata: Metadata = constructPageMetadata({
	title: "Security Tools — AES-GCM, Keys & Hashing | SopKit",
	description: "Encrypt files and text with AES-256-GCM, check a download against its checksum, get TOTP codes, and make RSA, ECDSA and Ed25519 keys.",
	pathname: "/security-tools",
});

export default function SecurityToolsHub() {
	return (
		<HubPage
			title="Security & Encryption Tools"
			description="Lock a text or a file with a password, check a download against its checksum, read 2FA codes and make key pairs. Everything runs in your browser."
			route="/security-tools"
			tools={getAllToolsByCategory("security")}
			guideTitle="Before you rely on them"
			guidePoints={[
				"A forgotten password cannot be recovered. Write it down somewhere safe before you delete the original file.",
				"Compare a download with the checksum on the maker's own website. SHA-256, SHA-512, SHA-3 and MD5 are all read; MD5 and SHA-1 only show accidental damage.",
				"Keep a private key in one place only. The key pages give you PEM, OpenSSH or JWK files, and you publish nothing but the public half.",
			]}
			faqs={[
				{
					question: "Are passphrases or private keys transmitted over the network?",
					answer: "No. Encryption, checksums and new keys are worked out inside your browser and stay on your device.",
				},
				{
					question: "What encryption standard is used?",
					answer: "Text and file encryption tools use authenticated AES-256-GCM with random 16-byte salts, 12-byte IVs, and 600,000 PBKDF2-SHA256 iterations.",
				},
			]}
		/>
	);
}
