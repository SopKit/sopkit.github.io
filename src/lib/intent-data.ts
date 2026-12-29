// Search landing pages that show a registry tool under their own address.
// The texts describe the tool that `parentToolId` names, so check them against
// that tool's page when it changes.
export const intentData: Record<string, any> = {
    "resize-image-for-instagram": {
        parentToolId: "image-resizer",
        title: "Resize an Image for Instagram Posts and Stories",
        description: "Resize a photo to 1080 × 1080, 1080 × 1350 or 1080 × 1920 pixels for Instagram. Press a preset, then crop the edges or keep the whole picture.",
        keywords: "resize image for instagram, instagram story size, 1080x1920 resizer, instagram post dimensions",
        article: `
## Which size to pick

Instagram shows posts up to 1080 pixels wide, so more pixels than that do not reach the reader. The preset buttons hold three sizes:

- Square, 1080 × 1080: the classic post.
- Portrait, 1080 × 1350: the same width but taller, so the post fills more of a phone screen.
- Story, 1080 × 1920: a full upright screen, for stories and reels.

## What happens to the rest of the picture

A camera photo is usually 4 to 3 or 3 to 2, and none of the three sizes is. Pressing a preset therefore turns the ratio lock off and crops the edges evenly on two sides. Check the result if a face or some text sits near the border.

To keep the whole picture, turn the lock on again. The photo then fits inside the size you typed, and one side comes out shorter.

## Small originals

A picture of 600 pixels blown up to 1080 gets larger but not sharper. Turn on "Do not enlarge small pictures" to leave such files alone, or look for the original instead of a copy from a chat.
        `,
        faqs: [
            { question: "What size is an Instagram story?", answer: "1080 × 1920 pixels, a shape of 9 to 16. Keep text away from the top and bottom, where the app draws its own buttons." },
            { question: "Can I post a landscape photo without cropping it?", answer: "Yes, as long as it is no wider than 1.91 to 1. At a width of 1080 that is a height of 566 pixels, which you can type into the boxes." },
            { question: "Can I resize several photos at once?", answer: "Yes. Add all of them or a folder, press the preset once and save the results as one ZIP file." }
        ]
    },
    "pdf-to-word-without-email": {
        parentToolId: "pdf-to-word",
        title: "Convert PDF to Word Without an Email Address",
        description: "Turn a PDF into an editable DOCX file and download it straight from the page. The conversion runs in your browser, so there is no address to type in.",
        keywords: "pdf to word no email, pdf to word converter without registration, convert pdf to docx no signup",
        article: `
## Why no address is needed

Some converters work on a server, put your file in a queue and mail you a link when it is done. Here the PDF is read by your own browser, and the Word file is written on your device. When it is ready, a download button appears on the page.

## What you get

The Word file has real paragraphs, headings, simple tables and the pictures of the PDF. The report under the button counts them, so you can see at once if something is missing.

It is not a copy of the look. Fonts are set to Calibri, columns become one long text, and links lose the address behind them. For letters, contracts and CVs that is rarely a problem; a newsletter needs work afterwards.

## Scanned pages

A scan is a picture and holds no letters to convert. Such pages are placed in the Word file as pictures, and the report names them. Run the PDF through the OCR tool first if you want to edit their text.
        `,
        faqs: [
            { question: "Where does the finished file go?", answer: "Into the download folder of your browser. Nobody mails it to you, and no copy is kept elsewhere." },
            { question: "Will the Word file look like my PDF?", answer: "The order of the text, the headings and the paper size stay. Columns, colors and exact positions do not." },
            { question: "Does the DOCX file open in Google Docs?", answer: "Yes. Google Docs, LibreOffice and Word all open it." }
        ]
    },
    "online-twitter-card-generator-free": {
        parentToolId: "twitter-card-generator",
        title: "Twitter Card Generator - Preview and Meta Tags",
        description: "Write the twitter:card tags for a page, see which text and picture each tag feeds, and copy them into the head of your HTML. For large image and summary cards.",
        keywords: "online twitter card generator free, twitter card generator tool, preview twitter cards, twitter cards meta tags",
        article: `
## What the tags do

When someone posts a link on X, the site reads the page behind it and looks for tags whose names begin with twitter:. They name the layout, the title, the description and the picture of the box under the post.

## Fill in the form

1. Choose Large image for a wide picture, or Summary for a small square one beside the text.
2. Enter the title and description that should appear with the link.
3. Give the full address of the picture. An address without https:// is flagged, because X cannot load it.
4. Copy the tags into the head of the page and publish it.

## See the real card

The preview shows which field each tag fills. X has changed the design of link cards several times, so paste the live address into a new post to see today's version, then delete the draft.
        `,
        faqs: [
            { question: "Which picture size does the large card need?", answer: "A shape of 2 to 1, for example 1200 × 600 pixels, at least 300 × 157 and under 5 MB. JPG, PNG, WebP and GIF work, SVG does not." },
            { question: "Do I need these tags if I already have Open Graph tags?", answer: "Only twitter:card, which picks the layout. X takes the title, description and picture from the og: tags when the twitter: ones are missing." }
        ]
    }
};

export function getIntentBySlug(slug: string) {
    const existing = intentData[slug];
    if (existing) {
        return { ...existing };
    }
    
    // Return null for unmapped slugs to trigger 404 or let them be redirected
    return null;
}
