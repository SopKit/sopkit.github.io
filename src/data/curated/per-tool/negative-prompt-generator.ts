import type { ManualToolContent } from "../../tool-manual-content";

// Written from UNWANTED and buildNegative() in lib/ai/image-prompt.ts.
// Sources: huggingface diffusers SDXL pipeline docstring (negative_prompt, guidance_scale), stabilityai/sdxl-turbo model card,
// docs.midjourney.com article 32173351982093 (No parameter), docs.bfl.ml FLUX.2 prompting guide
export const content: ManualToolContent = {
	whatItIs: `Choose what you do not want in a picture and copy the list in the form your image generator understands. Stable Diffusion takes a separate negative prompt, Midjourney takes a --no parameter, and FLUX takes neither, so for FLUX the list is turned into positive wording.

## Three generators, three habits

- Stable Diffusion steers away from everything in its negative prompt box. This only works while guidance, often called CFG, is above 1. SDXL Turbo runs without guidance and ignores the box.
- Midjourney reads --no at the end of the prompt, with commas between the items. Writing "without people" in the prompt itself tends to add people.
- FLUX.2 has no negative prompt. Its makers advise describing the wanted result, for instance "sharp focus throughout" in place of "no blur".

## One choice, seen three ways

Select blurry, bad hands and extra fingers:

- Stable Diffusion: blurry, bad hands, extra fingers
- Midjourney: --no blurry, bad hands, extra fingers
- FLUX: sharp focus throughout, natural hands with five fingers

Two of the FLUX phrases would have been the same, so it is written once.

## Short lists beat long ones

Copying a wall of eighty terms from a forum is a common habit and rarely a good one. Terms that have nothing to do with the picture still pull on it. "Long neck" and "asymmetrical eyes" do nothing useful for a landscape, and "painting" fights you if you want a watercolour. Start with the preset nearest to your picture, look at a few results, and add a term only for a fault you can see.

The groups are ordered with that in mind: image quality, hands and faces, text and marks, framing, unwanted styles. The last group is for photographs only.

## Midjourney's word-by-word filter

Midjourney's moderation reads every word after --no on its own. Its help page gives the example "--no modern clothing", which is also understood as "no clothing" and can trigger a warning. Single words are safest. When that is not enough, say in the prompt what people should be wearing.

## When it does not help

A negative prompt cannot repair a weak model or a tiny picture size. If hands keep failing, try a larger resolution, a close-up in a second pass, or inpainting over the fault. Fine-tuned models often come with their own recommended list, and that list should be your first choice.`,
	features: [
		"Output for Stable Diffusion, Midjourney and FLUX from one selection",
		"Positive wording for FLUX, which has no negative prompt",
		"Presets for portraits, landscapes, products and illustrations",
		"34 terms in five groups, with a note on when to use each group",
		"Room for your own words",
	],
	howToUse: {
		name: "How to write a negative prompt",
		steps: [
			{ name: "Pick your generator", text: "Choose Stable Diffusion, Midjourney or FLUX in the tabs." },
			{ name: "Load a preset", text: "Press Portrait photo, Landscape, Product photo or Illustration." },
			{ name: "Adjust the terms", text: "Click terms to switch them on or off, and type anything else under Your own words." },
			{ name: "Copy it to the right place", text: "Use the negative prompt box for Stable Diffusion. For Midjourney and FLUX, add the text to the prompt." },
		],
	},
	faqs: [
		{ question: "What is a good negative prompt for realistic photos?", answer: "Start with blurry, low quality, cartoon, 3d render and plastic skin, and add text and watermark if lettering turns up. The Portrait photo preset is close to that." },
		{ question: "Why does my negative prompt do nothing?", answer: "Most often because guidance is set to 1 or lower, as fast distilled models need. Raise it if the model allows, or describe what you want in the main prompt." },
		{ question: "Does ChatGPT or Gemini image generation have a negative prompt?", answer: "There is no separate box in those chats. Ask in ordinary words, and describe the scene you want more than the things to avoid." },
		{ question: "Should I add bad hands to every prompt?", answer: "Only when people are in the picture. In a landscape or a product shot it does nothing for you and takes up room in a list that works best when it is short." },
		{ question: "Can I give a term more weight?", answer: "Many Stable Diffusion apps accept brackets such as (blurry:1.3). The notation belongs to the app and not to the model, so check its manual before you add it." },
	],
	seoDescription: "Build a negative prompt from 34 common terms for hands, blur, text and framing. Copy it for Stable Diffusion, as Midjourney --no, or as positive words for FLUX.",
};
