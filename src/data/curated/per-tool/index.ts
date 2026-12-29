import type { ManualToolContent } from "../../tool-manual-content";
import { content as t_caesar_cipher } from "./caesar-cipher";
import { content as t_coin_flip } from "./coin-flip";
import { content as t_concrete_calculator } from "./concrete-calculator";
import { content as t_cps_test } from "./cps-test";
import { content as t_dead_pixel_test } from "./dead-pixel-test";
import { content as t_epub_to_pdf } from "./epub-to-pdf";
import { content as t_final_grade_calculator } from "./final-grade-calculator";
import { content as t_gamepad_tester } from "./gamepad-tester";
import { content as t_heic_to_pdf } from "./heic-to-pdf";
import { content as t_hindi_typing_test } from "./hindi-typing-test";
import { content as t_lumpsum_calculator } from "./lumpsum-calculator";
import { content as t_mic_test } from "./mic-test";
import { content as t_mouse_test } from "./mouse-test";
import { content as t_nato_phonetic_alphabet } from "./nato-phonetic-alphabet";
import { content as t_online_notepad } from "./online-notepad";
import { content as t_reaction_time_test } from "./reaction-time-test";
import { content as t_refresh_rate_test } from "./refresh-rate-test";
import { content as t_signature_generator } from "./signature-generator";
import { content as t_speaker_test } from "./speaker-test";
import { content as t_swp_calculator } from "./swp-calculator";
import { content as t_teleprompter } from "./teleprompter";
import { content as t_webcam_test } from "./webcam-test";

// One file per tool: hand-written page content keyed by registry tool id.
export const PER_TOOL_CONTENT: Record<string, ManualToolContent> = {
	"caesar-cipher": t_caesar_cipher,
	"coin-flip": t_coin_flip,
	"concrete-calculator": t_concrete_calculator,
	"cps-test": t_cps_test,
	"dead-pixel-test": t_dead_pixel_test,
	"epub-to-pdf": t_epub_to_pdf,
	"final-grade-calculator": t_final_grade_calculator,
	"gamepad-tester": t_gamepad_tester,
	"heic-to-pdf": t_heic_to_pdf,
	"hindi-typing-test": t_hindi_typing_test,
	"lumpsum-calculator": t_lumpsum_calculator,
	"mic-test": t_mic_test,
	"mouse-test": t_mouse_test,
	"nato-phonetic-alphabet": t_nato_phonetic_alphabet,
	"online-notepad": t_online_notepad,
	"reaction-time-test": t_reaction_time_test,
	"refresh-rate-test": t_refresh_rate_test,
	"signature-generator": t_signature_generator,
	"speaker-test": t_speaker_test,
	"swp-calculator": t_swp_calculator,
	"teleprompter": t_teleprompter,
	"webcam-test": t_webcam_test,
};
