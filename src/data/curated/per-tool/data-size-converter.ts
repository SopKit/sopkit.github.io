import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `1 GB is 1,000 MB, or 1,000,000,000 bytes. 1 GiB is 1,024 MiB, or 1,073,741,824 bytes. Enter a size once to see it in bits, in decimal units and in binary units, along with the time it takes to download.

## Why a 500 GB drive shows 465 GB

Nothing is missing. The maker counts in steps of 1,000 and Windows counts in steps of 1,024, but Windows still writes GB beside the result. 500,000,000,000 bytes ÷ 1,073,741,824 = 465.66. A 1 TB drive shows up as 931 GB for the same reason.

macOS has counted in steps of 1,000 since version 10.6, so the same drive shows 500 GB there.

The gap widens with size:

- KB and KiB differ by 2.4%.
- MB and MiB by 4.9%.
- GB and GiB by 7.4%.
- TB and TiB by 10%.

## Megabits and megabytes

Internet plans are sold in megabits per second (Mbps). Files are measured in megabytes (MB). A byte is 8 bits, so a 100 Mbps line moves at most 12.5 MB each second. The small b is the only difference in the label, and it is worth a factor of eight.

## A download, worked out

1.5 GB is 12,000 megabits. At 100 Mbps that takes 120 seconds, and the page says 2 min. At the same speed 500 GB takes 11 h 7 min, which is good to know before you start a cloud backup in the evening. These are best cases. Wi-Fi, a busy server and the protocol itself all take their share.

If your browser reports speed as 12.5 MB/s, switch Speed unit from Mbps to MB/s.

## Which unit to type

- Drives, SD cards, phone storage and data plans: KB, MB, GB, TB.
- Memory (RAM) and sizes shown by Windows: KiB, MiB, GiB, TiB. 16 GB of RAM is really 16 GiB.
- Connection speeds and codec bit rates: kbit, Mbit, Gbit.

Upload limits are often vague. A 25 MB limit may mean 25,000,000 bytes or 26,214,400, so stay under the smaller number.`,
	features: [
		"Bits, bytes, KB to PB and KiB to PiB from one entry",
		"Says how a product label, macOS and Windows would each show the size",
		"Exact byte count to copy, even for terabytes",
		"Download time at your own speed and at five common line speeds",
		"Keeps Mbps and MB/s apart, so results are not off by eight",
	],
	howToUse: {
		name: "How to convert MB, GB and GiB",
		steps: [
			{ name: "Enter the size", text: "Type the number under Size and choose the Unit. For a size shown by Windows, take MiB, GiB or TiB." },
			{ name: "Read the units", text: "Decimal units, Binary units and Bits each have their own list." },
			{ name: "Add your speed", text: "Under Download time, type the Speed and choose the Speed unit, usually Mbps." },
			{ name: "Copy the bytes", text: "Copy bytes gives the plain number for a config file or a quota." },
		],
	},
	faqs: [
		{ question: "How many MB are in a GB?", answer: "1,000 in decimal units, which drives, networks and macOS use. In the binary count that Windows uses, 1,024." },
		{ question: "How do I convert Mbps to MB/s?", answer: "Divide by 8. 100 Mbps is 12.5 MB/s." },
		{ question: "What is a GiB?", answer: "A gibibyte, 2 to the power of 30 bytes. The name was introduced in 1998 so that GB could keep its decimal meaning." },
		{ question: "How long does 100 GB take at 300 Mbps?", answer: "At least 44 min 27 s at full speed." },
		{ question: "How many bits are in a kilobyte?", answer: "8,000 in a decimal kilobyte and 8,192 in a kibibyte." },
		{ question: "How much space does a 256 GB phone really have?", answer: "256,000,000,000 bytes in total, which is 238.4 GiB. The system and built-in apps take part of that, so the free space is lower." },
	],
	seoDescription: "Convert MB, GB, TB, GiB, bits and bytes, and see why a 500 GB drive shows 465 GB in Windows. Also gives the download time at your speed in Mbps.",
};
