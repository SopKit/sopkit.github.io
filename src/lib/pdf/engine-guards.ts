import type { EngineOutputItem, EngineToolDefinition } from "@/lib/engines/types";
import { explainPdfError, newPasswordProblem, readPdfLock } from "./pdf-access";

type Values = Record<string, any>;
type QpdfRun = (values: Values, args: string[], suffix: string) => Promise<EngineOutputItem[]>;

/** Wraps a PDF tool so library errors about locked or damaged files become plain advice. */
export function explained(definition: EngineToolDefinition): EngineToolDefinition {
	return {
		...definition,
		run: async (values, context) => {
			try {
				return await definition.run?.(values, context);
			} catch (error) {
				throw await explainPdfError(error, [values.files?.[0], values.other?.[0]]);
			}
		},
	};
}

const PRINTING: Record<string, string> = {
	Full: "allowed",
	"Low resolution": "low resolution only",
	None: "not allowed",
};

/** Encrypts a PDF, then opens the new file to prove that the settings work before offering it. */
export async function lockPdf(run: QpdfRun, values: Values, args: string[], suffix: "protected" | "restricted" | "password-changed") {
	const problem =
		newPasswordProblem(values.newPassword || "", "open password") ||
		newPasswordProblem(values.ownerPassword || "", "owner password");
	if (problem) throw new Error(problem);
	const needsPassword = suffix !== "restricted";
	let output: EngineOutputItem;
	try {
		[output] = await run(values, args, suffix);
	} catch (error) {
		throw await explainPdfError(error, [values.files?.[0]], values.password);
	}
	// A file that its own password cannot open is worse than no file.
	if (!output.blob || (await readPdfLock(output.blob, needsPassword ? values.newPassword : "")) !== "restricted") {
		throw new Error("The new file did not open with these settings, so it is not offered for download. Try a shorter, simpler password.");
	}
	const text = [
		"Encryption: AES-256",
		needsPassword
			? "Opens with: the password you typed (tested on the new file)"
			: "Opens with: no password (tested on the new file)",
		`Printing: ${PRINTING[values.printing] ?? "allowed"}`,
		`Copying text: ${values.copying ? "allowed" : "not allowed"}`,
		`Editing: ${values.editing ? "allowed" : "not allowed"}`,
		values.ownerPassword ? "Owner password: the one you typed" : "Owner password: a random one that was not saved",
	].join("\n");
	return [{ ...output, text }];
}
