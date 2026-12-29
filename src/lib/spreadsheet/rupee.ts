/** The Indian rupee sign, which Liberation Sans lacks, as a one-character PDF font drawn to match it. */
import type { PDFDocument, PDFRef } from "pdf-lib";

export const RUPEE = 0x20b9;
/** Same width as a digit, in thousandths of the font size. */
export const RUPEE_WIDTH = 556;
/** Character code of the sign inside the font, as hex. */
export const RUPEE_CODE = "01";

export function rupeeFont(pdf: PDFDocument, bold: boolean): PDFRef {
	const { context } = pdf;
	const pen = bold ? 120 : 72;
	const top = 688 - pen / 2;
	const glyph = [
		`${RUPEE_WIDTH} 0 30 0 526 688 d1`,
		`${pen} w`,
		`44 ${top} m 512 ${top} l`,
		"44 488 m 512 488 l",
		`180 ${top} m 335 ${top} 392 575 392 488 c 392 392 325 318 180 318 c 50 318 l`,
		`${bold ? 130 : 110} 318 m ${bold ? 400 : 410} 0 l`,
		"S",
	].join("\n");
	const unicode =
		"/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CMapName /Rupee def\n/CMapType 2 def\n" +
		`1 begincodespacerange\n<00> <ff>\nendcodespacerange\n1 beginbfchar\n<${RUPEE_CODE}> <20b9>\nendbfchar\nendcmap\nend\nend`;
	return context.register(
		context.obj({
			Type: "Font",
			Subtype: "Type3",
			FontBBox: [0, -20, RUPEE_WIDTH, 700],
			FontMatrix: [0.001, 0, 0, 0.001, 0, 0],
			CharProcs: { rupee: context.register(context.flateStream(glyph)) },
			Encoding: { Type: "Encoding", Differences: [1, "rupee"] },
			FirstChar: 1,
			LastChar: 1,
			Widths: [RUPEE_WIDTH],
			Resources: {},
			ToUnicode: context.register(context.flateStream(unicode)),
		}),
	);
}
