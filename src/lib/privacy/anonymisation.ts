/** A working record of how each field of a data set was treated. It never claims a result that the writer did not enter. */

export const TREATMENTS = [
	{ value: "removed", label: "Removed", still: false, note: "The field is gone. Other fields can still identify a person together." },
	{ value: "generalised", label: "Made coarser (age band, region)", still: false, note: "Safe only if every combination covers enough people." },
	{ value: "aggregated", label: "Counted in groups", still: false, note: "Small groups can still point at one person." },
	{ value: "noise", label: "Random noise added", still: false, note: "Depends on the amount of noise and on how often the data is queried." },
	{ value: "pseudonymised", label: "Replaced by a code or hash", still: true, note: "Still personal data (GDPR recital 26). Hashes of emails and phone numbers can be guessed." },
	{ value: "masked", label: "Partly hidden (98xxxxxx10)", still: true, note: "Usually still personal data. The visible part plus other fields can be enough." },
	{ value: "encrypted", label: "Encrypted", still: true, note: "Still personal data for everybody who can get the key." },
	{ value: "kept", label: "Kept as it is", still: true, note: "Personal data if it relates to a person." },
] as const;
export type Treatment = (typeof TREATMENTS)[number]["value"];

export interface FieldRow {
	field: string;
	treatment: Treatment;
}

export function anonymisationRecord({ dataset, owner, date, purpose, rows }: { dataset: string; owner: string; date: string; purpose: string; rows: FieldRow[] }): string {
	const used = rows.filter((r) => r.field.trim());
	const of = (r: FieldRow) => TREATMENTS.find((t) => t.value === r.treatment) ?? TREATMENTS[TREATMENTS.length - 1];
	const personal = used.filter((r) => of(r).still);
	return `ANONYMISATION RECORD

Data set: ${dataset.trim() || "[name of the data set]"}
Purpose of the new version: ${purpose.trim() || "[why it is needed]"}
Responsible: ${owner.trim() || "[name]"}
Date: ${date || "[date]"}

1. Treatment of each field
${used.map((r) => `- ${r.field.trim()}: ${of(r).label}. ${of(r).note}`).join("\n") || "- [fields]"}

2. Status under the GDPR
${
	personal.length > 0
		? `Not anonymous. ${personal.map((r) => r.field.trim()).join(", ")} ${personal.length === 1 ? "remains" : "remain"} linked to a person or can be linked again, so the GDPR still applies to the result.`
		: "Not decided yet. No field is directly identifying after treatment. The questions in section 3 decide whether the result is anonymous."
}

3. Tests to complete
Can one person be singled out? [smallest group size found, and how it was measured]
Can records be linked with another data set? [sources considered, such as public registers or social media]
Can something new about a person be inferred? [answer and reason]

4. Decision
[anonymous / still personal data], decided by [name] on [date], to be checked again on [date]
`;
}
