import type { ManualToolContent } from "../../tool-manual-content";

// Sharing from a phone: support.google.com/android/answer/9075847. "WIFI:" scheme: iana.org/assignments/uri-schemes/prov/wifi
export const content: ManualToolContent = {
	whatItIs: `Enter your network name and password and you get a square that guests scan with the phone camera to join, without typing anything. The code is made on your own device, and the page neither saves nor sends the password.

## What the square says

It holds one line of text. For a network called Lake View; Guest with the password tea:4"two" the line is:

- WIFI:T:WPA;S:Lake View\\; Guest;P:tea\\:4\\"two\\";;

Semicolons and colons separate the parts, so the ones that belong to your name or password need a backslash in front. The page adds it for ; , : " and the backslash itself. Codes made by hand often miss this, and then the phone tries half a password. You see the finished line under the picture, and a decoder has already read it back from there.

## Choosing the security

- WPA / WPA2 / WPA3 fits nearly every home and office router, including those in mixed mode
- WPA3 only adds a mark that tells the phone not to fall back to WPA2. Use it when the router is set that way
- WEP (old) is for equipment from the early 2000s. Its key has 5 or 13 characters, or 10 or 26 hex digits, and other lengths are refused
- Open, no password leaves the password out

A WPA password has 8 to 63 characters. If yours is shorter here, it was copied wrongly. The name can take 32 bytes, which is 32 English letters but only about 10 Hindi ones.

Turn on Hidden network only when the router does not announce its name. With that mark, phones look for the network by name instead of picking it from the list.

## Before you put it on the wall

Everybody who can see the code can read the password, and a photo of it works as well as the original. For a cafe, a clinic or a holiday flat, switch on the guest network of the router and make the code for that one, so that visitors stay away from your printers and cameras. After you change the password the old print no longer works.

Write the network name in letters under the square. Laptops without a camera and older phones still need it.

## If a phone does not join

Check the capitals in the name first, because Guest and guest are two networks. Then move closer: a phone reads the code from the wall but may be out of range of the router. A WPA3-only network is the other usual reason. Phones do not agree on how to read that mark, and setting the router to WPA2/WPA3 mixed mode solves it.`,
	features: [
		"Puts a backslash before ; , : \" and \\ in names and passwords",
		"Separate choices for WPA3-only, WEP, open and hidden networks",
		"Refuses passwords and names that no router could have",
		"Shows the exact text in the code, read back by another decoder",
		"PNG or SVG, four strength levels, your own colours",
		"The password stays on your device",
	],
	howToUse: {
		name: "How to share Wi-Fi with a QR code",
		steps: [
			{ name: "Network name", text: "Copy it exactly from the router or from a phone that is connected, spaces and capitals included." },
			{ name: "Security and Password", text: "Leave the first choice unless you know that the router is set to WPA3 only, WEP or open." },
			{ name: "Hidden network", text: "Switch it on only if the name does not appear in the list of networks." },
			{ name: "Check before you print", text: "Compare the text shown there with your details, and look for Read back: yes." },
			{ name: "Download", text: "Pick SVG as the output format for a sign. PNG is fine for a sheet of paper." },
		],
	},
	faqs: [
		{ question: "Does it work on both iPhone and Android?", answer: "Yes, the camera app on both reads this format and offers to join. A few older Android phones need a separate scanner app." },
		{ question: "Can my phone make this code without a website?", answer: "Android can: open the network in Settings and tap Share. This page helps when you want a clean file for printing, or when the network is not saved on your phone." },
		{ question: "Is it safe to type my Wi-Fi password here?", answer: "The page builds the code in your browser and sends no request with it. You can load the page, switch off the internet and then make the code." },
		{ question: "Which option is right for WPA2 Personal?", answer: "The first one, WPA / WPA2 / WPA3. Phones work out the version when they connect." },
		{ question: "Can I make one for a company login with a user name?", answer: "No. Networks that ask for a user name need more fields, and this page makes codes for networks with one shared password or none." },
		{ question: "Why was my 7-character password refused?", answer: "WPA needs at least 8 characters, so a shorter one cannot be right for that kind of network. It may be the router's admin password." },
	],
	seoDescription: "Turn your Wi-Fi name and password into a QR code guests scan to join. Escapes ; : , and quotes, handles hidden and WPA3 networks, made on your device.",
};
