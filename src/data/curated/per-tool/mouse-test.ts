import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `This mouse test shows whether each button and the scroll wheel reach your browser, and whether one click is being sent as two. Press the buttons inside the pad: the matching part of the drawing lights up, and a counter goes up for Left, Middle, Right, Back and Forward.

## Check the buttons and wheel

Inside the pad the right-click menu, middle-click scrolling and the Back and Forward actions are blocked, so you can press every button without leaving the page. Outside the pad they work as usual.

The wheel shows the direction and size of its last step. The size of one notch depends on your mouse, your browser and the scroll settings of your system. A smooth wheel or a trackpad sends many small steps. Click the pad once before you scroll, otherwise the page moves as well. Move the pointer out of the pad to scroll normally again.

Wrong-way wheel steps counts any step that goes the opposite way within 100 ms of the one before it. Roll in one direction only: the count should stay at 0. If it climbs, the wheel sensor is probably dirty or worn, which is why a page can jump back up while you scroll down.

## Find a double-click fault

Click one button 20 times at a normal pace, one click at a time. Every press is listed with its gap: the time since the last press of the same button. A gap under the limit is marked Too fast.

For example, in a check of this page two clean clicks were 431 ms apart, and a third press sent straight after gave a gap of 36 ms. The list marked it Too fast and the summary read "Left: 1 of 4 presses came under 80 ms".

## Why the limit is 80 ms

A gap of 80 ms equals 12.5 clicks a second. To produce it with one finger you would have to press, let go and press again within that time. If you clicked once, slowly, and the list shows a second press 36 ms later, your finger did not make it.

A worn switch does. Its metal contact bounces when it closes, and the mouse normally filters that out. When the contact is worn or dirty, the bounce lasts longer than the filter expects and is sent as another click.

Some people do click faster than this on purpose, with two fingers on one button or by dragging a finger across it. If you want to know your own limit, double-click as fast as you can ten times and look at the shortest gap. Then set Flag gaps under (ms) a little below it. You can use any value from 10 to 300 ms, and the presses already listed are checked again at once.

## Check a button that lets go while dragging

Files that drop halfway through a drag, or text selections that stop early, often come from the same worn switch. Press in the Drag and hold check box, keep the button down and move in circles for 10 seconds.

- Stayed down: the button never let go.
- Let go and came straight back: the button went up and down again within 150 ms. The message says when it happened and for how long.
- Released early: the button went up and stayed up. The page cannot see your finger, so repeat the check if you are sure you were still holding.

## What the event rate tells you

Browser event rate counts the position updates the browser passes to the page each second. It is not the polling rate printed on the mouse box. Browsers often group several updates into one screen frame. Where the browser allows it, this page counts the updates inside each group, and otherwise the number follows your screen. A slow hand also gives a lower figure, so move in fast circles.

## Before you replace the mouse

- Try another USB port, or fresh batteries if the mouse is wireless.
- Test the mouse on a second computer. If the fault follows the mouse, it is the hardware.
- If Back or Forward stays at 0, the maker's software may have turned it into a keyboard shortcut.
- If Left and Right are swapped, check the primary button setting in your system. The page shows what the system sends.
- In Firefox before version 162, web pages do not receive the Back and Forward buttons, so the browser may leave this page. Use Chrome or Edge, or a newer Firefox.

A fault that appears once in a hundred clicks can hide in a short test. Repeat the check when the mouse next misbehaves. DPI, sensor accuracy and extra buttons that send macros are outside what this page can measure.`,
	features: [
		"Lights up and counts the left, middle, right, back and forward buttons",
		"Shows wheel direction and step size, and counts steps that jump the wrong way",
		"Lists the gap in milliseconds between presses of the same button",
		"Flags double clicks under a limit you can set from 10 to 300 ms, 80 ms by default",
		"10-second drag and hold check that reports when a button let go and for how long",
		"Browser event rate while you move the mouse, labelled as what it is",
		"Blocks the right-click menu and Back or Forward only inside the test pads",
	],
	howToUse: {
		name: "How to test a mouse online",
		steps: [
			{ name: "Press every button", text: "Click left, middle, right, back and forward inside the Button and wheel pad. Each one should light up and change from Not seen yet to Detected." },
			{ name: "Roll the wheel", text: "With the pointer in the pad, roll up and then down. Check the counts and that Wrong-way wheel steps stays at 0 while you roll one way." },
			{ name: "Click 20 times slowly", text: "Use one button, one click at a time. Look for rows marked Too fast in the Double-click fault check." },
			{ name: "Hold and drag", text: "Press in the Drag and hold check box and keep moving for 10 seconds without letting go." },
			{ name: "Start again", text: "Select Reset everything to clear the counts, the list and the hold check before you test another mouse." },
		],
	},
	faqs: [
		{ question: "Why does my mouse double-click when I click once?", answer: "Usually the switch under the button is worn or dirty and its contact closes twice. Click 20 times slowly in the pad: repeated gaps marked Too fast point to the switch." },
		{ question: "What does a gap under 80 ms mean?", answer: "The same button was pressed again within 80 ms, a pace of more than 12.5 clicks a second. If you made one normal click, the mouse sent the extra one." },
		{ question: "Does this page measure my mouse polling rate?", answer: "No. It shows how many movement updates the browser gives the page each second. The real polling rate can be higher than that number." },
		{ question: "Why do the Back and Forward buttons do nothing in the test?", answer: "The mouse maker's software may send a keyboard shortcut instead, or your browser may not pass those buttons to web pages. Firefox does so only from version 162." },
		{ question: "Can I test a laptop trackpad?", answer: "Partly. Left and right clicks and two-finger scrolling register, but a trackpad has no wheel notches or side buttons. A touch screen cannot be tested here." },
		{ question: "Can I fix a mouse that double-clicks?", answer: "Test it on another computer first to rule out software. If the fault follows the mouse, use its warranty if you have one; otherwise the switch or the mouse needs replacing." },
		{ question: "Why does the page scroll when I test the wheel?", answer: "The wheel is locked to the pad only after you click inside it. Click once, then roll. Moving the pointer out of the pad gives you normal scrolling again." },
	],
	seoDescription: "Test all five mouse buttons and the wheel, list the gap between clicks in ms to catch a double-click fault, and check if a button lets go while dragging.",
};
