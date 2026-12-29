// Older page texts for tools that have no file in src/data/curated/per-tool yet.
// When a tool gets such a file, delete its entry here.

import type { ManualToolContent } from "@/data/tool-manual-content";
import { CURATED_TOOL_CONTENT } from "@/data/curated-tool-content";
import { PORTED_TOOL_CONTENT } from "@/data/ported-manual-content";

const GENERATED_TOOL_CONTENT: Record<string, ManualToolContent> = {
  "ai-text-detector": {
    "whatItIs": "AI Text Detector is a versatile web tool that helps you work with files efficiently. Unlike online services that track your usage and collect data, this tool runs on your device, in your browser. It is designed to provide a fast, private, and straightforward solution for common files tasks without requiring signups, payments, or software installations.\n\n## Why Choose AI Text Detector?\n\nDetect AI-generated text with a free browser-based analyzer. Check if content was written by ChatGPT, Claude, or other AI models — privately, no uploads.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your files remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nAI Text Detector is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Paste at least 20 characters, then run the analyzer on your prose",
      "Produces a 0-100 score from sentence length, word length and vocabulary spread",
      "Matches text against a list of 17 AI-typical phrases such as \"delve into\"",
      "Averaged sentence length above 25 words pushes the score toward the AI range",
      "Specific findings are listed, for example \"Low vocabulary variation\"",
      "Verdicts: likely AI at 60+, uncertain between 35 and 59, likely human below"
    ],
    "howToUse": {
      "name": "How to use files with AI Text Detector",
      "steps": [
        {
          "name": "Prepare Your file",
          "text": "Navigate to /ai-text-detector on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your files. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your files. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed files directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "Why does polished formal writing get flagged as likely AI?",
        "answer": "Long averaged sentence length, longer words, low vocabulary variation and stock phrases such as leverage or robust all add points, so carefully edited formal prose can score high."
      },
      {
        "question": "What is the shortest text the analyzer accepts?",
        "answer": "It needs at least 20 characters before the Analyze button unlocks. Very short samples give unreliable scores because the length and variation signals need enough words to measure."
      },
      {
        "question": "What do the three verdict bands mean?",
        "answer": "60 and up reads likely AI-generated, 35 to 59 reads uncertain, and below 35 reads likely human-written. The score is a phrase-and-pattern heuristic, not a measurement of authorship."
      },
      {
        "question": "What happens to the text I paste into the AI detector?",
        "answer": "It is measured in the page using regular expressions and simple statistics — word counts, averages and phrase matching. The text is never transmitted or saved, and it is gone when you close the tab."
      }
    ],
    "seoDescription": "Private AI Text Detector: privately process files entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "amazon-ses-api-key-tester": {
    "whatItIs": "Amazon SES API Key Tester is a quality assurance tool that checks, validates, and tests your code and data for correctness and compliance. It operates as a fully client-side sandbox — your code and data never leaves your browser. This makes it suitable for validating sensitive data, proprietary code, or confidential documents without exposing them to third-party servers.\n\n## Why Choose Amazon SES API Key Tester?\n\nTest your Amazon SES credentials with the send email endpoint.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your code and data remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nAmazon SES API Key Tester is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Sanity-check Amazon SES credentials before wiring them into transactional email code",
      "Opens with the Custom Endpoint Address preset selected, ready for an SES API URL",
      "Type or paste the key into a masked field, then hit Run Connection Diagnostics",
      "Sends the credential as an Authorization Bearer header on a GET or POST probe",
      "A pass means HTTP 200 or 201; anything else prints the code and server message",
      "Requests that stall past 8 seconds are aborted with a timeout notice"
    ],
    "howToUse": {
      "name": "How to validate code and data with Amazon SES API Key Tester",
      "steps": [
        {
          "name": "Prepare Your code and dat",
          "text": "Navigate to /api-key-tester/amazon-ses on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your code and data. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your code and data. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed code and data directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "Does the Amazon SES tester hit the SES send-email endpoint automatically?",
        "answer": "No - SES is not one of the five hardwired presets. The page opens on the Custom Endpoint Address option, so you paste the exact SES API URL you want probed and pick GET or POST."
      },
      {
        "question": "What does the diagnostic console show when an SES credential is rejected?",
        "answer": "Everything other than HTTP 200 or 201 fails the check: the console prints the numeric status along with a trimmed excerpt of the server's reply, and reports timeouts or CORS blocks separately."
      },
      {
        "question": "Where does my AWS credential go when I run the connection diagnostic?",
        "answer": "It is attached as an Authorization Bearer header and sent directly to the URL you entered, so the value does reach that Amazon endpoint. Use a scoped test credential and revoke anything long-lived."
      },
      {
        "question": "Is my Amazon SES key uploaded to SopKit during the test?",
        "answer": "No - the check is made by your browser directly to the endpoint you specify, with the key included only for that one request, and nothing is stored when it returns."
      }
    ],
    "seoDescription": "Private Amazon SES API Key Tester: privately validate code and data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "anthropic-api-key-tester": {
    "whatItIs": "Anthropic Claude API Key Tester is a quality assurance tool that checks, validates, and tests your code and data for correctness and compliance. It operates as a fully client-side sandbox — your code and data never leaves your browser. This makes it suitable for validating sensitive data, proprietary code, or confidential documents without exposing them to third-party servers.\n\n## Why Choose Anthropic Claude API Key Tester?\n\nTest your Anthropic Claude API key with the messages endpoint.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your code and data remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nAnthropic Claude API Key Tester is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Dedicated page for checking Anthropic Claude keys before shipping anything that calls Claude",
      "Opens on the custom endpoint option since Anthropic has no hardwired probe here",
      "Enter the Anthropic API URL you want to hit, paste the key, and run the diagnostic",
      "Requests carry the key as a Bearer token; GET or POST is your choice",
      "Interprets 200/201 as an authorized Claude credential and echoes the HTTP code",
      "Timeout and CORS blocks get reported separately from outright authorization failures"
    ],
    "howToUse": {
      "name": "How to validate code and data with Anthropic Claude API Key Tester",
      "steps": [
        {
          "name": "Prepare Your code and dat",
          "text": "Navigate to /api-key-tester/anthropic on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your code and data. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your code and data. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed code and data directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "Anthropic has no preset here, so what URL should I probe?",
        "answer": "Any Anthropic REST URL that answers 200 or 201 for a valid key makes a good target; the tester adds the Bearer header for you, so you only supply the address and the key."
      },
      {
        "question": "Which HTTP methods can I use for the Anthropic probe?",
        "answer": "The Method selector offers GET and POST. The key always travels in an Authorization Bearer header, and no request body is sent with either method."
      },
      {
        "question": "How does the console distinguish a blocked browser request from a bad key?",
        "answer": "A rejected credential returns an HTTP status with a response snippet, while a cross-origin rejection is reported as a request failure with an explicit CORS hint - in that case the key may be perfectly fine."
      },
      {
        "question": "Where does my Anthropic key travel when I run a check here?",
        "answer": "Only to the API URL you enter in the endpoint field, for that single verification request; the page holds it in memory and does not save or forward it anywhere else."
      }
    ],
    "seoDescription": "Private Anthropic Claude API Key Tester: privately validate code and data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "api-key-tester": {
    "whatItIs": "API Key Tester Suite is a precision online calculator that performs code and data computations instantly. Unlike spreadsheet software or mobile apps that require installation and updates, this calculator works in any browser with no setup. All calculations happen locally on your device, so your financial or personal data never reaches any server. It is built for students, professionals, and anyone who needs quick, accurate code and data calculations.\n\n## Why Choose API Key Tester Suite?\n\nBrowser-based API credential validators for developers. Your key is sent directly from your browser to that provider's API to validate it; use a restricted or test key and rotate it after. Verify your OpenAI, Gemini, DeepSeek, Stripe, and other API keys instantly.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your code and data remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nAPI Key Tester Suite is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "One hub listing 40 provider-specific key validators, from OpenAI and Gemini to SendGrid and ZoomInfo",
      "Each card links straight to its own diagnostics page under /api-key-tester",
      "Cards pair the validator name with a short description so you can pick by provider",
      "Hovering a card reveals a Launch Validator action for quick navigation",
      "Scroll the three-column grid, spot your provider, and jump into its console",
      "An intro banner and paragraph explain the paste-and-probe workflow before you start"
    ],
    "howToUse": {
      "name": "How to calculate code and data with API Key Tester Suite",
      "steps": [
        {
          "name": "Prepare Your code and dat",
          "text": "Navigate to /api-key-tester on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your code and data. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your code and data. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed code and data directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "How many provider validators does the suite page link to?",
        "answer": "The hub grid lists 40 provider-specific key testers, from OpenAI and Gemini to SendGrid and ZoomInfo. Each card links to its own diagnostics page under /api-key-tester."
      },
      {
        "question": "Do all 40 provider pages behave the same way once opened?",
        "answer": "No. Five providers have hardwired probes (OpenAI, Gemini, Stripe, Groq and DeepSeek); the rest open on Custom Endpoint Address so you supply the URL and method yourself."
      },
      {
        "question": "How do I find the validator for a specific vendor like HubSpot or Twilio?",
        "answer": "Scroll the three-column grid or hover a card to reveal its Launch Validator action. Each card pairs the validator name with a short description so you can pick by provider."
      },
      {
        "question": "Does the suite page itself ever see the API keys I enter in the individual testers?",
        "answer": "No - this hub is only a directory. Keys are handled inside each provider's tester page, where they authenticate one verification request and are not stored."
      }
    ],
    "seoDescription": "Private API Key Tester Suite: privately calculate code and data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "apparent-power-converter": {
    "whatItIs": "Apparent Power Converter is a free online conversion tool that transforms web data from one format to another entirely within your browser. Unlike cloud-based converters that upload your files to remote servers, this tool runs on your own device, ensuring your data never leaves your computer. Whether you need to change file formats for compatibility, reduce file sizes for email attachments, or prepare assets for different platforms, this converter handles the task instantly without compromising quality.\n\n## Why Choose Apparent Power Converter?\n\nConvert between volt-amperes (VA), millivolt-amperes, and more instantly. Our free online tool is perfect for electrical engineers and technicians.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your web data remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nApparent Power Converter is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Converts apparent power between volt-amperes, the kilowatt-scale unit and mechanical horsepower",
      "Drop-down pair selects the input unit and the desired output unit",
      "Live result updates on every keystroke in the value field",
      "Copy button snapshots the result together with both unit labels",
      "Side list expresses the entered load in each of the three available units",
      "Reset returns the form to one volt-ampere in the first unit pair"
    ],
    "howToUse": {
      "name": "How to convert web data with Apparent Power Converter",
      "steps": [
        {
          "name": "Prepare Your web dat",
          "text": "Navigate to /apparent-power-converter on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your web data. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your web data. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed web data directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "Which apparent power units are available?",
        "answer": "Volt-amperes, the kilovolt-ampere scale where 1 unit equals 1000 VA, and mechanical horsepower, treated as roughly 745.7 VA."
      },
      {
        "question": "What does the Copy button put on the clipboard?",
        "answer": "A full expression with both unit labels — the value you entered, its unit, the converted figure and the target unit — ready to paste into notes."
      },
      {
        "question": "What does the side list under the result show?",
        "answer": "It expresses the entered load in all three units at once, with every figure shown next to its unit label so you can compare scale quickly."
      },
      {
        "question": "Is my load figure logged when I convert it?",
        "answer": "No — the figure is only used for the in-page arithmetic, and nothing is written to logs or sent over the network."
      }
    ],
    "seoDescription": "Private Apparent Power Converter: privately convert web data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "attio-api-key-tester": {
    "whatItIs": "Attio API Key Tester is a quality assurance tool that checks, validates, and tests your code and data for correctness and compliance. It operates as a fully client-side sandbox — your code and data never leaves your browser. This makes it suitable for validating sensitive data, proprietary code, or confidential documents without exposing them to third-party servers.\n\n## Why Choose Attio API Key Tester?\n\nTest your Attio API key with the records endpoint.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your code and data remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nAttio API Key Tester is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Check Attio workspace credentials before syncing CRM records from your scripts",
      "Targets the custom endpoint route, so you paste the exact Attio API URL to query",
      "The single key field is masked; the run button reports back in a diagnostic console",
      "Toggle between GET and POST depending on which Attio resource you are probing",
      "Failed calls print the HTTP status plus up to 160 characters of Attio's response",
      "An 8-second cutoff protects the console from endpoints that never reply"
    ],
    "howToUse": {
      "name": "How to validate code and data with Attio API Key Tester",
      "steps": [
        {
          "name": "Prepare Your code and dat",
          "text": "Navigate to /api-key-tester/attio on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your code and data. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your code and data. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed code and data directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "Is Attio's records endpoint hardwired into this tester?",
        "answer": "No. Attio loads on the Custom Endpoint Address option, so you paste the exact records, objects or other API URL you want to check and choose GET or POST."
      },
      {
        "question": "What appears in the console when an Attio call fails?",
        "answer": "The HTTP status code plus up to 160 characters of Attio's response. A request that gets no reply within 8 seconds is aborted and reported as a timeout."
      },
      {
        "question": "Can I check a key that only has read permissions?",
        "answer": "Yes, but the verdict depends on the URL you probe. A read-only key can still fail on an endpoint that requires write scope, so pick a URL that matches the permissions you expect."
      },
      {
        "question": "How is the Attio key I paste handled during a diagnostic run?",
        "answer": "It is attached to a single request aimed at the endpoint you type in, then left only in the form field; SopKit neither stores nor reuses it."
      }
    ],
    "seoDescription": "Private Attio API Key Tester: privately validate code and data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "brevo-api-key-tester": {
    "whatItIs": "Brevo API Key Tester is a quality assurance tool that checks, validates, and tests your code and data for correctness and compliance. It operates as a fully client-side sandbox — your code and data never leaves your browser. This makes it suitable for validating sensitive data, proprietary code, or confidential documents without exposing them to third-party servers.\n\n## Why Choose Brevo API Key Tester?\n\nTest your Brevo (Sendinblue) API key with the send email endpoint.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your code and data remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nBrevo API Key Tester is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Verify Brevo keys before leaning on them for campaigns or transactional sends",
      "Starts on the custom endpoint preset; supply whichever Brevo API URL you need probed",
      "Paste the key into a password-style field and fire the request from the console panel",
      "The custom request supports GET and POST and always signs with a Bearer header",
      "Reads HTTP 200/201 as a working credential and prints the numeric status below",
      "Non-success answers come back with the status code and a truncated error body"
    ],
    "howToUse": {
      "name": "How to validate code and data with Brevo API Key Tester",
      "steps": [
        {
          "name": "Prepare Your code and dat",
          "text": "Navigate to /api-key-tester/brevo on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your code and data. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your code and data. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed code and data directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "Does the Brevo tester automatically hit the send-email endpoint?",
        "answer": "Brevo is not a preset: the page opens on Custom Endpoint Address, so you paste whichever Brevo API URL you want probed and run the diagnostic against it."
      },
      {
        "question": "How does the tester authenticate the Brevo request?",
        "answer": "The key you paste is sent as an Authorization Bearer header on the GET or POST probe - the tester does not add Brevo's api-key header style."
      },
      {
        "question": "What counts as a passing result for a Brevo key?",
        "answer": "Only an HTTP 200 or 201 response shows the green valid-key state; any other status prints the code and a short server message instead."
      },
      {
        "question": "Does calling SopKit's Brevo tester expose my API key to anyone else?",
        "answer": "The key goes directly to the address in the endpoint field for one check and is not stored afterward; SopKit itself receives no copy of it."
      }
    ],
    "seoDescription": "Private Brevo API Key Tester: privately validate code and data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "charge-converter": {
    "whatItIs": "Charge Converter is a free online conversion tool that transforms web data from one format to another entirely within your browser. Unlike cloud-based converters that upload your files to remote servers, this tool runs on your own device, ensuring your data never leaves your computer. Whether you need to change file formats for compatibility, reduce file sizes for email attachments, or prepare assets for different platforms, this converter handles the task instantly without compromising quality.\n\n## Why Choose Charge Converter?\n\nConvert between coulombs, millicoulombs, and other electrical charge units instantly. Our free online tool provides quick and accurate physics base transformations.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your web data remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nCharge Converter is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Two-way conversion between coulombs and milliamp-hours at 3.7 volts",
      "Battery mAh values are treated as charge stored at a 3.7 V cell voltage",
      "Useful for comparing battery labels against physics charge figures",
      "Swap control flips coulomb-to-mAh into mAh-to-coulomb",
      "Result is echoed in the equivalents list with both unit labels attached",
      "Copy button records the full input = output expression"
    ],
    "howToUse": {
      "name": "How to convert web data with Charge Converter",
      "steps": [
        {
          "name": "Prepare Your web dat",
          "text": "Navigate to /charge-converter on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your web data. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your web data. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed web data directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "How does the converter arrive at 1 mAh equalling 13.32 coulombs?",
        "answer": "Milliamp-hours are treated as charge at a 3.7 V cell, so 1 mAh is 3.7 volts times 3.6 coulombs — the 13.32 factor the tool applies."
      },
      {
        "question": "Can I convert a battery rated at a different cell voltage?",
        "answer": "Only indirectly. The factor is fixed at 3.7 V, so a 3.6 V or 3.8 V cell rating needs its own adjustment first."
      },
      {
        "question": "When is this converter useful for battery labels?",
        "answer": "When you want to compare a battery's mAh label against a physics charge figure in coulombs, or the other way around, without doing the 3.7 V arithmetic."
      },
      {
        "question": "Is my battery capacity figure kept after conversion?",
        "answer": "No copy of it is stored — the value is only held in the page while you work and is discarded when you clear or reset the form."
      }
    ],
    "seoDescription": "Private Charge Converter: privately convert web data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "clearbit-api-key-tester": {
    "whatItIs": "Clearbit API Key Tester is a quality assurance tool that checks, validates, and tests your code and data for correctness and compliance. It operates as a fully client-side sandbox — your code and data never leaves your browser. This makes it suitable for validating sensitive data, proprietary code, or confidential documents without exposing them to third-party servers.\n\n## Why Choose Clearbit API Key Tester?\n\nTest your Clearbit API key with the company enrichment endpoint.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your code and data remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nClearbit API Key Tester is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Screen a Clearbit credential right after rotating it or changing plans",
      "Loads on Custom Endpoint Address so you can point it at any Clearbit API path",
      "Choose GET or POST, paste the key, and watch the diagnostic console resolve",
      "The probe authenticates with an Authorization Bearer header built from your key",
      "A 200 or 201 counts as valid; other codes surface the server's explanation text",
      "Hangs are cut off at 8 seconds with an explicit timeout message"
    ],
    "howToUse": {
      "name": "How to validate code and data with Clearbit API Key Tester",
      "steps": [
        {
          "name": "Prepare Your code and dat",
          "text": "Navigate to /api-key-tester/clearbit on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your code and data. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your code and data. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed code and data directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "Which URL should I probe to test a Clearbit key?",
        "answer": "Clearbit is not hardwired, so the endpoint is up to you: the Custom Endpoint Address option is selected on load, along with GET or POST as the method."
      },
      {
        "question": "My Clearbit request fails instantly - could the key still be valid?",
        "answer": "Yes. A blocked cross-origin request is reported with a CORS hint rather than an authorization failure, so check that branch of the console before assuming the credential is dead."
      },
      {
        "question": "How long is the timeout on a Clearbit diagnostic?",
        "answer": "Eight seconds. If the endpoint has not answered by then the request is aborted and the console reports a timeout instead of leaving the panel hanging."
      },
      {
        "question": "What does the tool do with my Clearbit key when I press Run Connection Diagnostics?",
        "answer": "It puts the key in one Authorization header bound for the URL you entered, and that request is the only place the value is used - nothing is saved."
      }
    ],
    "seoDescription": "Private Clearbit API Key Tester: privately validate code and data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "cohere-api-key-tester": {
    "whatItIs": "Cohere API Key Tester is a quality assurance tool that checks, validates, and tests your code and data for correctness and compliance. It operates as a fully client-side sandbox — your code and data never leaves your browser. This makes it suitable for validating sensitive data, proprietary code, or confidential documents without exposing them to third-party servers.\n\n## Why Choose Cohere API Key Tester?\n\nTest your Cohere API key with the generate endpoint.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your code and data remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nCohere API Key Tester is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Check Cohere platform keys before swapping model providers mid-project",
      "Because Cohere is not a preset here, the page opens on the custom endpoint option",
      "Drop the API URL into the endpoint field and the key into the masked input",
      "Requests go out as GET or POST with a Bearer authorization header",
      "200/201 marks the key valid; failures show the code plus a response snippet",
      "The console flags CORS blocking separately from an outright rejected key"
    ],
    "howToUse": {
      "name": "How to validate code and data with Cohere API Key Tester",
      "steps": [
        {
          "name": "Prepare Your code and dat",
          "text": "Navigate to /api-key-tester/cohere on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your code and data. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your code and data. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed code and data directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "Which Cohere endpoint does the page test by default?",
        "answer": "None - Cohere has no preset. The provider dropdown starts on Custom Endpoint Address, and you enter the Cohere API URL you want the probe to hit."
      },
      {
        "question": "Does the Cohere check need a model name or organization ID?",
        "answer": "No extra fields. The tester only takes an API URL and the key; any Cohere-specific parameters belong in the URL itself, since there is no query or body editor."
      },
      {
        "question": "Does the Cohere probe send a request body with POST?",
        "answer": "No. A POST is sent without a body - the request carries only the Authorization Bearer header built from your key - so use an endpoint that tolerates an empty payload."
      },
      {
        "question": "Is my Cohere key kept anywhere after the check finishes?",
        "answer": "No - it is used for a single request to the endpoint you specify and is never written to storage or a database by SopKit."
      }
    ],
    "seoDescription": "Private Cohere API Key Tester: privately validate code and data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "coresignal-api-key-tester": {
    "whatItIs": "Coresignal API Key Tester is a quality assurance tool that checks, validates, and tests your code and data for correctness and compliance. It operates as a fully client-side sandbox — your code and data never leaves your browser. This makes it suitable for validating sensitive data, proprietary code, or confidential documents without exposing them to third-party servers.\n\n## Why Choose Coresignal API Key Tester?\n\nTest your Coresignal API key with the companies endpoint.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your code and data remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nCoresignal API Key Tester is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Validate Coresignal data credentials before a batch pull starts failing halfway",
      "Dedicated to the custom flow: enter the Coresignal API URL and the key to test",
      "Masked key input keeps the credential off-screen while you type it",
      "Switch the probe between GET and POST; the Bearer header is added automatically",
      "A successful check reports HTTP 200 or 201 in the green Valid API Key panel",
      "Rejected calls show the numeric status and a 160-character slice of the reply"
    ],
    "howToUse": {
      "name": "How to validate code and data with Coresignal API Key Tester",
      "steps": [
        {
          "name": "Prepare Your code and dat",
          "text": "Navigate to /api-key-tester/coresignal on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your code and data. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your code and data. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed code and data directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "How do I check a Coresignal key when the companies endpoint is not preset?",
        "answer": "The tester opens in custom mode: enter the Coresignal API URL you use, paste the key into the masked field and run the diagnostic."
      },
      {
        "question": "What does the green valid-key banner actually confirm?",
        "answer": "That the URL you probed answered 200 or 201 with your key attached. It confirms authorization for that request, not that every Coresignal scope on the key works."
      },
      {
        "question": "How long does the Coresignal probe wait before giving up?",
        "answer": "Eight seconds, after which the request is aborted and the console reports a connection timeout with no status code recorded."
      },
      {
        "question": "Where is my Coresignal key sent while the diagnostics run?",
        "answer": "Straight to the endpoint URL you provide, in a single request; the value stays out of any SopKit storage afterward."
      }
    ],
    "seoDescription": "Private Coresignal API Key Tester: privately validate code and data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "crunchbase-api-key-tester": {
    "whatItIs": "Crunchbase API Key Tester is a quality assurance tool that checks, validates, and tests your code and data for correctness and compliance. It operates as a fully client-side sandbox — your code and data never leaves your browser. This makes it suitable for validating sensitive data, proprietary code, or confidential documents without exposing them to third-party servers.\n\n## Why Choose Crunchbase API Key Tester?\n\nTest your Crunchbase API key with the organizations endpoint.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your code and data remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nCrunchbase API Key Tester is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Test Crunchbase API access before funding dashboards go live on that key",
      "The endpoint field is yours to fill since the page defaults to Custom Endpoint Address",
      "Paste the key, pick GET or POST, and read the result in the diagnostic console",
      "The request is signed with your key as a Bearer token",
      "HTTP 200/201 proves the credential; anything else prints the code and a body excerpt",
      "Eight seconds is the hard limit before the request is abandoned"
    ],
    "howToUse": {
      "name": "How to validate code and data with Crunchbase API Key Tester",
      "steps": [
        {
          "name": "Prepare Your code and dat",
          "text": "Navigate to /api-key-tester/crunchbase on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your code and data. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your code and data. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed code and data directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "Does Crunchbase get its organizations endpoint probed automatically?",
        "answer": "No - the page starts on Custom Endpoint Address because Crunchbase is not preset. You decide which Crunchbase API URL the Bearer-authenticated GET or POST hits."
      },
      {
        "question": "Can a valid but rate-limited Crunchbase key still fail the check?",
        "answer": "Yes: any status outside 200 or 201 shows as a failure, so an HTTP 429 or 403 is reported with its code and message even if the key itself is genuine."
      },
      {
        "question": "How long before an unanswered Crunchbase request is abandoned?",
        "answer": "Eight seconds. Requests that exceed it are aborted and reported as timeouts rather than being left to run."
      },
      {
        "question": "Does SopKit log the Crunchbase key I test on this page?",
        "answer": "No logging happens - the key is used for one request to the URL you enter and SopKit does not persist it afterward."
      }
    ],
    "seoDescription": "Private Crunchbase API Key Tester: privately validate code and data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "data-anonymization-report-generator": {
    "whatItIs": "Data Anonymization Report Generator is a creative online tool that helps you generate files instantly. Unlike SaaS platforms that require accounts, subscriptions, or data collection, this generator processes everything on your device. It is designed for content creators, marketers, students, and professionals who need quick, high-quality files without compromising their privacy or spending money on premium tools.\n\n## Why Choose Data Anonymization Report Generator?\n\nGenerate data anonymization reports for GDPR Article 25 compliance. Document anonymization techniques and risk assessments.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your files remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nData Anonymization Report Generator is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Enter an organization and industry, then toggle six anonymization techniques",
      "Techniques: pseudonymization, aggregation, encryption, generalization, masking, noise addition",
      "Inventory table maps each chosen method onto customer, analytics and transaction rows",
      "Report is framed around GDPR Article 25 data protection by design",
      "Contains fixed re-identification risk, compliance checklist and review sections",
      "Markdown output copies cleanly into a document for legal review"
    ],
    "howToUse": {
      "name": "How to generate files with Data Anonymization Report Generator",
      "steps": [
        {
          "name": "Prepare Your file",
          "text": "Navigate to /data-anonymization-report-generator on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your files. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your files. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed files directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "Does it anonymize my dataset or just document the techniques?",
        "answer": "It documents. You toggle the techniques you rely on, such as pseudonymization, generalization, masking or noise addition, and get a report; the data itself is never transformed here."
      },
      {
        "question": "What does the inventory table in the report show?",
        "answer": "It maps each chosen method onto customer, analytics and transaction rows, giving reviewers a per-dataset view of where each technique is claimed to apply."
      },
      {
        "question": "Is the risk assessment section calculated from my inputs?",
        "answer": "No. The re-identification risk, compliance checklist and review sections are fixed text framed around GDPR Article 25, so adapt them to your real processing before filing."
      },
      {
        "question": "Is this report a real compliance certification?",
        "answer": "It is a documentation template assembled from your inputs, not an audit — the risk rating and checklist are fixed text you should adapt. The organization details you type only fill slots in the Markdown on this page."
      }
    ],
    "seoDescription": "Private Data Anonymization Report: privately generate files entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "data-axle-api-key-tester": {
    "whatItIs": "Data Axle API Key Tester is a quality assurance tool that checks, validates, and tests your code and data for correctness and compliance. It operates as a fully client-side sandbox — your code and data never leaves your browser. This makes it suitable for validating sensitive data, proprietary code, or confidential documents without exposing them to third-party servers.\n\n## Why Choose Data Axle API Key Tester?\n\nTest your Data Axle API key with the business lookup endpoint.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your code and data remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nData Axle API Key Tester is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Confirm Data Axle credentials work before people or business lookups depend on them",
      "Opens on the Custom Endpoint Address option so you choose the exact API URL to hit",
      "The key goes into a masked field; the console reports idle, connecting, then a verdict",
      "Try the request as GET or POST, whichever matches the Data Axle resource you need",
      "Only 200/201 responses earn the valid-key banner; others relay the failure detail",
      "The probe self-aborts at 8 seconds so dead endpoints do not stall the panel"
    ],
    "howToUse": {
      "name": "How to validate code and data with Data Axle API Key Tester",
      "steps": [
        {
          "name": "Prepare Your code and dat",
          "text": "Navigate to /api-key-tester/data-axle on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your code and data. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your code and data. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed code and data directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "Which endpoint does the Data Axle page probe by default?",
        "answer": "Custom Endpoint Address - Data Axle has no hardwired preset, so you enter the exact API URL you want tested before running diagnostics."
      },
      {
        "question": "What happens with a Data Axle key that has expired?",
        "answer": "The endpoint typically answers 401 or 403, which lands in the failure card with the numeric status and a short server message - only 200 or 201 counts as valid."
      },
      {
        "question": "Can I run the Data Axle check as a POST?",
        "answer": "Yes. The custom probe supports GET and POST; both send your key as an Authorization Bearer header, and neither sends a request body."
      },
      {
        "question": "After the Data Axle check, does anything about my key linger?",
        "answer": "Nothing lingers on SopKit's side: the key rides one request to the endpoint you supplied, and no copy is kept or shared."
      }
    ],
    "seoDescription": "Private Data Axle API Key Tester: privately validate code and data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "datanyze-api-key-tester": {
    "whatItIs": "Datanyze API Key Tester is a quality assurance tool that checks, validates, and tests your code and data for correctness and compliance. It operates as a fully client-side sandbox — your code and data never leaves your browser. This makes it suitable for validating sensitive data, proprietary code, or confidential documents without exposing them to third-party servers.\n\n## Why Choose Datanyze API Key Tester?\n\nTest your Datanyze API key with the companies endpoint.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your code and data remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nDatanyze API Key Tester is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Check Datanyze prospecting credentials before enriching another lead list",
      "The default is the custom endpoint option - name the Datanyze API URL you want probed",
      "Input stays masked and the diagnostic console narrates each phase of the call",
      "GET and POST are both on offer for the custom request",
      "An HTTP 200 or 201 lands as valid; other statuses include a trimmed server message",
      "Cross-origin rejections are called out with a CORS hint in the console"
    ],
    "howToUse": {
      "name": "How to validate code and data with Datanyze API Key Tester",
      "steps": [
        {
          "name": "Prepare Your code and dat",
          "text": "Navigate to /api-key-tester/datanyze on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your code and data. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your code and data. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed code and data directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "Does Datanyze's companies endpoint run by default?",
        "answer": "No. Datanyze is one of the custom-only providers: the dropdown starts on Custom Endpoint Address and the URL field is yours to fill."
      },
      {
        "question": "How is the Datanyze key transmitted?",
        "answer": "As an Authorization Bearer header on a GET or POST request issued straight to the Datanyze URL you provided. SopKit servers are not involved."
      },
      {
        "question": "What happens when the Datanyze endpoint rejects a browser request?",
        "answer": "The console separates failure types: an authorization rejection shows the status code and reply text, while a cross-origin block is called out with a CORS hint."
      },
      {
        "question": "What happens to the Datanyze key that passes through this page?",
        "answer": "It is spent on one verification request against the URL you specify and is not retained by SopKit once the response comes back."
      }
    ],
    "seoDescription": "Private Datanyze API Key Tester: privately validate code and data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "deepseek-api-key-tester": {
    "whatItIs": "DeepSeek API Key Tester is a quality assurance tool that checks, validates, and tests your code and data for correctness and compliance. It operates as a fully client-side sandbox — your code and data never leaves your browser. This makes it suitable for validating sensitive data, proprietary code, or confidential documents without exposing them to third-party servers.\n\n## Why Choose DeepSeek API Key Tester?\n\nTest your DeepSeek API key with the chat completions endpoint.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your code and data remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nDeepSeek API Key Tester is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Probes the DeepSeek models endpoint at api.deepseek.com/models with Bearer auth",
      "The DeepSeek preset is preloaded, so a key can be checked right after pasting",
      "Distinguishes authorized keys via 200/201 responses from refused ones",
      "Renders DeepSeek's error message excerpt when the credential is declined",
      "Uses the same 8-second abort window as every other validator in the suite",
      "Notes a possible CORS restriction when the reply cannot be read"
    ],
    "howToUse": {
      "name": "How to validate code and data with DeepSeek API Key Tester",
      "steps": [
        {
          "name": "Prepare Your code and dat",
          "text": "Navigate to /api-key-tester/deepseek on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your code and data. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your code and data. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed code and data directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "Which DeepSeek endpoint does the preset probe?",
        "answer": "The DeepSeek preset sends a GET to https://api.deepseek.com/models with your key in an Authorization Bearer header, so no URL typing is needed."
      },
      {
        "question": "Does the DeepSeek test check balance or quota as well?",
        "answer": "No - it verifies authorization against the models listing only. Billing state and per-model access limits are not part of the verdict."
      },
      {
        "question": "How quickly can I check a DeepSeek key?",
        "answer": "Paste the key and run the diagnostics: the preset is preloaded, a 200 or 201 response validates it, and a refusal shows DeepSeek's error text in a short excerpt."
      },
      {
        "question": "Is my DeepSeek key stored after the models check completes?",
        "answer": "No - it is sent once to api.deepseek.com/models in the request header and is not stored by SopKit."
      }
    ],
    "seoDescription": "Private DeepSeek API Key Tester: privately validate code and data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "demandbase-api-key-tester": {
    "whatItIs": "Demandbase API Key Tester is a quality assurance tool that checks, validates, and tests your code and data for correctness and compliance. It operates as a fully client-side sandbox — your code and data never leaves your browser. This makes it suitable for validating sensitive data, proprietary code, or confidential documents without exposing them to third-party servers.\n\n## Why Choose Demandbase API Key Tester?\n\nTest your Demandbase API key with the accounts endpoint.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your code and data remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nDemandbase API Key Tester is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Verify Demandbase integration keys before ABM automations start leaning on them",
      "Loads in custom mode, so the probe URL is entirely under your control",
      "The credential sits in a password-masked input until you launch diagnostics",
      "Choose GET or POST; the Authorization Bearer header is added for you",
      "Success means 200 or 201 - every rejection shows the HTTP code and reply excerpt",
      "Slow endpoints are abandoned after 8 seconds and reported as timeouts"
    ],
    "howToUse": {
      "name": "How to validate code and data with Demandbase API Key Tester",
      "steps": [
        {
          "name": "Prepare Your code and dat",
          "text": "Navigate to /api-key-tester/demandbase on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your code and data. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your code and data. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed code and data directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "Is Demandbase one of the preset providers?",
        "answer": "No - it loads in custom mode, with the probe URL entirely under your control. Provide the Demandbase API route you want checked."
      },
      {
        "question": "Which method should I choose for a Demandbase check?",
        "answer": "Whichever the resource expects: the selector covers GET and POST, and the Authorization Bearer header is added automatically either way."
      },
      {
        "question": "Why might a Demandbase test never complete?",
        "answer": "An endpoint that holds the connection open. Those requests are abandoned after 8 seconds and reported as timeouts rather than waiting indefinitely."
      },
      {
        "question": "Is the Demandbase key I paste visible to SopKit at any point?",
        "answer": "Not through this tool - your browser sends the key directly to the endpoint you typed for a single call, and SopKit stores nothing."
      }
    ],
    "seoDescription": "Private Demandbase API Key Tester: privately validate code and data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "enrich-api-key-tester": {
    "whatItIs": "Enrich API Key Tester is a quality assurance tool that checks, validates, and tests your code and data for correctness and compliance. It operates as a fully client-side sandbox — your code and data never leaves your browser. This makes it suitable for validating sensitive data, proprietary code, or confidential documents without exposing them to third-party servers.\n\n## Why Choose Enrich API Key Tester?\n\nTest your Enrich API key with the person enrichment endpoint.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your code and data remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nEnrich API Key Tester is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Spot a dead Enrich key before your enrichment queue starts erroring out",
      "Since Enrich has no preset, the tester opens on the custom endpoint selection",
      "Fill in the API URL, paste the key, and run connection diagnostics",
      "Send it as GET or POST - both are supported for custom probes",
      "The key travels as a Bearer token; the console reports pass or fail with codes",
      "Failure panels quote up to 160 characters of what the server sent back"
    ],
    "howToUse": {
      "name": "How to validate code and data with Enrich API Key Tester",
      "steps": [
        {
          "name": "Prepare Your code and dat",
          "text": "Navigate to /api-key-tester/enrich on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your code and data. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your code and data. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed code and data directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "What do I need before testing an Enrich key here?",
        "answer": "Two things: the API URL to probe and the key itself. Enrich has no preset, so the custom endpoint selection is waiting when the page opens."
      },
      {
        "question": "What does a failed Enrich check show?",
        "answer": "The failure panel quotes up to 160 characters of whatever the server returned, alongside the HTTP status code, so you can tell a bad key from a bad URL."
      },
      {
        "question": "Does the Enrich tester call any SopKit server?",
        "answer": "No - the request leaves your machine directly for the Enrich URL, SopKit is not in the path, and the key is held only on the page while you use it."
      },
      {
        "question": "How long does the Enrich key stay around after I test it?",
        "answer": "It remains only in the page's form state while you are here, and the single request it belongs to is the only place it is used; nothing is stored server-side."
      }
    ],
    "seoDescription": "Private Enrich API Key Tester: privately validate code and data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "excuse-generator": {
    "whatItIs": "Excuse Generator is a creative online tool that helps you generate content instantly. Unlike SaaS platforms that require accounts, subscriptions, or data collection, this generator processes everything on your device. It is designed for content creators, marketers, students, and professionals who need quick, high-quality content without compromising their privacy or spending money on premium tools.\n\n## Why Choose Excuse Generator?\n\nGenerate creative excuses for any situation.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your content remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nExcuse Generator is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Spawns three fresh excuses per click from a broad grab-bag of mishaps",
      "Templates cover pet chaos, appliance breakdowns, traffic jams, and family emergencies",
      "The who, what, and where slots reshuffle with every generation",
      "Tone swings from plausibly mundane to deliberately silly",
      "Click an excuse to copy that line, or collect all three at once"
    ],
    "howToUse": {
      "name": "How to generate content with Excuse Generator",
      "steps": [
        {
          "name": "Prepare Your conten",
          "text": "Navigate to /excuse-generator on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your content. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your content. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed content directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "How many excuses does one click produce?",
        "answer": "Three fresh excuses appear per click from a broad grab-bag of mishaps. Click an excuse to copy that line, or collect all three at once."
      },
      {
        "question": "What kinds of situations do the excuse templates cover?",
        "answer": "Templates cover pet chaos, appliance breakdowns, traffic jams, and family emergencies. The who, what, and where slots reshuffle with every generation."
      },
      {
        "question": "Is the excuse tone always serious?",
        "answer": "No, the tone swings from plausibly mundane to deliberately silly. That range suits everything from polite declines to party prompts."
      },
      {
        "question": "Is my excuse list visible to anyone but me?",
        "answer": "Excuses are mixed in your browser from built-in phrase lists, so the results stay on your screen and disappear when the page closes."
      }
    ],
    "seoDescription": "Private Excuse: privately generate content entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "fake-chat-generator": {
    "whatItIs": "Fake Chat Generator is a mock conversation screenshot generator designed for content creators, meme makers, marketers, and video editors. The tool lets you craft realistic messaging mockups resembling popular platforms like WhatsApp, iMessage, and Instagram Direct Messages, allowing full control over sender names, profile avatars, timestamp labels, message bubbles, read receipts, and battery/status bar indicators.\n\n## Create Mockups for Memes & Content Creation\n\nMock chat conversations are widely used in storytelling, video shorts, social media memes, and promotional video mockups. Fake Chat Generator gives you total visual control over the messaging interface so you can build believable multi-person dialogues without relying on complex graphic design software.\n\n## Features & Customization Options\n\n- **Multi-Platform Visual Themes**: Switch between iOS iMessage dark/light themes and Android messaging layouts.\n- **Custom Participant Controls**: Set separate sender and recipient names, avatar images, and verified badges.\n- **Detailed Message Statuses**: Add timestamps, single checkmarks, double blue ticks, and delivery status indicators.\n- **Export Options**: Render and download high-resolution PNG screenshots instantly.",
    "features": [
      "Rebuild WhatsApp, iMessage, or Telegram threads with faithful colors, headers, and bubble shapes",
      "Compose messages as either side of the chat, each stamped with an automatic timestamp",
      "Add or delete individual messages to shape the storyline before capturing",
      "Set the contact name used in the header and bubble labels",
      "A live phone mockup updates as you type so the final image holds no surprises",
      "Download the finished thread as a PNG screenshot named after the contact"
    ],
    "howToUse": {
      "name": "How to create a fake chat screenshot mockup",
      "steps": [
        {
          "name": "Set Contact Info",
          "text": "Enter the profile name and upload an avatar image for the chat contact."
        },
        {
          "name": "Add Messages",
          "text": "Type out dialogue entries, choosing whether each message is sent or received."
        },
        {
          "name": "Customize Status Indicators",
          "text": "Set delivery status (read/sent) and adjust battery or time settings."
        },
        {
          "name": "Download Screenshot",
          "text": "Click Download Image to export a crisp PNG of your simulated conversation."
        }
      ]
    },
    "faqs": [
      {
        "question": "Can I download the generated chat as an image?",
        "answer": "Yes, you can export your simulated conversation mockup as a high-resolution PNG image ready for social media or video editing."
      },
      {
        "question": "Are my message inputs saved on any server?",
        "answer": "No, all chat generation happens locally within your browser canvas. No message text or uploaded profile photos are stored."
      },
      {
        "question": "What chat platforms can I simulate?",
        "answer": "The generator supports clean mockups resembling standard iMessage (iOS) and Android messaging app layouts."
      },
      {
        "question": "Do the contact name and messages in my fake thread get uploaded?",
        "answer": "The conversation is rendered in your browser and saving the screenshot happens on your device too, so no names, messages, or images are sent to SopKit or anyone else."
      }
    ],
    "seoDescription": "Free Fake Chat Generator online: create realistic iMessage and WhatsApp chat mockups for memes and video shorts. 100% local browser execution, no download needed."
  },
  "freshdesk-api-key-tester": {
    "whatItIs": "Freshdesk API Key Tester is a quality assurance tool that checks, validates, and tests your code and data for correctness and compliance. It operates as a fully client-side sandbox — your code and data never leaves your browser. This makes it suitable for validating sensitive data, proprietary code, or confidential documents without exposing them to third-party servers.\n\n## Why Choose Freshdesk API Key Tester?\n\nTest your Freshdesk API key with the tickets endpoint.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your code and data remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nFreshdesk API Key Tester is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Validate Freshdesk support credentials ahead of ticket-automation rollouts",
      "Defaults to the custom endpoint preset, letting you choose any Freshdesk API path",
      "Paste the key into the masked input and trigger the probe from the run button",
      "The method switch covers both GET and POST requests",
      "A 200 or 201 earns the valid-key treatment; other codes print status details",
      "Requests that exceed 8 seconds are reported as connection timeouts"
    ],
    "howToUse": {
      "name": "How to validate code and data with Freshdesk API Key Tester",
      "steps": [
        {
          "name": "Prepare Your code and dat",
          "text": "Navigate to /api-key-tester/freshdesk on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your code and data. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your code and data. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed code and data directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "Can I point the Freshdesk check at any API path?",
        "answer": "Yes - the page defaults to the custom endpoint preset, so you can probe tickets, contacts or any other Freshdesk path you choose rather than a fixed URL."
      },
      {
        "question": "Is a 401 the only possible failure for a Freshdesk key?",
        "answer": "No - any response other than 200 or 201 fails the check and prints the status. A 403, 429 or even a 500 from the endpoint all land in the failure card."
      },
      {
        "question": "How long is the Freshdesk credential kept after I run a check?",
        "answer": "It stays in the masked field's page state until the tab is reloaded or closed; it is never written to storage, so a refresh clears it."
      },
      {
        "question": "Does testing a Freshdesk key here leave anything behind on SopKit?",
        "answer": "No record is created - the key is sent to your chosen endpoint for one request and is not stored, logged, or reused by SopKit."
      }
    ],
    "seoDescription": "Private Freshdesk API Key Tester: privately validate code and data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "fullcontact-api-key-tester": {
    "whatItIs": "FullContact API Key Tester is a quality assurance tool that checks, validates, and tests your code and data for correctness and compliance. It operates as a fully client-side sandbox — your code and data never leaves your browser. This makes it suitable for validating sensitive data, proprietary code, or confidential documents without exposing them to third-party servers.\n\n## Why Choose FullContact API Key Tester?\n\nTest your FullContact API key with the person enrichment endpoint.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your code and data remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nFullContact API Key Tester is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Check FullContact identity-resolution keys before scheduled batch jobs run",
      "The page opens in custom endpoint mode, right where enrichment integrations end up",
      "Key entry is masked, and the console shows connecting, success, or failure states",
      "Probes can be issued as GET or POST with a Bearer header taken from your key",
      "HTTP 200/201 marks the key authorized; anything else arrives with the raw status",
      "A stalled request is cancelled at the 8-second mark with a clear message"
    ],
    "howToUse": {
      "name": "How to validate code and data with FullContact API Key Tester",
      "steps": [
        {
          "name": "Prepare Your code and dat",
          "text": "Navigate to /api-key-tester/fullcontact on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your code and data. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your code and data. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed code and data directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "Which FullContact endpoint does the tester use if I do not specify one?",
        "answer": "None - an empty URL cannot be probed, and the tool asks you to supply a valid test endpoint. FullContact opens in custom mode because it has no preset."
      },
      {
        "question": "How does the tester decide a FullContact key is authorized?",
        "answer": "Purely by the HTTP reply: 200 or 201 marks the key valid and prints the code, while every other status is a failure with a response excerpt."
      },
      {
        "question": "Can I test a FullContact key while batch jobs are queued?",
        "answer": "Yes, but the probe is a single request to the endpoint you name. It does not inspect queue state, subscription tier or remaining credits."
      },
      {
        "question": "What is done with the FullContact key during the diagnostic call?",
        "answer": "It authorizes one request to the endpoint you name and nothing more; SopKit does not retain, expose, or recycle it afterward."
      }
    ],
    "seoDescription": "Private FullContact API Key Tester: privately validate code and data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "gemini-watermark-remover": {
    "whatItIs": "Gemini Watermark Remover is a precision online calculator that performs images computations instantly. Unlike spreadsheet software or mobile apps that require installation and updates, this calculator works in any browser with no setup. All calculations happen locally on your device, so your financial or personal data never reaches any server. It is built for students, professionals, and anyone who needs quick, accurate images calculations.\n\n## Why Choose Gemini Watermark Remover?\n\nRemove the Google Gemini AI logo and watermarks from your images online. Process browser-based inside your browser for complete privacy.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your images remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nGemini Watermark Remover is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Highlight a Gemini badge with an adjustable 5–100 px brush or eraser",
      "Auto-Mask Logo preset targets the bottom-right 15% × 12% corner area",
      "Smart Crop removes the bottom 8% strip where Gemini stamps branding",
      "Run up to 60 inpainting passes to blend the masked region back in",
      "Step backwards through the last 10 undo states while refining a mask",
      "Save the repaired picture as a PNG, with a 20 MB limit per file"
    ],
    "howToUse": {
      "name": "How to calculate images with Gemini Watermark Remover",
      "steps": [
        {
          "name": "Prepare Your image",
          "text": "Navigate to /gemini-watermark-remover on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your images. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your images. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed images directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "How do I mask the Gemini badge on a generated image?",
        "answer": "Highlight the badge with the adjustable 5 to 100 pixel brush or eraser, or use the Auto-Mask Logo preset that targets the bottom-right 15 by 12 percent corner area."
      },
      {
        "question": "What does the Smart Crop option remove?",
        "answer": "Smart Crop removes the bottom 8 percent strip where Gemini stamps its branding, an alternative to painting the mark out by hand."
      },
      {
        "question": "What are the size limits and output format for repairs?",
        "answer": "The inpainting can run up to 60 passes, files are supported up to 20 MB, and the repaired picture saves as a PNG."
      },
      {
        "question": "Does the inpainting engine send my picture to a server?",
        "answer": "No — the masking, smart crop and inpainting passes all execute in your browser tab, so the photo stays on your own machine from start to finish."
      }
    ],
    "seoDescription": "Private Gemini Watermark Remover: privately calculate images entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "google-gemini-api-key-tester": {
    "whatItIs": "Google Gemini API Key Tester is a precision online calculator that performs code and data computations instantly. Unlike spreadsheet software or mobile apps that require installation and updates, this calculator works in any browser with no setup. All calculations happen locally on your device, so your financial or personal data never reaches any server. It is built for students, professionals, and anyone who needs quick, accurate code and data calculations.\n\n## Why Choose Google Gemini API Key Tester?\n\nTest your Google Gemini API key with the generateContent endpoint.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your code and data remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nGoogle Gemini API Key Tester is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Checks keys against Google's generativelanguage.googleapis.com v1beta models listing",
      "The Gemini preset is preloaded, so pasting a key and running the test is the whole job",
      "Sends the key as a key= query parameter, the style Google's endpoints expect",
      "200 or 201 responses confirm the credential; the console states the exact status",
      "Google's error text is shown as a short excerpt when access is denied",
      "The call is aborted after 8 seconds if the API never responds"
    ],
    "howToUse": {
      "name": "How to calculate code and data with Google Gemini API Key Tester",
      "steps": [
        {
          "name": "Prepare Your code and dat",
          "text": "Navigate to /api-key-tester/google-gemini on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your code and data. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your code and data. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed code and data directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "How does the Gemini preset authenticate differently from the other presets?",
        "answer": "Instead of an Authorization header, the key travels as a key= query parameter on Google's generativelanguage.googleapis.com v1beta models URL - the style Google's endpoints expect."
      },
      {
        "question": "What exactly does the Gemini check confirm?",
        "answer": "That Google's models listing answered 200 or 201 for your key. Access is decided by the HTTP status, and Google's error text appears as a short excerpt if it is denied."
      },
      {
        "question": "Does the Gemini tester ask me to paste a project ID too?",
        "answer": "No - one masked field takes the API key. The project association is carried by the key itself, and the probe URL is fixed by the preset."
      },
      {
        "question": "Where does my Gemini key go when this tester checks it?",
        "answer": "It is appended to one request to Google's generativelanguage endpoint, and SopKit keeps no record of the key afterward."
      }
    ],
    "seoDescription": "Private Google Gemini API Key Tester: privately calculate code and data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "groq-api-key-tester": {
    "whatItIs": "Groq API Key Tester is a quality assurance tool that checks, validates, and tests your code and data for correctness and compliance. It operates as a fully client-side sandbox — your code and data never leaves your browser. This makes it suitable for validating sensitive data, proprietary code, or confidential documents without exposing them to third-party servers.\n\n## Why Choose Groq API Key Tester?\n\nTest your Groq API key with the chat completions endpoint.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your code and data remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nGroq API Key Tester is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Probes Groq's OpenAI-compatible models listing at api.groq.com/openai/v1/models",
      "The Groq preset is preloaded, so no URL typing is needed to test a key",
      "Authorization uses a Bearer header containing the pasted key",
      "200/201 counts as valid; refusals return the code and part of Groq's message",
      "Cuts the request at 8 seconds rather than waiting indefinitely",
      "The console separates success, authorization failure, timeout, and CORS trouble"
    ],
    "howToUse": {
      "name": "How to validate code and data with Groq API Key Tester",
      "steps": [
        {
          "name": "Prepare Your code and dat",
          "text": "Navigate to /api-key-tester/groq on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your code and data. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your code and data. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed code and data directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "Which Groq URL does the preset hit?",
        "answer": "https://api.groq.com/openai/v1/models - Groq's OpenAI-compatible models listing - with your key sent as an Authorization Bearer header."
      },
      {
        "question": "What makes the Groq probe different from the custom-endpoint flow?",
        "answer": "The Groq preset needs no configuration: paste a key and run it. The console still sorts results into success, authorization failure, timeout and CORS trouble states."
      },
      {
        "question": "Can I use the Groq preset to test a key from another OpenAI-compatible provider?",
        "answer": "The preset points specifically at api.groq.com, so no - switch the dropdown to Custom Endpoint Address for any other host."
      },
      {
        "question": "Does SopKit receive the Groq key I paste during a test?",
        "answer": "The request goes straight from your browser to api.groq.com with the key in the header, and SopKit keeps no copy."
      }
    ],
    "seoDescription": "Private Groq API Key Tester: privately validate code and data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "hg-insights-api-key-tester": {
    "whatItIs": "HG Insights API Key Tester is a quality assurance tool that checks, validates, and tests your code and data for correctness and compliance. It operates as a fully client-side sandbox — your code and data never leaves your browser. This makes it suitable for validating sensitive data, proprietary code, or confidential documents without exposing them to third-party servers.\n\n## Why Choose HG Insights API Key Tester?\n\nTest your HG Insights API key with the companies endpoint.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your code and data remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nHG Insights API Key Tester is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Check HG Insights intent-data credentials before report schedules depend on them",
      "No hardwired endpoint exists for HG Insights, so the custom option is preselected",
      "Enter the exact API URL, paste the key into the hidden field, and run diagnostics",
      "The probe supports GET and POST and attaches a Bearer credential automatically",
      "A valid verdict requires 200 or 201; other results expose the server's response",
      "Anything slower than 8 seconds triggers the timeout branch"
    ],
    "howToUse": {
      "name": "How to validate code and data with HG Insights API Key Tester",
      "steps": [
        {
          "name": "Prepare Your code and dat",
          "text": "Navigate to /api-key-tester/hg-insights on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your code and data. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your code and data. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed code and data directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "Does HG Insights have a built-in endpoint in this tester?",
        "answer": "No. There is no hardwired endpoint for HG Insights, so the custom option is preselected and you supply the exact API URL to check."
      },
      {
        "question": "How should I interpret a pass on an HG Insights URL I chose?",
        "answer": "As authorization for that one request: HTTP 200 or 201 means the URL answered with your key attached. It does not audit every scope the credential may hold."
      },
      {
        "question": "What happens if the HG Insights host never replies?",
        "answer": "The request is cut off at the 8-second mark and the console reports a timeout, keeping the panel responsive instead of waiting on a dead host."
      },
      {
        "question": "Is my HG Insights key retained by SopKit after a verification run?",
        "answer": "No - the key is used solely for the one request you trigger against your chosen endpoint, and no copy is retained."
      }
    ],
    "seoDescription": "Private HG Insights API Key Tester: privately validate code and data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "html-minifier": {
    whatItIs: `HTML Minifier is a frontend performance utility that compresses HTML documents by stripping unnecessary comments, consolidating whitespace, and eliminating inter-tag spacing. By reducing the overall document size, minified HTML speeds up Time to First Byte (TTFB), lowers network payload weight, and improves Google Core Web Vitals scores without altering the rendered visual layout.`,
    features: [
      `Strips HTML comments (<!-- ... -->) automatically to remove non-essential developer notes`,
      `Collapses redundant whitespace and line breaks across HTML elements`,
      `Eliminates extraneous whitespace between adjacent tags for a compact markup footprint`,
      `Real-time compression metrics displaying original byte size, minified size, and percentage reduction`,
      `One-click clipboard copy and .html file export for seamless deployment into production`,
      `browser-based compression safe for private templates and proprietary source code`,
    ],
    howToUse: {
      name: `How to minify HTML code online`,
      steps: [
        { name: `Paste HTML Markup`, text: `Insert your raw or template HTML code into the input panel.` },
        { name: `Automatic Compression`, text: `The tool instantly strips comments and compacts whitespace as you type.` },
        { name: `Inspect Size Savings`, text: `Check the reduction summary showing byte savings and compression percentage.` },
        { name: `Copy or Download`, text: `Copy the minified HTML string or download the compressed .html file.` },
      ],
    },
    faqs: [
      { question: `Does HTML minification break inline scripts or styles?`, answer: `The minifier collapses whitespace safely while preserving the syntax of embedded <script> and <style> blocks.` },
      { question: `Why is HTML minification important for SEO?`, answer: `Reducing HTML document size accelerates page loading times, directly benefiting Core Web Vitals (such as LCP) which search engines evaluate in rankings.` },
      { question: `Can I unminify the HTML later?`, answer: `Yes. You can reformat the minified HTML markup using standard IDE formatters like Prettier or VS Code at any time.` },
      { question: `Will minification remove conditional comments?`, answer: `Standard HTML comment blocks are stripped. If you require legacy conditional comments, verify them before deploying to production.` },
      { question: `Is my HTML code uploaded to an external server?`, answer: `No. All parsing and regex transformations occur locally in your browser with zero network requests.` },
    ],
    seoDescription: `Free online HTML minifier to compress markup, remove comments, and reduce file size for faster page speeds. privacy-focused and client-side.`,
  },
  "hubspot-api-key-tester": {
    "whatItIs": "HubSpot API Key Tester is a quality assurance tool that checks, validates, and tests your code and data for correctness and compliance. It operates as a fully client-side sandbox — your code and data never leaves your browser. This makes it suitable for validating sensitive data, proprietary code, or confidential documents without exposing them to third-party servers.\n\n## Why Choose HubSpot API Key Tester?\n\nTest your HubSpot API key with the contacts endpoint.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your code and data remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nHubSpot API Key Tester is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Verify HubSpot access keys before contact syncs or workflows go live",
      "The provider dropdown starts on Custom Endpoint Address for this page",
      "Type the key into a masked field and watch the console walk through connecting to verdict",
      "Pick GET or POST for the probe; the Bearer header is added from your key",
      "200 or 201 proves access; failures print the code plus a snippet of the response",
      "The request is dropped after 8 seconds if the endpoint does not answer"
    ],
    "howToUse": {
      "name": "How to validate code and data with HubSpot API Key Tester",
      "steps": [
        {
          "name": "Prepare Your code and dat",
          "text": "Navigate to /api-key-tester/hubspot on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your code and data. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your code and data. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed code and data directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "Can I test a HubSpot private-app token with this page?",
        "answer": "Yes, as long as the endpoint you choose accepts it - the value you paste is sent as an Authorization Bearer header, which matches how private-app tokens are used."
      },
      {
        "question": "Which HubSpot route does the tester call if I leave the URL empty?",
        "answer": "None - HubSpot is not preset, so the URL field must be filled. The page defaults to Custom Endpoint Address and stops with an error if the endpoint is missing."
      },
      {
        "question": "Why does the status line under the console stay red on some successful checks?",
        "answer": "The status line highlights green only for HTTP 200, while the valid banner also accepts 201 - so a 201 check can succeed with the numeric code shown in the failure colour."
      },
      {
        "question": "What happens to my HubSpot key when I hit Run Connection Diagnostics?",
        "answer": "It is sent to exactly one URL, the endpoint you entered, for a single verification call, and SopKit does not store the value."
      }
    ],
    "seoDescription": "Private HubSpot API Key Tester: privately validate code and data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "illuminance-converter": {
    "whatItIs": "Illuminance Converter is a free online conversion tool that transforms web data from one format to another entirely within your browser. Unlike cloud-based converters that upload your files to remote servers, this tool runs on your own device, ensuring your data never leaves your computer. Whether you need to change file formats for compatibility, reduce file sizes for email attachments, or prepare assets for different platforms, this converter handles the task instantly without compromising quality.\n\n## Why Choose Illuminance Converter?\n\nFree illuminance converter tool to process your data instantly with privacy-friendly browser-based workflows.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your web data remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nIlluminance Converter is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Two-way conversion between lux and foot-candles for lighting plans",
      "Handles both metric lux readings and imperial foot-candle values",
      "Suits photography exposure notes, studio layouts and office lighting checks",
      "Swap button moves the conversion from lux-to-foot-candle to the reverse",
      "Equivalents sidebar keeps both lighting units visible at once",
      "Precision stays high for typical room values in either unit"
    ],
    "howToUse": {
      "name": "How to convert web data with Illuminance Converter",
      "steps": [
        {
          "name": "Prepare Your web dat",
          "text": "Navigate to /illuminance-converter on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your web data. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your web data. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed web data directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "How many lux is one foot-candle?",
        "answer": "One foot-candle equals about 10.764 lux, the factor this converter applies in both directions."
      },
      {
        "question": "When would I convert between lux and foot-candles?",
        "answer": "When comparing metric lighting plans with imperial specifications; photography exposure notes, studio layouts and office lighting checks often mix the two."
      },
      {
        "question": "Does the equivalents panel show both lighting units?",
        "answer": "Yes. The side panel keeps lux and foot-candle values visible together, and the swap button reverses the conversion without retyping."
      },
      {
        "question": "Are the lighting measurements I enter used elsewhere?",
        "answer": "No — the lux figure is only fed into the page's multiplication and division, with nothing saved or sent onward."
      }
    ],
    "seoDescription": "Private Illuminance Converter: privately convert web data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "intercom-api-key-tester": {
    "whatItIs": "Intercom API Key Tester is a quality assurance tool that checks, validates, and tests your code and data for correctness and compliance. It operates as a fully client-side sandbox — your code and data never leaves your browser. This makes it suitable for validating sensitive data, proprietary code, or confidential documents without exposing them to third-party servers.\n\n## Why Choose Intercom API Key Tester?\n\nTest your Intercom access token with the me endpoint.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your code and data remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nIntercom API Key Tester is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Screen Intercom workspace credentials before scripting conversation exports",
      "Loads on the custom endpoint selection so you can probe the precise Intercom API route",
      "The key input is masked; results stream into the diagnostic console states",
      "GET and POST are both selectable for the custom request",
      "Only 200/201 gets the green valid banner; others show the status with reply text",
      "Eight seconds is all an endpoint gets before the call is aborted"
    ],
    "howToUse": {
      "name": "How to validate code and data with Intercom API Key Tester",
      "steps": [
        {
          "name": "Prepare Your code and dat",
          "text": "Navigate to /api-key-tester/intercom on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your code and data. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your code and data. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed code and data directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "Where do I enter an Intercom access token and which endpoint do I name?",
        "answer": "The token goes in the masked key field, and the endpoint is up to you - the page starts on the custom option because Intercom has no built-in preset here."
      },
      {
        "question": "What separates a rejected Intercom token from an unreachable host?",
        "answer": "The reply: a rejection returns an HTTP status with response text, while an unreachable or slow host ends in the timeout branch after 8 seconds."
      },
      {
        "question": "Does the Intercom check let me add headers like Intercom-Version?",
        "answer": "No custom headers can be added - the tester sends the Bearer header only, so a version-pinned route that requires extra headers may fail even with a good token."
      },
      {
        "question": "Where is the Intercom key sent when a diagnostic runs here?",
        "answer": "To the endpoint URL in the form, for that single request only; SopKit neither records nor passes the key anywhere else."
      }
    ],
    "seoDescription": "Private Intercom API Key Tester: privately validate code and data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "json-formatter": {
    whatItIs: `JSON Formatter is an interactive developer utility that beautifies, indents, and structures raw JSON strings for API debugging, log analysis, and code reviews. Operating entirely within your browser, it transforms minified or unformatted JSON into cleanly formatted hierarchies with custom indentation options (2 spaces, 4 spaces, or tabs). The tool validates syntax in real time, pinpointing errors with exact line and character offsets, while generating key statistics such as depth, key count, and raw byte footprint.`,
    features: [
      `Customizable indentation styles with support for 2-space, 4-space, or tab layouts`,
      `Strict syntax validation displaying exact line and column numbers on parsing failures`,
      `Real-time structural metrics including total object keys, nesting depth, and byte size`,
      `Interactive tree search and filter to inspect deeply nested properties within large payloads`,
      `One-click clipboard copy and formatted .json file download`,
      `Pre-loaded sample datasets for testing both simple and complex nested schemas`,
    ],
    howToUse: {
      name: `How to format and validate JSON online`,
      steps: [
        { name: `Enter JSON Data`, text: `Paste your raw JSON payload, API response, or configuration snippet into the editor.` },
        { name: `Choose Indentation`, text: `Select your preferred indent level—2 spaces, 4 spaces, or tabs—to match your team's code conventions.` },
        { name: `Inspect Structure and Errors`, text: `Review the formatted preview, syntax status badge, and structural statistics to ensure valid formatting.` },
        { name: `Copy or Export`, text: `Click Copy to grab the formatted JSON or use the Download button to save the result as a .json file.` },
      ],
    },
    faqs: [
      { question: `Does this formatter alter numbers, booleans, or null values?`, answer: `No. The formatter strictly adheres to standard JSON specifications, preserving numeric precision, boolean literals, strings, and null values without modification.` },
      { question: `How does the error highlighter identify syntax mistakes?`, answer: `When syntax is invalid, the parser catches the exact character offset and displays the corresponding line and column number where a missing quote, bracket, or comma occurred.` },
      { question: `Can I format JSON with comments or trailing commas?`, answer: `Standard JSON (RFC 8259) prohibits comments and trailing commas. The validator flags them so you can clean up the payload before feeding it into strict JSON parsers.` },
      { question: `Can I process large multi-megabyte JSON files?`, answer: `Yes. Since execution occurs in local browser memory without uploading over the network, multi-megabyte payloads are formatted quickly without bandwidth bottlenecks.` },
      { question: `Is my confidential API data secure?`, answer: `Yes. All processing executes browser-based in your browser. Tokens, secrets, and private customer payloads are never transmitted to any external server.` },
    ],
    seoDescription: `Free online JSON formatter to beautify, indent, and validate JSON data instantly. Custom indentation, syntax error detection, and privacy-focused in-browser processing.`,
  },
  "json-to-csv-converter": {
    whatItIs: `JSON to CSV Converter is a data export utility that converts arrays of JSON objects into structured Comma-Separated Values (CSV). It inspects object properties to dynamically generate column headers and flattens data rows according to standard RFC 4180 rules, making it straightforward to export database exports, webhooks, and REST API responses directly into Microsoft Excel, Google Sheets, or data analytics pipelines.`,
    features: [
      `Automatic column header generation derived from JSON object keys`,
      `Standard RFC 4180 CSV escaping for values containing commas, quotes, and newlines`,
      `Supports both arrays of uniform records and single JSON objects`,
      `Graceful serialization of nested arrays and sub-objects into stringified cell representations`,
      `Instant client-side processing with zero file size limits or upload queues`,
    ],
    howToUse: {
      name: `How to convert JSON to CSV online`,
      steps: [
        { name: `Provide JSON Array`, text: `Paste your JSON array of objects (for example, a list of users or transactions) into the input area.` },
        { name: `Click Convert`, text: `Trigger the conversion to parse object properties and generate standard comma-separated rows.` },
        { name: `Review Table Columns`, text: `Inspect the generated CSV output, verifying that column headers match your object keys.` },
        { name: `Export Result`, text: `Copy the CSV text directly into your clipboard or save it for importing into Excel or Google Sheets.` },
      ],
    },
    faqs: [
      { question: `What structure does the JSON need to have?`, answer: `The input should ideally be an array of objects where each object represents a table row. If a single object is provided, it is converted into a single-row CSV table.` },
      { question: `How are commas and quotes inside text values handled?`, answer: `Values containing commas, double quotes, or newlines are wrapped in double quotes, and internal quotes are properly escaped with double quotation marks per RFC 4180.` },
      { question: `What happens to nested child objects?`, answer: `Nested objects and arrays are serialized into JSON string representations inside their respective table cell to prevent data loss.` },
      { question: `Can the generated CSV be opened directly in Microsoft Excel?`, answer: `Yes. The generated text follows standard CSV format and can be saved as a .csv file or pasted into Excel and Google Sheets.` },
      { question: `Does SopKit store or log my JSON records?`, answer: `No. All parsing and conversion happen locally in your web browser. No records, customer lists, or database rows are ever uploaded or saved.` },
    ],
    seoDescription: `Convert JSON to CSV online for free. Transform arrays of JSON objects into clean CSV tables for Excel and Google Sheets. browser-based and secure.`,
  },
  "json-to-yaml-converter": {
    whatItIs: `JSON to YAML Converter is an interactive serialization tool that converts structured JSON data into clean, human-friendly YAML. By replacing braces, brackets, and quotes with indentation and hyphens, it streamlines the creation of configuration files for Kubernetes manifests, Docker Compose services, GitHub Actions workflows, and Helm charts. Built with the robust js-yaml engine, it includes automatic local storage to preserve your work.`,
    features: [
      `Converts JSON into clean 2-space indented YAML format`,
      `Handles nested objects, arrays, multi-line strings, and scalar primitives`,
      `Powered by client-side js-yaml parsing engine for standard YAML 1.2 output`,
      `Local persistence with auto-save to retain your configurations across sessions`,
      `One-click clipboard copy and .yaml configuration file export`,
    ],
    howToUse: {
      name: `How to convert JSON to YAML online`,
      steps: [
        { name: `Provide JSON Content`, text: `Paste your JSON configuration or API response into the input code editor.` },
        { name: `Automatic Conversion`, text: `The converter automatically transforms the JSON into clean YAML as you type.` },
        { name: `Review Indentation`, text: `Check the YAML output preview to verify indentation and list structures.` },
        { name: `Copy or Download`, text: `Copy the YAML string or download it as a .yaml file ready for your DevOps workflow.` },
      ],
    },
    faqs: [
      { question: `Why is YAML preferred over JSON for DevOps configurations?`, answer: `YAML is much more readable and concise than JSON because it eliminates commas, braces, and excessive quotes, making it the industry standard for Kubernetes, Docker, and CI/CD pipelines.` },
      { question: `How are boolean and null values converted?`, answer: `Booleans and null values are mapped to standard YAML literals (true/false and null/~) adhering to the YAML 1.2 specification.` },
      { question: `How does the tool handle long or multi-line strings?`, answer: `Multi-line strings are formatted cleanly with preserved line breaks, avoiding messy escape characters.` },
      { question: `Can I convert YAML back into JSON?`, answer: `Yes. SopKit provides a companion YAML to JSON Converter that parses YAML back into indented JSON.` },
      { question: `Does the converter send configuration data to any server?`, answer: `No. Conversion executes in your browser using client-side JavaScript, ensuring Kubernetes secrets and credentials stay secure.` },
    ],
    seoDescription: `Convert JSON to YAML online for free. Transform JSON into clean, human-readable YAML for Kubernetes, Docker, and CI/CD configs. privacy-focused.`,
  },
  "json-validator": {
    whatItIs: `JSON Validator is a client-side syntax verification and debugging tool that checks JSON code against ECMA-404 and RFC 8259 standards. When validating raw strings, configuration files, or API payloads, it catches syntax errors such as trailing commas, single quotes, unquoted keys, and missing delimiters, displaying exact line and character positions for rapid troubleshooting. Valid payloads are formatted with customizable indentation alongside payload metrics like object keys and nesting depth.`,
    features: [
      `Strict RFC 8259 compliance checking with instant pass/fail validation status`,
      `Precise syntax error reporting highlighting exact line number and character offset`,
      `Identifies common formatting defects including trailing commas and unescaped quotes`,
      `Structural data metrics including total key count, nesting depth, and raw byte size`,
      `Built-in formatter to beautify valid JSON with 2-space, 4-space, or tab layouts`,
      `Completely local execution with zero network transmission, keeping tokens and configs secure`,
    ],
    howToUse: {
      name: `How to validate JSON syntax online`,
      steps: [
        { name: `Input JSON String`, text: `Paste your JSON text or payload into the code input editor.` },
        { name: `Check Validation Status`, text: `Observe the live badge indicator showing whether the JSON is valid or contains syntax errors.` },
        { name: `Locate Syntax Flaws`, text: `If invalid, read the error message indicating the exact line and character position of the failure.` },
        { name: `Fix and Copy`, text: `Correct the highlighted syntax issue and copy the cleanly validated output to your clipboard.` },
      ],
    },
    faqs: [
      { question: `What are the most frequent JSON syntax errors?`, answer: `The most common syntax errors include trailing commas after the final object property or array element, using single quotes instead of double quotes, omitting quotes around object keys, and mismatched brackets.` },
      { question: `Why does standard JSON disallow trailing commas?`, answer: `RFC 8259 strictly forbids trailing commas to maintain strict cross-platform compatibility across diverse programming languages and embedded parsers.` },
      { question: `Can the validator handle large payloads?`, answer: `Yes. Running client-side within browser memory allows multi-megabyte JSON payloads to be parsed and verified in milliseconds.` },
      { question: `Does this tool validate schema definitions?`, answer: `This tool checks syntactic validity. To infer or test against JSON Schema rules, use SopKit's JSON to JSON Schema converter.` },
      { question: `Is my payload kept confidential?`, answer: `Yes. All parsing and validation execute entirely within your local browser runtime. Sensitive API keys and database records are never sent over the network.` },
    ],
    seoDescription: `Free online JSON validator to check JSON syntax against RFC 8259. Pinpoints syntax errors, line numbers, and malformed characters. privacy-focused.`,
  },
  "json-viewer": {
    whatItIs: `JSON Viewer is an interactive inspection and visualization tool that renders raw or minified JSON into a structured, color-coded hierarchy. Designed for developers, QA testers, and analysts inspecting API responses and application state, it provides searchable tree views, syntax highlighting across all data types, and structural statistics including depth and key counts—all without requiring browser extensions or desktop software.`,
    features: [
      `Color-coded syntax highlighting across strings, numbers, booleans, and nulls`,
      `Interactive search and filter bar to locate specific keys and values within large trees`,
      `Comprehensive structural metrics: total keys, maximum nesting depth, and character counts`,
      `Dual-mode view: formatted code view and navigable tree hierarchy`,
      `Quick sample presets to experiment with simple and complex nested payloads`,
      `Instant client-side inspection with zero upload latency`,
    ],
    howToUse: {
      name: `How to inspect and view JSON online`,
      steps: [
        { name: `Paste JSON Payload`, text: `Input your minified or unformatted JSON string into the viewer panel.` },
        { name: `Switch to Viewer Mode`, text: `Select the viewer tab to render the color-coded object hierarchy.` },
        { name: `Search Properties`, text: `Type a keyword into the search bar to filter keys and values across deep nesting levels.` },
        { name: `Inspect and Copy`, text: `Examine object details or copy formatted sections directly for debugging.` },
      ],
    },
    faqs: [
      { question: `Can I search through deeply nested objects?`, answer: `Yes. The built-in search scans keys and values across all hierarchy levels to highlight matching properties.` },
      { question: `Does the viewer automatically format single-line JSON?`, answer: `Yes. When minified or single-line JSON is pasted, the viewer parses the syntax and presents it with structured indentation.` },
      { question: `What happens if the JSON input is invalid?`, answer: `The viewer displays an alert banner explaining the syntax error and character location so you can adjust the payload.` },
      { question: `Can I use JSON Viewer on mobile devices?`, answer: `Yes. The responsive design adapts seamlessly to mobile screens and tablets for inspecting API payloads on the go.` },
      { question: `Are my JSON objects uploaded to external servers?`, answer: `No. All parsing and rendering occur locally on your device, ensuring complete privacy for private credentials and tokens.` },
    ],
    seoDescription: `Free online JSON viewer to inspect, navigate, and search complex JSON payloads. Color-coded syntax highlighting, tree navigation, and privacy-focused.`,
  },
  "leadgenius-api-key-tester": {
    "whatItIs": "LeadGenius API Key Tester is a quality assurance tool that checks, validates, and tests your code and data for correctness and compliance. It operates as a fully client-side sandbox — your code and data never leaves your browser. This makes it suitable for validating sensitive data, proprietary code, or confidential documents without exposing them to third-party servers.\n\n## Why Choose LeadGenius API Key Tester?\n\nTest your LeadGenius API key with the companies endpoint.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your code and data remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nLeadGenius API Key Tester is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Test LeadGenius data credentials before outbound campaigns depend on them",
      "Opens in custom endpoint mode since LeadGenius is not among the built-in presets",
      "Supply the API URL, paste the key behind the mask, and run diagnostics",
      "Choose the HTTP verb, GET or POST, for the probe",
      "HTTP 200/201 declares success; anything else returns code and message excerpt",
      "The console also reports CORS barriers if the browser cannot read the reply"
    ],
    "howToUse": {
      "name": "How to validate code and data with LeadGenius API Key Tester",
      "steps": [
        {
          "name": "Prepare Your code and dat",
          "text": "Navigate to /api-key-tester/leadgenius on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your code and data. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your code and data. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed code and data directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "How does LeadGenius differ from the preset providers here?",
        "answer": "LeadGenius is not among the built-in presets, so diagnostics start in custom endpoint mode: you supply the API URL and the key, then run the check."
      },
      {
        "question": "Which verbs can the LeadGenius probe use?",
        "answer": "The GET and POST choices are both available. The key is attached as a Bearer token, and the response is judged solely on its HTTP status."
      },
      {
        "question": "My LeadGenius check fails with a CORS message - what does that mean?",
        "answer": "It means the browser could not read the reply from that host. The server's cross-origin policy blocked it, so the failure may say nothing about whether your key is valid."
      },
      {
        "question": "Can SopKit's servers read the LeadGenius key I submit to this tester?",
        "answer": "The verification call originates in your browser and targets the URL you typed directly; SopKit does not receive or store the key."
      }
    ],
    "seoDescription": "Private LeadGenius API Key Tester: privately validate code and data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "leadspace-api-key-tester": {
    "whatItIs": "Leadspace API Key Tester is a quality assurance tool that checks, validates, and tests your code and data for correctness and compliance. It operates as a fully client-side sandbox — your code and data never leaves your browser. This makes it suitable for validating sensitive data, proprietary code, or confidential documents without exposing them to third-party servers.\n\n## Why Choose Leadspace API Key Tester?\n\nTest your Leadspace API key with the contacts endpoint.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your code and data remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nLeadspace API Key Tester is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Validate Leadspace integration keys before inbound leads get routed by automation",
      "Because Leadspace has no preset, the page defaults to the custom endpoint choice",
      "Paste the credential into the masked field and launch the diagnostic",
      "The custom request can be GET or POST, always with a Bearer authorization header",
      "A 200/201 response yields the valid-key panel; refusals list the status code",
      "Requests that hang are terminated at 8 seconds with a timeout note"
    ],
    "howToUse": {
      "name": "How to validate code and data with Leadspace API Key Tester",
      "steps": [
        {
          "name": "Prepare Your code and dat",
          "text": "Navigate to /api-key-tester/leadspace on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your code and data. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your code and data. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed code and data directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "Why does the Leadspace page open on Custom Endpoint Address?",
        "answer": "Because Leadspace has no preset in this tester - the custom option is the default, and your only required inputs are the API URL and the masked key."
      },
      {
        "question": "What constitutes a valid Leadspace credential here?",
        "answer": "An HTTP 200 or 201 reply from the URL you probed with your key attached; refusals list the status code plus the server's reply."
      },
      {
        "question": "Is there a way to stop a Leadspace check that is hanging?",
        "answer": "You do not need to: requests that stall are terminated at 8 seconds and reported as timeouts, after which you can adjust the URL and try again."
      },
      {
        "question": "What becomes of the Leadspace key after I finish testing it?",
        "answer": "It vanishes with the page - the key is used for one request against your chosen endpoint and is never stored by SopKit."
      }
    ],
    "seoDescription": "Private Leadspace API Key Tester: privately validate code and data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "loops-api-key-tester": {
    "whatItIs": "Loops API Key Tester is a quality assurance tool that checks, validates, and tests your code and data for correctness and compliance. It operates as a fully client-side sandbox — your code and data never leaves your browser. This makes it suitable for validating sensitive data, proprietary code, or confidential documents without exposing them to third-party servers.\n\n## Why Choose Loops API Key Tester?\n\nTest your Loops API key with the contacts endpoint.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your code and data remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nLoops API Key Tester is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Check a Loops key before transactional emails start flowing through it",
      "The tester opens with the custom endpoint option ready for a Loops API URL",
      "Enter the URL, paste the key into the password-style input, and run diagnostics",
      "GET and POST appear as method choices for the custom probe",
      "200/201 responses count as a valid key; other codes include a response slice",
      "The same 8-second abort window applies if Loops does not answer in time"
    ],
    "howToUse": {
      "name": "How to validate code and data with Loops API Key Tester",
      "steps": [
        {
          "name": "Prepare Your code and dat",
          "text": "Navigate to /api-key-tester/loops on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your code and data. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your code and data. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed code and data directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "Can I verify a Loops key before wiring it into transactional email?",
        "answer": "Yes - paste the key into the masked input, name the Loops API URL to probe, and run diagnostics. A 200 or 201 response counts as a valid key."
      },
      {
        "question": "Which HTTP method does the Loops probe use?",
        "answer": "Your choice - GET and POST are both offered for the custom request, and either way the key travels in an Authorization Bearer header."
      },
      {
        "question": "Does the Loops check validate sending domains or templates?",
        "answer": "No - it only reports the HTTP outcome of the URL you chose. Domain verification and template state live in Loops itself and are not inspected."
      },
      {
        "question": "Is the Loops API key I paste sent to SopKit's backend for testing?",
        "answer": "No backend hop occurs: the key goes straight to the endpoint you specify in a single request, and SopKit saves nothing afterward."
      }
    ],
    "seoDescription": "Private Loops API Key Tester: privately validate code and data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "love-calculator": {
    "whatItIs": "Love Calculator is a precision online calculator that performs content computations instantly. Unlike spreadsheet software or mobile apps that require installation and updates, this calculator works in any browser with no setup. All calculations happen locally on your device, so your financial or personal data never reaches any server. It is built for students, professionals, and anyone who needs quick, accurate content calculations.\n\n## Why Choose Love Calculator?\n\nCalculate relationship compatibility based on name numerology and astronomical alignment. Discover your love score instantly with our free interactive compatibility calculator.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your content remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nLove Calculator is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Two names produce a playful compatibility score between 55% and 100%",
      "Four chemistry bars break the result into romance, communication, loyalty, and humor",
      "Verdicts range from Twin Flames and Power Couple to Sweet Harmony and Intriguing Alchemy",
      "Exports a share card as a 1080x1920 story image or a 1080x1080 square PNG",
      "Send results to WhatsApp or X, copy the text, or tap a famous pair to prefill instantly",
      "Entered names prefill on your next visit so a pairing can be revisited quickly"
    ],
    "howToUse": {
      "name": "How to calculate content with Love Calculator",
      "steps": [
        {
          "name": "Prepare Your conten",
          "text": "Navigate to /love-calculator on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your content. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your content. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed content directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "The same two names always give the same score; how?",
        "answer": "The score is a deterministic hash of the characters in both names, so a pairing always produces the same percentage. Four chemistry bars split it into romance, communication, loyalty, and humor."
      },
      {
        "question": "Why does the love calculator never show a score below 55%?",
        "answer": "The formula maps every result into a 55% to 100% range, so verdicts stay playful. Labels run from Twin Flames and Power Couple to Sweet Harmony and Intriguing Alchemy."
      },
      {
        "question": "Can I share a love score as an image?",
        "answer": "Yes, a share card exports as a 1080 x 1920 story image or a 1080 x 1080 square PNG. Results also go to WhatsApp or X, or copy as text."
      },
      {
        "question": "What happens to the two names I try in the compatibility test?",
        "answer": "The score is computed in your browser from the letters in the names you enter, and share cards or messages are generated on your device, so the names are never sent to a server."
      }
    ],
    "seoDescription": "Private Love Calculator: privately calculate content entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "lusha-api-key-tester": {
    "whatItIs": "Lusha API Key Tester is a quality assurance tool that checks, validates, and tests your code and data for correctness and compliance. It operates as a fully client-side sandbox — your code and data never leaves your browser. This makes it suitable for validating sensitive data, proprietary code, or confidential documents without exposing them to third-party servers.\n\n## Why Choose Lusha API Key Tester?\n\nTest your Lusha API key with the contacts endpoint.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your code and data remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nLusha API Key Tester is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Validate a Lusha credential before pulling contact details into your CRM",
      "Runs in custom endpoint mode, so you point it at the Lusha API path you need",
      "The single key field masks input while the console reports the outcome",
      "GET or POST - the method switch handles both for custom probes",
      "Success requires 200 or 201; failures echo the code and up to 160 characters",
      "The call is abandoned at 8 seconds if it was never going to answer"
    ],
    "howToUse": {
      "name": "How to validate code and data with Lusha API Key Tester",
      "steps": [
        {
          "name": "Prepare Your code and dat",
          "text": "Navigate to /api-key-tester/lusha on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your code and data. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your code and data. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed code and data directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "What inputs does a Lusha key check need?",
        "answer": "The Lusha API URL you want to probe and the key in the masked field. The page runs in custom endpoint mode, so there is no fixed target."
      },
      {
        "question": "How is a Lusha failure displayed?",
        "answer": "The failure panel echoes the HTTP status and up to 160 characters of the server's reply, usually enough to distinguish an expired key from a wrong URL."
      },
      {
        "question": "Can I POST to a Lusha endpoint from the tester?",
        "answer": "Yes - switch the method selector to POST. The request still carries only the Bearer header and no body, so use an endpoint that tolerates an empty payload."
      },
      {
        "question": "How does SopKit handle the Lusha key I enter into the field?",
        "answer": "The value is used for one request to the endpoint you enter and is not stored, so there is nothing to clean up after the test."
      }
    ],
    "seoDescription": "Private Lusha API Key Tester: privately validate code and data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "mailgun-api-key-tester": {
    "whatItIs": "Mailgun API Key Tester is a quality assurance tool that checks, validates, and tests your code and data for correctness and compliance. It operates as a fully client-side sandbox — your code and data never leaves your browser. This makes it suitable for validating sensitive data, proprietary code, or confidential documents without exposing them to third-party servers.\n\n## Why Choose Mailgun API Key Tester?\n\nTest your Mailgun API key with the messages endpoint.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your code and data remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nMailgun API Key Tester is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Catch a stale Mailgun key before your sending domain goes quiet",
      "Loads on the custom endpoint preset, primed for any Mailgun API URL",
      "Type the key into the masked field and start the diagnostic run",
      "The probe goes out as GET or POST with Bearer authorization",
      "HTTP 200 or 201 confirms the key; everything else reports the status and reply text",
      "Slow responses are cancelled at 8 seconds with an explicit message"
    ],
    "howToUse": {
      "name": "How to validate code and data with Mailgun API Key Tester",
      "steps": [
        {
          "name": "Prepare Your code and dat",
          "text": "Navigate to /api-key-tester/mailgun on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your code and data. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your code and data. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed code and data directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "Mailgun's messages endpoint is not preloaded - so what do I probe?",
        "answer": "Whatever Mailgun URL you want checked, since the page opens on the custom endpoint preset. A read-only listing route that a valid key can fetch is a good choice."
      },
      {
        "question": "What result should I trust as proof the Mailgun key works?",
        "answer": "Only an HTTP 200 or 201 from your chosen URL. Anything else prints the status and reply text, including rate-limit or permission errors on otherwise valid keys."
      },
      {
        "question": "Does the Mailgun tester expose the key to SopKit servers?",
        "answer": "No - the diagnostic request goes from your machine straight to the Mailgun URL you entered, so the credential is disclosed only to that endpoint."
      },
      {
        "question": "Where does my Mailgun key go when I test it on this page?",
        "answer": "Only to the endpoint URL you have entered, inside one request; SopKit does not store or monitor the key at any point."
      }
    ],
    "seoDescription": "Private Mailgun API Key Tester: privately validate code and data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "mattermark-api-key-tester": {
    "whatItIs": "Mattermark API Key Tester is a quality assurance tool that checks, validates, and tests your code and data for correctness and compliance. It operates as a fully client-side sandbox — your code and data never leaves your browser. This makes it suitable for validating sensitive data, proprietary code, or confidential documents without exposing them to third-party servers.\n\n## Why Choose Mattermark API Key Tester?\n\nTest your Mattermark API key with the companies endpoint.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your code and data remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nMattermark API Key Tester is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Confirm Mattermark credentials work before company signals feed a scoring model",
      "Opens on Custom Endpoint Address, leaving the probe target to you",
      "The API URL and masked key are the only required inputs to run diagnostics",
      "Pick GET or POST as the request method for the check",
      "200/201 marks it valid; rejected keys show the code and a trimmed rejection body",
      "The console calls out timeouts and CORS blocks explicitly"
    ],
    "howToUse": {
      "name": "How to validate code and data with Mattermark API Key Tester",
      "steps": [
        {
          "name": "Prepare Your code and dat",
          "text": "Navigate to /api-key-tester/mattermark on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your code and data. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your code and data. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed code and data directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "Does Mattermark get a fixed probe URL on this page?",
        "answer": "No fixed URL - the tester opens on Custom Endpoint Address because Mattermark is not preset, so the API URL and masked key are the only required inputs."
      },
      {
        "question": "Which methods can the Mattermark check use, and how is it authorized?",
        "answer": "GET and POST are selectable for the custom request, and the credential is added as an Authorization Bearer header built from the key you paste."
      },
      {
        "question": "How are timeouts and CORS blocks surfaced here?",
        "answer": "Explicitly and separately: the console calls out an 8-second timeout when nothing replies, and flags CORS when the browser is blocked from reading a response."
      },
      {
        "question": "Does the Mattermark key I enter here get logged anywhere?",
        "answer": "No log is written: it authorizes one request to the endpoint you choose and is not retained by SopKit."
      }
    ],
    "seoDescription": "Private Mattermark API Key Tester: privately validate code and data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "melissa-api-key-tester": {
    "whatItIs": "Melissa API Key Tester is a quality assurance tool that checks, validates, and tests your code and data for correctness and compliance. It operates as a fully client-side sandbox — your code and data never leaves your browser. This makes it suitable for validating sensitive data, proprietary code, or confidential documents without exposing them to third-party servers.\n\n## Why Choose Melissa API Key Tester?\n\nTest your Melissa API key with the address verification endpoint.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your code and data remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nMelissa API Key Tester is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Check Melissa data-quality credentials before address or identity jobs run",
      "Defaults to the Custom Endpoint Address preset for a fully directed probe",
      "Paste the key into the masked input and press Run Connection Diagnostics",
      "Both GET and POST methods are available for the custom request",
      "A 200/201 outcome validates the key; other codes arrive with response context",
      "The request gives up after 8 seconds and says so in the console"
    ],
    "howToUse": {
      "name": "How to validate code and data with Melissa API Key Tester",
      "steps": [
        {
          "name": "Prepare Your code and dat",
          "text": "Navigate to /api-key-tester/melissa on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your code and data. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your code and data. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed code and data directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "How do I test a Melissa data-quality key if no endpoint is preset?",
        "answer": "Paste the exact Melissa API URL into the endpoint field, put the key in the masked input, and press Run Connection Diagnostics. GET and POST are both available."
      },
      {
        "question": "What does the result card tell me about a Melissa key?",
        "answer": "Whether the URL you probed returned 200 or 201 with the key attached. Any other outcome shows the status code plus response context instead."
      },
      {
        "question": "Can I validate several Melissa keys in one pass?",
        "answer": "One key per run - the tester holds a single credential field, so checking multiple Melissa keys means repeating the diagnostic for each."
      },
      {
        "question": "What happens to the Melissa key I test - is a copy kept?",
        "answer": "No copy is kept - the key rides one request to the URL you provide and is not stored by SopKit."
      }
    ],
    "seoDescription": "Private Melissa API Key Tester: privately validate code and data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "openai-api-key-tester": {
    "whatItIs": "OpenAI API Key Tester is a quality assurance tool that checks, validates, and tests your code and data for correctness and compliance. It operates as a fully client-side sandbox — your code and data never leaves your browser. This makes it suitable for validating sensitive data, proprietary code, or confidential documents without exposing them to third-party servers.\n\n## Why Choose OpenAI API Key Tester?\n\nTest your OpenAI API key with the models endpoint.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your code and data remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nOpenAI API Key Tester is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Probes https://api.openai.com/v1/models with your key in an Authorization Bearer header",
      "The provider dropdown loads on the OpenAI (v1/models) preset, so no setup is needed",
      "Key field suggests the sk-... format OpenAI issues and masks characters as you type",
      "Counts HTTP 200 or 201 from the models listing as a valid, authorized credential",
      "Shows OpenAI's rejection text, trimmed to 160 characters, when the key is refused",
      "Aborts the probe after 8 seconds and reports a connection timeout instead of hanging"
    ],
    "howToUse": {
      "name": "How to validate code and data with OpenAI API Key Tester",
      "steps": [
        {
          "name": "Prepare Your code and dat",
          "text": "Navigate to /api-key-tester/openai on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your code and data. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your code and data. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed code and data directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "Which OpenAI endpoint does the preset use?",
        "answer": "https://api.openai.com/v1/models, hit with a GET and your key in an Authorization Bearer header. The preset loads by default, so a pasted key can be checked immediately."
      },
      {
        "question": "Does a valid key check prove my quota or billing state?",
        "answer": "No - a 200 or 201 from the models listing confirms authorization only. Credit balance, rate limits and organization permissions are not part of the verdict."
      },
      {
        "question": "The key field shows an sk- placeholder - is that format required?",
        "answer": "It is only a suggestion: any string can be submitted, and the endpoint's response decides validity, so older or differently formatted OpenAI keys can be tested too."
      },
      {
        "question": "What happens to the OpenAI key I paste into this tester?",
        "answer": "It is placed in the Authorization header of one request to api.openai.com and is not stored by the page; SopKit keeps no copy after the check finishes."
      }
    ],
    "seoDescription": "Private OpenAI API Key Tester: privately validate code and data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "people-data-labs-api-key-tester": {
    "whatItIs": "People Data Labs API Key Tester is a quality assurance tool that checks, validates, and tests your code and data for correctness and compliance. It operates as a fully client-side sandbox — your code and data never leaves your browser. This makes it suitable for validating sensitive data, proprietary code, or confidential documents without exposing them to third-party servers.\n\n## Why Choose People Data Labs API Key Tester?\n\nTest your People Data Labs API key with the person enrichment endpoint.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your code and data remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nPeople Data Labs API Key Tester is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Verify a People Data Labs key before person-enrichment batches lean on it",
      "Opens with the custom endpoint choice, ready for whichever PDL API route you need",
      "Type the key into the masked field, add the endpoint, and run diagnostics",
      "Requests are issued as GET or POST with a Bearer header from your key",
      "HTTP 200/201 yields the valid banner; refusals return the numeric code and reply text",
      "An 8-second timeout keeps unresponsive hosts from blocking the console"
    ],
    "howToUse": {
      "name": "How to validate code and data with People Data Labs API Key Tester",
      "steps": [
        {
          "name": "Prepare Your code and dat",
          "text": "Navigate to /api-key-tester/people-data-labs on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your code and data. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your code and data. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed code and data directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "Which PDL route should I point the tester at?",
        "answer": "People Data Labs is custom-only here, so the choice is yours - any PDL API URL that should return 200 or 201 with a working key makes a good probe target."
      },
      {
        "question": "How does the PDL probe carry its credential?",
        "answer": "The key becomes an Authorization Bearer header on a GET or POST request sent directly to the URL you supplied. There are no extra header fields to fill."
      },
      {
        "question": "What happens to a PDL request that keeps the connection open?",
        "answer": "It is abandoned after 8 seconds and flagged as a timeout, so an unresponsive PDL host cannot block the diagnostics panel."
      },
      {
        "question": "Is the People Data Labs key I paste ever stored by SopKit?",
        "answer": "It is used for exactly one verification request to the endpoint you name and is not stored afterward; SopKit keeps no copy."
      }
    ],
    "seoDescription": "Private People Data Labs API Key Tester: privately validate code and data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "pipedrive-api-key-tester": {
    "whatItIs": "Pipedrive API Key Tester is a quality assurance tool that checks, validates, and tests your code and data for correctness and compliance. It operates as a fully client-side sandbox — your code and data never leaves your browser. This makes it suitable for validating sensitive data, proprietary code, or confidential documents without exposing them to third-party servers.\n\n## Why Choose Pipedrive API Key Tester?\n\nTest your Pipedrive API token with the deals endpoint.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your code and data remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nPipedrive API Key Tester is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Test a Pipedrive token before deal-sync jobs run against the CRM",
      "The page opens on the custom endpoint option since Pipedrive is not a preset",
      "Enter the API URL you want hit, fill the masked token field, and start the run",
      "GET and POST are offered for the probe, with Bearer authorization built in",
      "200 or 201 counts as a working token; anything else shows the status and excerpt",
      "Dropped connections after 8 seconds are labelled as timeouts"
    ],
    "howToUse": {
      "name": "How to validate code and data with Pipedrive API Key Tester",
      "steps": [
        {
          "name": "Prepare Your code and dat",
          "text": "Navigate to /api-key-tester/pipedrive on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your code and data. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your code and data. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed code and data directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "Is Pipedrive among the preset providers?",
        "answer": "No - the page opens on the custom endpoint option, so you enter the Pipedrive API URL you want hit and fill the masked token field."
      },
      {
        "question": "Which Pipedrive token formats can I paste?",
        "answer": "The field is format-agnostic: whatever you paste is sent as a Bearer credential. Check that the endpoint you chose accepts that scheme, since some Pipedrive routes expect an api_token parameter."
      },
      {
        "question": "What does a timeout mean for a Pipedrive check?",
        "answer": "That the endpoint did not answer within 8 seconds - it is not a verdict on the token, so retry the probe or verify the URL before concluding the token is invalid."
      },
      {
        "question": "Where does my Pipedrive token go during a diagnostic check?",
        "answer": "To the endpoint you specified in a single request - that is the only use, and SopKit does not store the token."
      }
    ],
    "seoDescription": "Private Pipedrive API Key Tester: privately validate code and data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "pipl-api-key-tester": {
    "whatItIs": "Pipl API Key Tester is a quality assurance tool that checks, validates, and tests your code and data for correctness and compliance. It operates as a fully client-side sandbox — your code and data never leaves your browser. This makes it suitable for validating sensitive data, proprietary code, or confidential documents without exposing them to third-party servers.\n\n## Why Choose Pipl API Key Tester?\n\nTest your Pipl API key with the search endpoint.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your code and data remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nPipl API Key Tester is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Validate Pipl identity credentials before building contact profiles at scale",
      "Loads in custom endpoint mode, awaiting the Pipl API URL you want tested",
      "The key field masks the value; the console narrates idle, connecting, and result states",
      "Choose GET or POST for the outgoing probe",
      "Only 200/201 responses earn the valid verdict; others relay the server's answer",
      "A hard 8-second timeout prevents endless waiting on dead hosts"
    ],
    "howToUse": {
      "name": "How to validate code and data with Pipl API Key Tester",
      "steps": [
        {
          "name": "Prepare Your code and dat",
          "text": "Navigate to /api-key-tester/pipl on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your code and data. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your code and data. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed code and data directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "Does the Pipl page probe a search endpoint by default?",
        "answer": "No - Pipl loads in custom endpoint mode, waiting for the API URL you want tested. The key field stays masked while you type."
      },
      {
        "question": "What do the console states look like during a Pipl check?",
        "answer": "Idle before you run it, connecting while the request is in flight, then either a valid-key banner for 200 or 201 or a failure card with the server's answer."
      },
      {
        "question": "Is masking enough to protect a Pipl key during a check?",
        "answer": "Masking hides it from onlookers, but the credential still travels to the Pipl endpoint you probe. Use a test key where possible and revoke anything long-lived."
      },
      {
        "question": "What happens to the Pipl key I paste in during a test?",
        "answer": "It is attached to one request aimed at the endpoint you entered and is not stored by SopKit once the check is done."
      }
    ],
    "seoDescription": "Private Pipl API Key Tester: privately validate code and data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "poetry-generator": {
    "whatItIs": "Poetry Generator is a creative online tool that helps you generate content instantly. Unlike SaaS platforms that require accounts, subscriptions, or data collection, this generator processes everything on your device. It is designed for content creators, marketers, students, and professionals who need quick, high-quality content without compromising their privacy or spending money on premium tools.\n\n## Why Choose Poetry Generator?\n\nProfessional Poetry Generator tool for free online use.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your content remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nPoetry Generator is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "One click produces a finished poem with multiple stanzas and alternating rhymes",
      "Word banks of nature and emotion imagery are swapped into each line's open slots",
      "Themes run from gentle dawns and starlit skies to deeper notes of hope and longing",
      "Tap any verse to copy it, or use Copy All when you want the entire piece",
      "Reroll freely as a warm-up for creative writing sessions or poetry practice"
    ],
    "howToUse": {
      "name": "How to generate content with Poetry Generator",
      "steps": [
        {
          "name": "Prepare Your conten",
          "text": "Navigate to /poetry-generator on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your content. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your content. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed content directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "Where do the verses come from: an AI model or a word bank?",
        "answer": "Verses are assembled from fixed stanza templates with word banks of nature and emotion imagery, not an AI model. Themes run from gentle dawns and starlit skies to notes of hope and longing."
      },
      {
        "question": "Can I copy a single stanza instead of the whole poem?",
        "answer": "Yes, tap any verse to copy just that stanza onto your clipboard. Copy All grabs the entire piece when you want everything."
      },
      {
        "question": "What is the poetry generator useful for besides finished poems?",
        "answer": "Treat it as a warm-up: reroll a few times during creative writing sessions or poetry practice and keep the lines that spark something."
      },
      {
        "question": "Does the poetry I generate get saved to an account or database?",
        "answer": "Every poem is composed in your browser from built-in templates, and the lines exist only on the page until you copy them, so nothing is stored remotely."
      }
    ],
    "seoDescription": "Private Poetry: privately generate content entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "postmark-api-key-tester": {
    "whatItIs": "Postmark Server Token Tester is a quality assurance tool that checks, validates, and tests your code and data for correctness and compliance. It operates as a fully client-side sandbox — your code and data never leaves your browser. This makes it suitable for validating sensitive data, proprietary code, or confidential documents without exposing them to third-party servers.\n\n## Why Choose Postmark Server Token Tester?\n\nTest your Postmark Server Token with the email sending endpoint.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your code and data remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nPostmark Server Token Tester is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Check a Postmark server token before transactional sends like receipts or resets",
      "The tester starts on the custom endpoint option, ready for a Postmark API URL",
      "Server tokens go into the masked key field ahead of the diagnostic run",
      "GET and POST are available for the custom request",
      "HTTP 200/201 passes the token; refusal details arrive with the status code",
      "Requests are stopped at 8 seconds and reported as unresponsive"
    ],
    "howToUse": {
      "name": "How to validate code and data with Postmark Server Token Tester",
      "steps": [
        {
          "name": "Prepare Your code and dat",
          "text": "Navigate to /api-key-tester/postmark on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your code and data. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your code and data. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed code and data directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "What can I test a Postmark server token against?",
        "answer": "Any Postmark API URL you choose - the page starts on the custom endpoint option, since no Postmark route is hardwired - with GET or POST as the probe method."
      },
      {
        "question": "What does a failed Postmark check report?",
        "answer": "The HTTP status code plus the server's response excerpt; refusals arrive with the code and a short explanation rather than a bare error."
      },
      {
        "question": "Do I need the Postmark server ID as well as the token?",
        "answer": "No separate field - if your endpoint requires a server ID, include it in the URL you paste. The tester sends only the token header."
      },
      {
        "question": "Does my Postmark server token pass through SopKit's infrastructure?",
        "answer": "It does not: the token is sent by your browser straight to the endpoint you named for one request, and nothing is stored on any SopKit system."
      }
    ],
    "seoDescription": "Private Postmark Server Token Tester: privately validate code and data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "product-description-generator": {
    "whatItIs": "Product Description Generator is a creative online tool that helps you generate content instantly. Unlike SaaS platforms that require accounts, subscriptions, or data collection, this generator processes everything on your device. It is designed for content creators, marketers, students, and professionals who need quick, high-quality content without compromising their privacy or spending money on premium tools.\n\n## Why Choose Product Description Generator?\n\nGenerate optimized product description generator details. Instantly copy or share customized outputs.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your content remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nProduct Description Generator is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Writes two listing blurbs at once — an attention-grabbing hero version and a benefits-led one",
      "Your product name slots straight into both drafts",
      "The first angle leans on premium materials and daily-versus-gifting appeal",
      "The second stresses robust build quality and smart, space-saving layouts",
      "Copy either draft with its own button, then trim it to your store's voice",
      "A default sample product loads if you want to preview the styles first"
    ],
    "howToUse": {
      "name": "How to generate content with Product Description Generator",
      "steps": [
        {
          "name": "Prepare Your conten",
          "text": "Navigate to /product-description-generator on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your content. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your content. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed content directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "How many product descriptions come out of one run?",
        "answer": "Two listing blurbs are written at once: an attention-grabbing hero version and a benefits-led one. Your product name slots straight into both drafts."
      },
      {
        "question": "What angle does each product description take?",
        "answer": "The first leans on premium materials and daily-versus-gifting appeal. The second stresses robust build quality and smart, space-saving layouts."
      },
      {
        "question": "What appears if I generate before typing a product name?",
        "answer": "A default sample product loads so you can preview both styles first. Copy either draft with its own button, then trim it to your store's voice."
      },
      {
        "question": "What happens to the product name and notes I type here?",
        "answer": "Listing drafts are assembled in your browser around your product text, so the details stay local and are never uploaded or kept after you leave."
      }
    ],
    "seoDescription": "Private Product Description: privately generate content entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "reactive-power-converter": {
    "whatItIs": "Reactive Power Converter is a free online conversion tool that transforms web data from one format to another entirely within your browser. Unlike cloud-based converters that upload your files to remote servers, this tool runs on your own device, ensuring your data never leaves your computer. Whether you need to change file formats for compatibility, reduce file sizes for email attachments, or prepare assets for different platforms, this converter handles the task instantly without compromising quality.\n\n## Why Choose Reactive Power Converter?\n\nFree reactive power converter tool to process your data instantly with privacy-friendly browser-based workflows.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your web data remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nReactive Power Converter is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Three units: var, the kilowatt-scale multiple and mechanical horsepower",
      "Swap button turns var-to-scale into scale-to-var instantly",
      "Result card pairs each conversion with its exact unit labels",
      "Equivalents sidebar shows the entered quantity in all three units",
      "Precision stays at six significant digits for grid and plant figures",
      "Reset restores the default 1 var starting value"
    ],
    "howToUse": {
      "name": "How to convert web data with Reactive Power Converter",
      "steps": [
        {
          "name": "Prepare Your web dat",
          "text": "Navigate to /reactive-power-converter on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your web data. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your web data. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed web data directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "Which units does the reactive power converter offer?",
        "answer": "Three units: var, its kilowatt-scale multiple for larger grid and plant figures, and mechanical horsepower."
      },
      {
        "question": "How do I flip a var-to-scale conversion around?",
        "answer": "Use the swap button - it exchanges the from and to units instantly, so a var-to-scale entry becomes scale-to-var without retyping the value."
      },
      {
        "question": "Why do results keep six significant digits?",
        "answer": "The precision keeps grid and plant figures compact but faithful: a value like 110,000 var stays legible while small decimals still show enough digits to be useful."
      },
      {
        "question": "Is the load data I enter used elsewhere?",
        "answer": "It is not — only the in-page conversion consumes the value, with no storage or transmission involved."
      }
    ],
    "seoDescription": "Private Reactive Power Converter: privately convert web data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "resend-api-key-tester": {
    "whatItIs": "Resend API Key Tester is a quality assurance tool that checks, validates, and tests your code and data for correctness and compliance. It operates as a fully client-side sandbox — your code and data never leaves your browser. This makes it suitable for validating sensitive data, proprietary code, or confidential documents without exposing them to third-party servers.\n\n## Why Choose Resend API Key Tester?\n\nTest your Resend API key with the emails endpoint.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your code and data remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nResend API Key Tester is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Confirm a Resend key before the next deploy starts firing emails",
      "Opens with Custom Endpoint Address selected, so the probe URL is up to you",
      "Masked key entry plus a one-click diagnostic launch",
      "The method selector spans GET and POST for custom requests",
      "200/201 responses declare the key valid; other results include a response snippet",
      "The console aborts at 8 seconds if the endpoint goes silent"
    ],
    "howToUse": {
      "name": "How to validate code and data with Resend API Key Tester",
      "steps": [
        {
          "name": "Prepare Your code and dat",
          "text": "Navigate to /api-key-tester/resend on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your code and data. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your code and data. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed code and data directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "Does the Resend tester check a specific Resend endpoint?",
        "answer": "No - the probe URL is up to you. Resend loads with Custom Endpoint Address selected, so paste the route you want and run the diagnostic."
      },
      {
        "question": "What makes a Resend key pass the diagnostic?",
        "answer": "An HTTP 200 or 201 from the URL you supplied with your key attached; other responses include a status code and a snippet of the reply."
      },
      {
        "question": "Should I test a Resend key against a sending endpoint?",
        "answer": "Prefer a read-only route: the probe has no payload editor, and a GET to a listing endpoint confirms authorization without touching email state."
      },
      {
        "question": "Can SopKit see the Resend key I type into this tester?",
        "answer": "It is used only for the single verification call to the endpoint you enter and is not stored anywhere by SopKit."
      }
    ],
    "seoDescription": "Private Resend API Key Tester: privately validate code and data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "restaurant-menu-description-generator": {
    "whatItIs": "Menu Description Generator is a creative online tool that helps you generate content instantly. Unlike SaaS platforms that require accounts, subscriptions, or data collection, this generator processes everything on your device. It is designed for content creators, marketers, students, and professionals who need quick, high-quality content without compromising their privacy or spending money on premium tools.\n\n## Why Choose Menu Description Generator?\n\nGenerate optimized menu description generator details. Instantly copy or share customized outputs.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your content remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nMenu Description Generator is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Composes three styled write-ups per dish — gourmet, comfort-food, and fresh/light angles",
      "Your dish name slots into every description so the copy stays about your plate",
      "The gourmet version talks searing technique, local herbs, and elegant plating",
      "Comfort copy sells a rich broth and piping-hot, home-style warmth",
      "The fresh take leans on crisp greens and a house vinaigrette finish",
      "Copy any version with its own button for printed or online menus"
    ],
    "howToUse": {
      "name": "How to generate content with Menu Description Generator",
      "steps": [
        {
          "name": "Prepare Your conten",
          "text": "Navigate to /restaurant-menu-description-generator on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your content. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your content. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed content directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "How many menu descriptions does one dish get?",
        "answer": "Three styled write-ups per dish: gourmet, comfort-food, and fresh/light angles. Your dish name slots into every description so the copy stays about your plate."
      },
      {
        "question": "How do the three menu description voices differ?",
        "answer": "Gourmet copy talks searing technique, local herbs, and elegant plating; comfort copy sells rich broth and home-style warmth; the fresh take leans on crisp greens and house vinaigrette."
      },
      {
        "question": "Can I use the same description on printed and online menus?",
        "answer": "Yes, copy any version with its own button and paste it wherever the menu lives. Edit the wording to match your kitchen's actual ingredients before printing."
      },
      {
        "question": "Does the dish info I type for menu copy stay on my device?",
        "answer": "Descriptions are rendered in your browser from the dish text you enter, and they last only until the page is closed unless you copy them out."
      }
    ],
    "seoDescription": "Private Menu Description: privately generate content entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "sendgrid-api-key-tester": {
    "whatItIs": "SendGrid API Key Tester is a quality assurance tool that checks, validates, and tests your code and data for correctness and compliance. It operates as a fully client-side sandbox — your code and data never leaves your browser. This makes it suitable for validating sensitive data, proprietary code, or confidential documents without exposing them to third-party servers.\n\n## Why Choose SendGrid API Key Tester?\n\nTest your SendGrid API key with the mail send endpoint.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your code and data remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nSendGrid API Key Tester is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Verify a SendGrid key before connecting it to your mail pipeline",
      "The tester loads on the custom endpoint preset for maximum flexibility",
      "Paste the key behind the mask and run the connection diagnostic",
      "Both GET and POST probes are supported for custom endpoints",
      "A 200/201 reply means the key is authorized; other codes print the failure context",
      "Timeout handling caps any request at 8 seconds"
    ],
    "howToUse": {
      "name": "How to validate code and data with SendGrid API Key Tester",
      "steps": [
        {
          "name": "Prepare Your code and dat",
          "text": "Navigate to /api-key-tester/sendgrid on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your code and data. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your code and data. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed code and data directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "How do I check a SendGrid key when the mail send endpoint is not wired in?",
        "answer": "Paste whichever SendGrid API URL you want probed - the tester loads on the custom endpoint preset - and supply the key in the masked field."
      },
      {
        "question": "Which authorization scheme does the SendGrid probe use?",
        "answer": "The generic Bearer scheme: the key is placed in an Authorization header, matching what SendGrid's v3 REST API expects."
      },
      {
        "question": "What happens on a 401 from SendGrid?",
        "answer": "It appears as an authorization failure in the console with the HTTP status and a trimmed response body. Only 200 or 201 flips the panel to the valid state."
      },
      {
        "question": "What does SopKit do with my SendGrid key after the test?",
        "answer": "Nothing - the key is spent on one request to the URL you typed and is not saved, logged, or reused."
      }
    ],
    "seoDescription": "Private SendGrid API Key Tester: privately validate code and data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "slogan-generator": {
    "whatItIs": "Slogan Generator is a creative online tool that helps you generate content instantly. Unlike SaaS platforms that require accounts, subscriptions, or data collection, this generator processes everything on your device. It is designed for content creators, marketers, students, and professionals who need quick, high-quality content without compromising their privacy or spending money on premium tools.\n\n## Why Choose Slogan Generator?\n\nGenerate optimized slogan generator details. Instantly copy or share customized outputs.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your content remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nSlogan Generator is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Enter a brand name and eight slogan patterns build around it immediately",
      "Angles cover aspiration, growth, excellence, value, and choice, from Simply the Best to Redefining Excellence",
      "A fallback sample name loads when the field is empty so the formats are easy to study",
      "Each tagline has its own copy button for quick grabbing",
      "Change the name and rerun to refresh all eight around the new brand"
    ],
    "howToUse": {
      "name": "How to generate content with Slogan Generator",
      "steps": [
        {
          "name": "Prepare Your conten",
          "text": "Navigate to /slogan-generator on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your content. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your content. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed content directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "How many slogans come out of one brand name?",
        "answer": "Eight slogan patterns build around the brand name immediately, spanning aspiration, growth, excellence, value, and choice. Each tagline has its own copy button."
      },
      {
        "question": "What do the slogan angles sound like?",
        "answer": "Examples run from Simply the Best to Redefining Excellence. Change the name and rerun to refresh all eight around the new brand."
      },
      {
        "question": "What shows up if I generate with an empty field?",
        "answer": "A fallback sample name loads when the field is empty so the formats are easy to study first. Enter your own brand to replace it."
      },
      {
        "question": "Does the brand name I enter for slogans get tracked anywhere?",
        "answer": "Taglines are formatted in your browser around the name you type and copying happens on your device, so the name never reaches a SopKit server."
      }
    ],
    "seoDescription": "Private Slogan: privately generate content entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "snov-io-api-key-tester": {
    "whatItIs": "Snov.io API Key Tester is a quality assurance tool that checks, validates, and tests your code and data for correctness and compliance. It operates as a fully client-side sandbox — your code and data never leaves your browser. This makes it suitable for validating sensitive data, proprietary code, or confidential documents without exposing them to third-party servers.\n\n## Why Choose Snov.io API Key Tester?\n\nTest your Snov.io API key with the leads endpoint.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your code and data remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nSnov.io API Key Tester is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Test Snov.io credentials before drip campaigns or lead exports depend on them",
      "Since Snov.io is not a preset, diagnostics start in custom endpoint mode",
      "Provide the API URL, paste the key into the masked field, and launch the test",
      "GET and POST choices cover common probe patterns",
      "HTTP 200/201 confirms the key; failures show the status plus up to 160 characters",
      "Hanging requests end at the 8-second timeout with a clear explanation"
    ],
    "howToUse": {
      "name": "How to validate code and data with Snov.io API Key Tester",
      "steps": [
        {
          "name": "Prepare Your code and dat",
          "text": "Navigate to /api-key-tester/snov-io on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your code and data. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your code and data. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed code and data directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "Since Snov.io has no preset, what do I need to test a key?",
        "answer": "An API URL to probe plus the key itself. Diagnostics start in custom endpoint mode, and the request is issued as GET or POST with a Bearer header."
      },
      {
        "question": "What happens if Snov.io returns a non-2xx status?",
        "answer": "The console shows the HTTP status and up to 160 characters of the response, so a scope problem reads differently from an invalid key."
      },
      {
        "question": "What if the Snov.io host never answers?",
        "answer": "The 8-second timeout ends the request with a clear explanation instead of leaving the diagnostics running indefinitely."
      },
      {
        "question": "Is my Snov.io key stored by SopKit when I run this checker?",
        "answer": "No store is involved - the key travels once to the endpoint you specify and is not retained afterward."
      }
    ],
    "seoDescription": "Private Snov.io API Key Tester: privately validate code and data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "sparkpost-api-key-tester": {
    "whatItIs": "SparkPost API Key Tester is a quality assurance tool that checks, validates, and tests your code and data for correctness and compliance. It operates as a fully client-side sandbox — your code and data never leaves your browser. This makes it suitable for validating sensitive data, proprietary code, or confidential documents without exposing them to third-party servers.\n\n## Why Choose SparkPost API Key Tester?\n\nTest your SparkPost API key with the transmissions endpoint.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your code and data remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nSparkPost API Key Tester is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Test a SparkPost key before campaigns or transactional sends go through it",
      "The page opens on the custom endpoint preset, ready for a SparkPost API URL",
      "Paste the key into the masked input and start the diagnostic run",
      "Choose GET or POST for the outgoing request",
      "200/201 gets the valid-key panel; everything else shows code and server detail",
      "Unresponsive endpoints are cut loose after 8 seconds"
    ],
    "howToUse": {
      "name": "How to validate code and data with SparkPost API Key Tester",
      "steps": [
        {
          "name": "Prepare Your code and dat",
          "text": "Navigate to /api-key-tester/sparkpost on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your code and data. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your code and data. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed code and data directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "Does the tester hit SparkPost's transmissions endpoint automatically?",
        "answer": "No - SparkPost is not one of the hardwired providers, so the page opens on the custom endpoint preset and you name the exact URL to probe."
      },
      {
        "question": "Can I pick the HTTP method for a SparkPost check?",
        "answer": "Yes - GET or POST, with the key attached as a Bearer token. No request body is sent either way, so pick a route that works with an empty request."
      },
      {
        "question": "What counts as a passing SparkPost result?",
        "answer": "HTTP 200 or 201 from your chosen endpoint. Everything else is shown as a failure with the status code and a slice of the server's response."
      },
      {
        "question": "Where is the SparkPost key sent when I press the run button?",
        "answer": "To the endpoint URL you entered, in one request - SopKit does not store the key."
      }
    ],
    "seoDescription": "Private SparkPost API Key Tester: privately validate code and data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "sql-formatter": {
    whatItIs: `SQL Formatter & Beautifier is a client-side query formatting tool that restructures dense or unorganized SQL statements into clean, readable code. It supports 11 SQL dialects—including MySQL, PostgreSQL, SQLite, T-SQL, MariaDB, Oracle PL/SQL, IBM DB2, Amazon Redshift, Spark SQL, and Google BigQuery—with configurable indentation and keyword casing.

## Clean Queries for Code Reviews and Debugging

Messy SQL statements extracted from application logs, ORM queries, or analytics dashboards are hard to audit and prone to syntax errors. This formatter breaks long statements across logical clauses (\`SELECT\`, \`FROM\`, \`WHERE\`, \`GROUP BY\`, \`ORDER BY\`), aligns joins, and standardizes indentation so you can quickly inspect conditions, subqueries, and table references.

## Dialect Support and Local Privacy

Different database engines enforce distinct syntax nuances, from backtick identifiers in MySQL to dollar-quoting and window functions in PostgreSQL and BigQuery. The formatter dynamically applies language-specific parsing rules to keep your queries syntactically valid. Everything executes locally in your browser using client-side JavaScript, ensuring confidential database schemas, internal table names, and query values are never sent over the network.`,
    features: [
      `Format queries across 11 dialects: Standard SQL, MySQL, PostgreSQL, SQLite, MariaDB, T-SQL, PL/SQL, DB2, Redshift, Spark, and BigQuery`,
      `Adjustable indentation with 2-space or 4-space tab formatting`,
      `Keyword casing control: transform SQL keywords to uppercase, lowercase, or preserve original casing`,
      `Instant syntax validation with inline error diagnostics for malformed statements`,
      `One-click copy to clipboard and downloadable .sql query files`,
      `Runs entirely client-side without sending queries or schema structures to external servers`,
    ],
    howToUse: {
      name: `How to format and beautify SQL queries`,
      steps: [
        { name: `Paste SQL Query`, text: `Enter or paste your raw or unformatted SQL query into the input editor on the left.` },
        { name: `Select Database Dialect`, text: `Choose your database engine from the dialect dropdown (e.g., PostgreSQL, MySQL, SQLite, BigQuery, or T-SQL).` },
        { name: `Configure Spacing and Case`, text: `Set your preferred indentation (2 or 4 spaces) and choose whether to force keywords to UPPERCASE, lowercase, or keep as typed.` },
        { name: `Copy or Download`, text: `Review the formatted query in the preview panel, then copy the result directly to your clipboard or download it as a .sql file.` },
      ],
    },
    faqs: [
      { question: `Which SQL dialects are supported by this formatter?`, answer: `The formatter supports Standard SQL, MySQL, PostgreSQL, SQLite, MariaDB, Transact-SQL (T-SQL / Microsoft SQL Server), Oracle PL/SQL, IBM DB2, Amazon Redshift, Spark SQL, and Google BigQuery.` },
      { question: `Does formatting change the logic or output of my database query?`, answer: `No. The formatter only adjusts whitespace, indentation, line breaks, and optionally keyword casing. It preserves table names, field aliases, string literals, and comment blocks without altering execution logic.` },
      { question: `Are my database queries, table names, or credentials sent to a server?`, answer: `No. All query parsing and indentation are executed strictly inside your browser session using a client-side JavaScript formatting engine. No SQL text, table identifiers, or database parameters are ever transmitted to any remote server.` },
      { question: `Can the formatter handle complex subqueries and nested joins?`, answer: `Yes. The formatting engine parses nested parentheses, subqueries, CTEs (Common Table Expressions using WITH clauses), and complex JOIN conditions, indenting each hierarchical block to enhance visual clarity.` },
      { question: `What happens if my SQL query contains a syntax error?`, answer: `If the query contains unclosed quotes, unbalanced parentheses, or syntax invalid for the selected dialect, the tool displays an inline error message pointing out the syntax issue so you can resolve it before copying.` },
    ],
    seoDescription: `Format and beautify SQL queries online across PostgreSQL, MySQL, SQLite, T-SQL, and BigQuery. browser-based privacy with configurable spacing and casing.`,
  },
  "stripe-api-key-tester": {
    "whatItIs": "Stripe API Key Tester is a quality assurance tool that checks, validates, and tests your code and data for correctness and compliance. It operates as a fully client-side sandbox — your code and data never leaves your browser. This makes it suitable for validating sensitive data, proprietary code, or confidential documents without exposing them to third-party servers.\n\n## Why Choose Stripe API Key Tester?\n\nTest your Stripe API key with the charges endpoint.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your code and data remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nStripe API Key Tester is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Runs a read-only GET against Stripe's /v1/charges endpoint with limit=1",
      "The Stripe (v1/charges) preset is preloaded for immediate testing",
      "Keys are sent with the Authorization Bearer scheme Stripe's REST API expects",
      "HTTP 200 confirms the key, and the console prints the numeric status either way",
      "Stripe's error description is trimmed to 160 characters when a key is rejected",
      "The request is aborted after 8 seconds if Stripe does not respond"
    ],
    "howToUse": {
      "name": "How to validate code and data with Stripe API Key Tester",
      "steps": [
        {
          "name": "Prepare Your code and dat",
          "text": "Navigate to /api-key-tester/stripe on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your code and data. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your code and data. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed code and data directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "Which Stripe endpoint and request does the preset run?",
        "answer": "A read-only GET to https://api.stripe.com/v1/charges?limit=1, authorized with your secret key as a Bearer token - no charge is created by a listing call."
      },
      {
        "question": "Can I test a restricted Stripe key?",
        "answer": "Yes, but the verdict reflects the endpoint used: a restricted key without charge-read permission will fail the /v1/charges probe even though it is valid elsewhere."
      },
      {
        "question": "Why does Stripe expect a secret key rather than a publishable key?",
        "answer": "The probe hits an account-level REST endpoint with Bearer authorization, which is the scheme of Stripe secret keys. Publishable keys are not accepted for that call and will be refused."
      },
      {
        "question": "Is my Stripe secret key exposed by running this test?",
        "answer": "It is placed in the Authorization header of a single request to api.stripe.com for the charges probe, and SopKit neither stores nor logs it."
      }
    ],
    "seoDescription": "Private Stripe API Key Tester: privately validate code and data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "text-to-hex-converter": {
    whatItIs: `Text to HEX Converter transforms plain text characters into hexadecimal byte sequences (base-16). Each character is translated into a two-digit hexadecimal value from 00 to FF. For instance, the word "SopKit" converts directly into 53 6F 70 4B 69 74.

Developers and systems programmers frequently rely on hexadecimal formatting to examine binary payloads, format byte arrays for C and Rust applications, inspect network packet headers, and audit cryptographic test vectors. Because each hex digit maps directly to 4 bits of binary data, two hexadecimal digits represent one full byte (8 bits), providing a clean, human-readable view of raw memory contents.

## Hexadecimal Byte Formatting

The converter offers versatile formatting controls to match your programming workflow:
- Space separation creates distinct pairs (e.g., 48 65 6C 6C 6F) ideal for inspection and debugging.
- Continuous strings remove all spaces (e.g., 48656C6C6F) for use in cryptographic hashes, secret tokens, or query parameters.
- Comma separation formats bytes for pasting into C-style byte arrays (e.g., 0x48, 0x65...).
- Line breaks display one byte per row for tabular comparisons and diffing.

A bi-directional Swap button in the toolbar lets you switch instantly to Hex to Text decoding mode without losing your working context.`,
    features: [
      `Translates text characters into clean two-digit hexadecimal byte representations (base-16)`,
      `Configurable byte delimiters: space-separated, continuous string, comma-separated, or newline`,
      `Reciprocal Swap feature to switch immediately between Text to Hex and Hex to Text decoding`,
      `Built-in sample button to verify encoding behavior on representative input strings`,
      `Instant clipboard copy and plain text download for easy export into firmware or source code`,
      `100% browser-based execution with zero remote transmission, cookies, or data storage`,
    ],
    howToUse: {
      name: `How to convert plain text into hexadecimal bytes`,
      steps: [
        { name: `Enter Plain Text`, text: `Type or paste your text into the Plain Text input area.` },
        { name: `Choose Delimiter Style`, text: `Select space, none, comma, or newline depending on your desired output formatting.` },
        { name: `Copy Hex Output`, text: `Click Copy to copy the formatted hex string to your clipboard or Download to save it as a text file.` },
      ],
    },
    faqs: [
      { question: `Why does each character produce two hexadecimal digits?`, answer: `In 8-bit character encodings, each character occupies one byte (8 bits). A single hexadecimal digit represents 4 bits (a nibble), so two hex digits (00 through FF) represent an entire byte.` },
      { question: `How are spaces and punctuation encoded in hex?`, answer: `A standard ASCII space converts to 20 in hexadecimal. Common punctuation marks follow ASCII standards, such as 21 for exclamation mark, 2C for comma, and 2E for period.` },
      { question: `Can I produce a continuous hex string without spaces?`, answer: `Yes. Select the "none" delimiter option to output continuous uninterrupted hex characters, which is standard for hashes, signatures, and hexadecimal tokens.` },
      { question: `Can I convert a hex string back into plain text?`, answer: `Yes. Click the Swap button in the top toolbar to switch into Hex to Text mode and paste your hex bytes.` },
      { question: `Does conversion support long texts and payloads?`, answer: `Yes. Conversion runs locally in your browser memory, so you can process paragraphs, logs, or payload strings instantly without size restrictions.` },
    ],
    seoDescription: `Convert text to hexadecimal bytes online. Free client-side text to hex converter with delimiter controls, copy, and instant bi-directional decoding.`,
  },
  "twilio-api-key-tester": {
    "whatItIs": "Twilio API Key Tester is a quality assurance tool that checks, validates, and tests your code and data for correctness and compliance. It operates as a fully client-side sandbox — your code and data never leaves your browser. This makes it suitable for validating sensitive data, proprietary code, or confidential documents without exposing them to third-party servers.\n\n## Why Choose Twilio API Key Tester?\n\nTest your Twilio Account SID and Auth Token with the messages endpoint.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your code and data remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nTwilio API Key Tester is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Check Twilio API credentials before shipping SMS or voice integrations",
      "Defaults to the custom endpoint option, so you control the exact URL probed",
      "The credential field is masked; put a single API key or token value inside",
      "Probes fire as GET or POST and carry a Bearer header built from your key",
      "A 200 or 201 verdict appears in the console; other codes log the response",
      "The call is abandoned after 8 seconds when the host goes quiet"
    ],
    "howToUse": {
      "name": "How to validate code and data with Twilio API Key Tester",
      "steps": [
        {
          "name": "Prepare Your code and dat",
          "text": "Navigate to /api-key-tester/twilio on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your code and data. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your code and data. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed code and data directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "Does the tester verify a Twilio Account SID and Auth Token pair?",
        "answer": "One value per run: whatever you paste is sent in a Bearer header. If your endpoint expects HTTP Basic with a SID and token, that pairing is not assembled by the tester."
      },
      {
        "question": "Where should I point the Twilio probe?",
        "answer": "You control the URL since the page defaults to the custom endpoint option. Pick a Twilio API route that answers 200 or 201 for a valid credential."
      },
      {
        "question": "What does a 200 or 201 from the Twilio probe actually prove?",
        "answer": "That the endpoint answered with your value attached - it validates the credential for that request, not for every Twilio product or permission on the account."
      },
      {
        "question": "What happens to the Twilio credential I paste while testing?",
        "answer": "It is used for the one request to your specified endpoint and is not stored by SopKit, so no cleanup is needed afterward."
      }
    ],
    "seoDescription": "Private Twilio API Key Tester: privately validate code and data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "url-encoder-decoder": {
    "whatItIs": "URL Encoder Decoder is a lightweight browser utility for converting text and web addresses between raw UTF-8 characters and percent-encoded URI strings. It allows developers, digital marketers, and API testers to quickly encode reserved query parameters or decode URL-encoded links.\n\n## Percent-Encoding for Web Standards and APIs\n\nURLs only support a limited set of ASCII characters. Special characters such as spaces, ampersands, slashes, question marks, and non-ASCII Unicode glyphs must be percent-encoded (e.g., converting spaces to `%20` or `+`, and `&` to `%26`) to prevent query parameters from breaking web routers and HTTP requests. This tool leverages browser-native encoding standards to ensure full compliance with RFC 3986.\n\n## Private Client-Side Transformations\n\nWhether you are debugging OAuth redirect URIs, inspecting tracking parameters in analytics URLs, or decoding access tokens contained inside query strings, data privacy is paramount. Because URL Encoder Decoder operates entirely within your browser, your links, tokens, and parameter values never touch an external server or logging system.",
    "features": [
      "One input box handles both directions with URL Encode and URL Decode buttons side by side",
      "Turns spaces, ampersands, question marks, and other reserved symbols into percent escapes",
      "Decoding restores a percent-encoded link to readable URLs and query strings",
      "Result panel keeps the converted string ready with a dedicated copy button",
      "Handles full addresses, lone query parameters, or plain text fragments alike",
      "Sample string loads a URL with a space and an ampersand for instant testing"
    ],
    "howToUse": {
      "name": "How to encode and decode URLs and parameters",
      "steps": [
        {
          "name": "Enter URL or Query String",
          "text": "Paste your web address, query parameter, or encoded text into the input field."
        },
        {
          "name": "Choose Action",
          "text": "Click \"URL Encode\" to turn spaces and reserved characters into percent codes, or \"URL Decode\" to restore readable text."
        },
        {
          "name": "Verify and Copy",
          "text": "Check the transformed string in the Result box and click \"Copy Result\" to copy it to your clipboard."
        }
      ]
    },
    "faqs": [
      {
        "question": "What is the difference between URL encoding and URL decoding?",
        "answer": "URL encoding (percent-encoding) replaces unsafe or reserved characters with a percent sign followed by their two-digit hexadecimal ASCII representation (e.g., space becomes %20). URL decoding reverses this process, converting hexadecimal escape codes back into human-readable characters."
      },
      {
        "question": "Why do query parameters need to be encoded?",
        "answer": "Characters like '&', '=', '?', and '/' have structural meaning in HTTP URLs. If parameter values contain these characters without percent-encoding, web servers and routers misinterpret them as parameter delimiters, causing broken requests or application errors."
      },
      {
        "question": "Does this tool use encodeURI or encodeURIComponent?",
        "answer": "This tool uses encodeURIComponent, which encodes all characters with special meaning in URI query components (including /, ?, #, &, and =). This ensures values intended for query strings can be safely passed without syntax collisions."
      },
      {
        "question": "Are my URLs, query tokens, or API keys stored anywhere?",
        "answer": "No. All conversions happen entirely in your local browser runtime. No data is sent over the network, logged in server analytics, or saved to external databases."
      },
      {
        "question": "What causes an 'Invalid URI characters' error during decoding?",
        "answer": "This error occurs if the input contains a percent sign '%' not followed by two valid hexadecimal digits, or if a multi-byte UTF-8 sequence is truncated midway through the encoded string."
      },
      {
        "question": "Are the links I encode or decode logged anywhere?",
        "answer": "The conversion is applied browser-local to whatever you paste, so links are never fetched, stored, or logged by SopKit; only the output pane holds the result."
      }
    ],
    "seoDescription": "Encode and decode URLs and query parameters online with RFC 3986 compliance. Convert spaces to %20 and decode percent-encoded links securely in your browser."
  },
  "uuid-generator": {
    whatItIs: `UUID/GUID Generator is a client-side tool for generating cryptographically secure Version 4 Universally Unique Identifiers (UUIDs / GUIDs). Built on the browser-native Web Cryptography API, it produces random 128-bit identifiers compliant with RFC 4122.

## Cryptographically Secure Random Identifiers

Unlike pseudorandom generators that rely on timestamp seeds or simple PRNGs, this tool uses \`crypto.randomUUID()\` backed by your operating system's entropy pool. Every generated UUID v4 has 122 bits of cryptographically strong randomness, making the probability of generating a duplicate identifier practically zero (less than one in several quintillion).

## Standard RFC 4122 v4 Format

Each generated string adheres to the standard 36-character 8-4-4-4-12 canonical format (e.g., \`xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx\`), where the 13th character indicates version 4 and the 17th character indicates variant 1. These identifiers are immediately ready to use as primary keys in PostgreSQL or MongoDB, distributed transaction tracking IDs, session tokens, or API test payloads.`,
    features: [
      `Generates standard RFC 4122 Version 4 UUIDs (GUIDs) with 122 bits of cryptographic entropy`,
      `Uses browser-native Web Cryptography API (crypto.randomUUID) with fallback support`,
      `Outputs canonical 36-character hexadecimal format with hyphens (8-4-4-4-12)`,
      `Instant generation with one-click copy to clipboard and toast feedback`,
      `Zero network requests: generated entirely in browser memory for complete privacy`,
      `Ideal for database primary keys, distributed tracing, idempotency keys, and testing`,
    ],
    howToUse: {
      name: `How to generate random UUID v4 identifiers`,
      steps: [
        { name: `Generate Identifier`, text: `Click the "Generate UUID" button to produce a fresh, cryptographically secure RFC 4122 v4 UUID.` },
        { name: `Inspect Output`, text: `Verify the generated 36-character UUID string in the output field.` },
        { name: `Copy to Clipboard`, text: `Click "Copy" to immediately copy the generated UUID to your clipboard for your database, API, or codebase.` },
      ],
    },
    faqs: [
      { question: `What is a Version 4 UUID (GUID)?`, answer: `A Version 4 UUID (Universally Unique Identifier) is a 128-bit identifier generated using random or pseudo-random numbers in accordance with RFC 4122. In Microsoft ecosystems, it is commonly referred to as a GUID (Globally Unique Identifier).` },
      { question: `How likely is a collision with a UUID v4?`, answer: `The collision probability is vanishingly small. Because UUID v4 contains 122 bits of random entropy, you would need to generate approximately 2.71 quintillion UUIDs before having a 50% chance of a single collision.` },
      { question: `How are these UUIDs generated securely?`, answer: `The generator utilizes the browser's crypto.randomUUID() method, which draws cryptographically secure random values directly from the underlying operating system's entropy pool.` },
      { question: `Are the generated UUIDs sent or logged on any server?`, answer: `No. UUID generation is executed entirely within your browser memory. SopKit never transmits, logs, or stores generated identifiers on remote servers.` },
      { question: `Can I use these UUIDs as database primary keys?`, answer: `Yes. RFC 4122 v4 UUIDs are widely used as primary keys in databases like PostgreSQL (native UUID type), MySQL, SQL Server (UNIQUEIDENTIFIER), and NoSQL databases like MongoDB.` },
    ],
    seoDescription: `Generate cryptographically secure RFC 4122 UUID v4 and GUID strings online. browser-based privacy using native Web Crypto for databases and APIs.`,
  },
  "youtube-thumbnail-downloader": {
    "whatItIs": "Youtube Thumbnail Downloader lets you save YouTube content from various online platforms directly to your device. The tool processes URLs entirely client-side — it retrieves publicly accessible media streams and saves them locally. It is designed for downloading your own content, freely licensed media, or publicly shared material that you have the legal right to access offline. No account, installation, or subscription is required.\n\n## Why Choose Youtube Thumbnail Downloader?\n\nFree, high-speed online downloader to save and download media content from platforms using the Youtube Thumbnail Downloader. No registration, 100% secure client-side browser processing.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your YouTube content remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nYoutube Thumbnail Downloader is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Pull four thumbnail sizes from a watch, embed, or youtu.be link",
      "Resolution set covers max-res 1080p/720p, SD 480p, HQ 360p, and MQ 180p",
      "Each option renders its own preview image before you commit",
      "Download button saves as youtube-thumbnail-<video ID>.jpg",
      "Open Link button shows the source image in a new tab",
      "Unavailable max-res files hide themselves instead of showing a broken card"
    ],
    "howToUse": {
      "name": "How to download YouTube content with Youtube Thumbnail Downloader",
      "steps": [
        {
          "name": "Prepare Your YouTube conten",
          "text": "Navigate to /youtube-thumbnail-downloader on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your YouTube content. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your YouTube content. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed YouTube content directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "Which thumbnail sizes can I pull from a video?",
        "answer": "Four sizes from a watch, embed or youtu.be link: max-res 1080p/720p, SD 480p, HQ 360p and MQ 180p."
      },
      {
        "question": "What if the max-resolution thumbnail does not exist?",
        "answer": "Unavailable max-res files hide themselves instead of showing a broken card, so the smaller sizes still work."
      },
      {
        "question": "How is a saved thumbnail named?",
        "answer": "The download button saves as youtube-thumbnail-<video ID>.jpg, and each option renders its own preview before you commit."
      },
      {
        "question": "Does the thumbnail download route through SopKit's servers?",
        "answer": "The video ID is parsed in your browser and the image links point straight at YouTube's image host, so the pictures load on your machine without being relayed through us."
      }
    ],
    "seoDescription": "Private Youtube Thumbnail Downloader: privately download YouTube content entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "zendesk-api-key-tester": {
    "whatItIs": "Zendesk API Key Tester is a quality assurance tool that checks, validates, and tests your code and data for correctness and compliance. It operates as a fully client-side sandbox — your code and data never leaves your browser. This makes it suitable for validating sensitive data, proprietary code, or confidential documents without exposing them to third-party servers.\n\n## Why Choose Zendesk API Key Tester?\n\nTest your Zendesk API token with the tickets endpoint.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your code and data remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nZendesk API Key Tester is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Verify Zendesk API access before automating ticket triage or reporting",
      "The page starts on Custom Endpoint Address, putting the probe path in your hands",
      "Paste the key into the password-masked field and run connection diagnostics",
      "GET and POST both work for the custom request",
      "HTTP 200/201 validates the key; refusals show the status with a short response slice",
      "Any request still pending at 8 seconds is cancelled and flagged"
    ],
    "howToUse": {
      "name": "How to validate code and data with Zendesk API Key Tester",
      "steps": [
        {
          "name": "Prepare Your code and dat",
          "text": "Navigate to /api-key-tester/zendesk on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your code and data. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your code and data. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed code and data directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "Can I check a Zendesk API token without a preset endpoint?",
        "answer": "Yes - the page starts on Custom Endpoint Address, so paste the Zendesk API URL you want probed, put the token in the masked field and run diagnostics."
      },
      {
        "question": "Does the Zendesk probe support POST as well as GET?",
        "answer": "Both are available for the custom request, and the Bearer header is built from whatever you paste into the token field."
      },
      {
        "question": "What should I look at if the Zendesk check reports a failure?",
        "answer": "The failure card's status code and response slice: a 401 points at the token, while a 404 usually means the URL path is wrong."
      },
      {
        "question": "Does SopKit retain the Zendesk key that I test here?",
        "answer": "No retention occurs - the key is sent to the endpoint you type for one request only and is never stored."
      }
    ],
    "seoDescription": "Private Zendesk API Key Tester: privately validate code and data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "zoominfo-api-key-tester": {
    "whatItIs": "ZoomInfo API Key Tester is a quality assurance tool that checks, validates, and tests your code and data for correctness and compliance. It operates as a fully client-side sandbox — your code and data never leaves your browser. This makes it suitable for validating sensitive data, proprietary code, or confidential documents without exposing them to third-party servers.\n\n## Why Choose ZoomInfo API Key Tester?\n\nTest your ZoomInfo API key with the contacts endpoint.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your code and data remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nZoomInfo API Key Tester is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Check ZoomInfo credentials before enriching your go-to-market pipeline",
      "Since ZoomInfo has no built-in preset, the custom endpoint option is selected on load",
      "Enter the ZoomInfo API URL you want probed and paste the key into the masked field",
      "The probe may be sent as GET or POST with a Bearer authorization header",
      "200/201 replies produce the valid-key banner; other outcomes include the HTTP code",
      "CORS or timeout trouble is reported distinctly from an invalid key"
    ],
    "howToUse": {
      "name": "How to validate code and data with ZoomInfo API Key Tester",
      "steps": [
        {
          "name": "Prepare Your code and dat",
          "text": "Navigate to /api-key-tester/zoominfo on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your code and data. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your code and data. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed code and data directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "Which ZoomInfo URL does the tester call?",
        "answer": "None by default - ZoomInfo is custom-only here, so the API URL field is yours. Enter the resource you want checked and paste the key in the masked input."
      },
      {
        "question": "How are CORS, timeout and invalid-key outcomes separated?",
        "answer": "The console treats them as different cases: cross-origin blocking is flagged with a hint, slow requests end in a timeout, and a refused key arrives with its HTTP code."
      },
      {
        "question": "Can I test a ZoomInfo key for a specific API entitlement?",
        "answer": "Indirectly - the verdict covers the URL you permit the probe to hit. Choose an endpoint that represents the entitlement you care about, since scopes are not inspected separately."
      },
      {
        "question": "Where does my ZoomInfo key go when I hit Run Connection Diagnostics?",
        "answer": "To precisely one destination, the endpoint URL you entered, for a single verification call, and SopKit does not store it."
      }
    ],
    "seoDescription": "Private ZoomInfo API Key Tester: privately validate code and data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "ai-video-summarizer": {
    "whatItIs": "AI Video Summarizer is a free online tool that extracts key points, topics, and timestamps from video content using advanced AI analysis. Whether you need to summarize a YouTube lecture, meeting recording, or conference talk, this tool processes video transcripts to deliver concise, structured summaries.\n\n## Why Choose AI Video Summarizer?\n\nSave hours of watch time by getting the essence of any video in seconds. Our AI analyzes video transcripts to identify main topics, key arguments, action items, and important timestamps. All processing is done client-side for complete privacy — your video data never leaves your browser.\n\n## Who Is It For?\n\nAI Video Summarizer is built for students, researchers, professionals, and content consumers who need to quickly extract information from video content without watching entire videos.",
    "features": [
      "Paste a transcript or load a .txt, .md, .srt or .vtt file up to 50MB",
      "Bullet Points, Paragraph and Executive Summary output styles",
      "Short, Medium and Detailed presets cap the number of sentences kept",
      "Sentence scoring weighs keyword frequency, cue words and text position",
      "Key Points panel ranks the top six topics as High, Medium or Low",
      "Copy button and .txt export for the generated summary"
    ],
    "howToUse": {
      "name": "How to use AI Video Summarizer",
      "steps": [
        {
          "name": "Provide video",
          "text": "Paste a YouTube URL or upload a video file to start the summarization process."
        },
        {
          "name": "Review summary",
          "text": "The AI extracts key topics, arguments, and timestamps from the video transcript."
        },
        {
          "name": "Copy or save",
          "text": "Copy the summary to your clipboard or save it for later reference."
        }
      ]
    },
    "faqs": [
      {
        "question": "How does AI Video Summarizer work?",
        "answer": "It analyzes video transcripts using AI to identify key topics, arguments, and timestamps, then generates a concise structured summary."
      },
      {
        "question": "Is my video data kept private?",
        "answer": "Yes, all processing happens client-side. Your video data never leaves your browser and is sent only where the tool page discloses."
      },
      {
        "question": "Does the summarizer send my transcript to an AI service?",
        "answer": "No — sentence scoring and summary generation run locally in the page, so your transcript text never leaves your machine."
      }
    ],
    "seoDescription": "AI Video Summarizer — summarize videos online for free. Extract key points, topics, and timestamps from YouTube and video files. privacy-focused, client-side, and no registration."
  },
  "generators": {
    whatItIs: `Pages that turn a few details into a draft: leave and resignation letters, rent receipts, a biodata, social media bios, business texts, names and small pictures.

## Templates, not a chatbot

The text generators put your words into sentences that were written before. That makes them quick and private, and it means that two people with the same details can get the same text. Change at least the opening and add one thing only you know.

The AI Image Generator is the exception. It sends your description to Pollinations, an outside service, so leave out names and other private details.

## Letters that have consequences

A resignation, a refund policy or a rent receipt can bind you. Compare the dates and amounts with your contract, and ask somebody who knows the law where you live before you publish a policy.`,
    features: [
      "Letters and papers: leave application, resignation, rent receipt, biodata, signature",
      "Business drafts: proposal, payment reminder, refund policy, review reply, slogans and names",
      "Pictures and colors: meme, avatar, pixel art, ASCII art, palette",
    ],
    howToUse: {
      name: "How to get a usable draft",
      steps: [
        { name: "Pick the paper you need", text: "The page groups them by letters, business, social profiles, pictures and fun." },
        { name: "Fill in the facts", text: "Leave a field empty if it does not apply. Most pages drop it from the result." },
        { name: "Edit, then send", text: "Read the draft once as the person who will receive it, and change what sounds like a form." },
      ],
    },
    faqs: [
      { question: "Do the text generators use AI?", answer: "No. They fill fixed patterns with your words. Only the AI Image Generator uses a model, which runs at Pollinations." },
      { question: "Is what I type sent anywhere?", answer: "Not by the text generators. The AI Image Generator sends your description to Pollinations." },
    ],
    seoDescription: "Fill in a few details and get a draft to finish: leave letters, rent receipts, biodata, bios, business texts, names and pictures.",
  },
  "developer-tools": {
    whatItIs: `Single-purpose pages for one quick look: format a JSON answer, decode a token, test a regular expression, build a cron line, make a hash or convert between number bases.

## What leaves your browser

Formatting, conversion and decoding happen on your device. Two kinds of page do send something: an API key tester sends your key to its provider, and the HTTP client sends the request you wrote to the address you entered. Neither goes through a SopKit server.

## When a command is better

For a file of a hundred megabytes, or a step you repeat, use jq for JSON, Prettier for code and openssl for hashes. A page like this is for the one quick look, on any computer, without looking up the options.`,
    features: [
      "JSON, YAML, TOML, XML and CSV: format, check, compare and convert",
      "Code: formatters, minifiers and small playgrounds for HTML, CSS and JavaScript",
      "Tokens, hashes and IDs: JWT, UUID, ULID, Base64",
      "HTTP and networks: status codes, headers, cURL conversion, subnets",
    ],
    howToUse: {
      name: "How to find the right page",
      steps: [
        { name: "Start from the data you have", text: "The groups are named after formats and jobs, such as JSON, time patterns or HTTP." },
        { name: "Use a test value", text: "Take an expired token and made-up customer data where you can." },
        { name: "Copy the result", text: "Every page has a copy button, and most can save a file." },
      ],
    },
    faqs: [
      { question: "Is my code uploaded?", answer: "Not by the formatters, converters and decoders. An API key tester and the HTTP client send what you enter to the provider or address you chose." },
      { question: "Is there an API or a command-line version?", answer: "No. Use jq, Prettier or openssl in a script." },
    ],
    seoDescription: "Format and check JSON, decode a token, test a regular expression, build a cron line or make a hash. Single-purpose pages for one quick look.",
  },
  "markdown-table-generator": {
    "whatItIs": "Markdown Table Generator is a visual spreadsheet editor for creating GitHub Flavored Markdown (GFM) tables. Writing pipe-delimited Markdown tables by hand is tedious, error-prone, and difficult to format. This interactive grid tool lets you edit rows, add columns, customize text alignment, and generate clean, perfectly aligned Markdown tables in seconds.\n\n## Effortless Markdown Documentation & README Tables\n\nTables in Markdown are essential for comparing software features, listing API parameters, displaying benchmarks, and structuring tabular data in documentation sites (such as Docusaurus, VitePress, Nextra, and GitHub READMEs).\n\n### GFM Table Syntax Explained\nGitHub Flavored Markdown uses vertical pipes (`|`) to separate columns and hyphens (`---`) to define the header separator line:\n- **Left Alignment (`:---`)**: Default text alignment for descriptions and names.\n- **Center Alignment (`:---:`)**: Ideal for status badges, boolean checkmarks, and short codes.\n- **Right Alignment (`---:`)**: Standard for numbers, currency, percentages, and metrics.\n\nOur generator computes optimal column character widths, ensuring that the raw Markdown output is cleanly formatted and easy to read even in plain text editors.",
    "features": [
      "Interactive visual spreadsheet grid for seamless data entry",
      "One-click row and column addition or removal",
      "Per-column text alignment toggles (Left, Center, Right)",
      "Automatic whitespace padding calculation for immaculate raw Markdown code",
      "Direct download of generated table.md file",
      "100% local browser execution — data never leaves your device"
    ],
    "howToUse": {
      "name": "How to create a formatted Markdown table visually",
      "steps": [
        {
          "name": "Set Column Headers",
          "text": "Click on the header cells to name your table columns."
        },
        {
          "name": "Add Rows & Cells",
          "text": "Populate the data rows with your text, numbers, or links."
        },
        {
          "name": "Configure Alignment",
          "text": "Click the alignment icon on any column header to toggle left, center, or right alignment."
        },
        {
          "name": "Copy or Download",
          "text": "Click Copy Markdown to copy the syntax to your clipboard, or click Download .md."
        }
      ]
    },
    "faqs": [
      {
        "question": "Does this table generator support GitHub Flavored Markdown (GFM)?",
        "answer": "Yes. The generated syntax fully complies with GitHub Flavored Markdown (GFM), CommonMark, GitLab, Notion, Obsidian, and standard Markdown parsers."
      },
      {
        "question": "How does column alignment work in Markdown?",
        "answer": "Alignment is defined in the separator row beneath the headers. Colons on the left (:---) align left, colons on both sides (:---:) align center, and colons on the right (---:) align right."
      },
      {
        "question": "Can I include links or formatting inside table cells?",
        "answer": "Yes! You can input standard Markdown inline formatting such as **bold**, *italic*, `code`, and [links](url) directly into any cell."
      },
      {
        "question": "Is there a limit on how many rows I can create?",
        "answer": "No. Since all operations run locally in your browser memory, you can generate tables with dozens of rows and columns with zero lag."
      }
    ],
    "seoDescription": "Free Markdown Table Generator: build and edit GitHub Flavored Markdown tables visually with alignment controls, spreadsheet grid, and copy-ready syntax."
  },
  "ai-prompt-improver": {
    "whatItIs": "AI Prompt Improver is a versatile web tool that helps you work with AI prompts efficiently. Unlike online services that track your usage and collect data, this tool runs on your device, in your browser. It is designed to provide a fast, private, and straightforward solution for common AI prompts tasks without requiring signups, payments, or software installations.\n\n## Why Choose AI Prompt Improver?\n\nScore any AI prompt on role, context, constraints, and output format, then rewrite it with proven frameworks like RTF and TAG in one click. Free and 100% browser-based.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your AI prompts remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nAI Prompt Improver is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Scores a prompt out of 100 across role, context, constraints, format, and examples",
      "Each dimension is worth 20 points and shows a detected or missing badge",
      "Total color-codes red, amber, or emerald around the 40 and 80 marks",
      "Improve Prompt rebuilds detected parts into Task, Role, Context, Constraints, and Format sections",
      "Missing dimensions are filled with bracketed placeholder suggestions you edit before sending",
      "Constraint sentences become bullet items when must, only, or avoid wording is found"
    ],
    "howToUse": {
      "name": "How to use AI prompts with AI Prompt Improver",
      "steps": [
        {
          "name": "Prepare Your AI prompt",
          "text": "Navigate to /ai-prompt-improver on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your AI prompts. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your AI prompts. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed AI prompts directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "How is an AI prompt scored by this tool?",
        "answer": "It scores out of 100 across role, context, constraints, format, and examples, with each dimension worth 20 points and marked detected or missing."
      },
      {
        "question": "What does the Improve Prompt action do to my draft?",
        "answer": "It rebuilds detected parts into Task, Role, Context, Constraints, and Format sections, and turns constraint sentences into bullet items. Missing dimensions are filled with bracketed placeholder suggestions."
      },
      {
        "question": "How do the color codes on the prompt score work?",
        "answer": "The total color-codes red, amber, or emerald around the 40 and 80 marks, so a weak draft is easy to spot. Each dimension badge shows which of the five parts was detected."
      },
      {
        "question": "Is my draft prompt uploaded anywhere when I click Analyze?",
        "answer": "Scoring and rewriting run with browser-local processing, so the prompt text you paste is evaluated on the page and only leaves when you copy the improved version out."
      }
    ],
    "seoDescription": "Private AI Prompt Improver: privately process AI prompts entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "few-shot-formatter": {
    "whatItIs": "Few-Shot Prompt Formatter is a free online conversion tool that transforms AI prompts from one format to another entirely within your browser. Unlike cloud-based converters that upload your files to remote servers, this tool runs on your own device, ensuring your data never leaves your computer. Whether you need to change file formats for compatibility, reduce file sizes for email attachments, or prepare assets for different platforms, this converter handles the task instantly without compromising quality.\n\n## Why Choose Few-Shot Prompt Formatter?\n\nConvert example input/output pairs into clean few-shot prompt blocks with numbered turns, XML tags, or markdown separators for better model performance.. What sets SopKit apart is our commitment to privacy-focused, browser-based processing (most tools process on-device). SopKit does none of this. Your AI prompts remain on your device from start to finish. No server uploads. No AI training. No data collection.\n\n## Who Is It For?\n\nFew-Shot Prompt Formatter is built for privacy-conscious users who need reliable results without compromising their data. Whether you are a professional working with confidential documents, a student preparing academic submissions, or a casual user who simply values their privacy, this tool delivers the functionality you need without tracking, ads, data harvesting, or AI model training. It is also ideal for developers who need to process sensitive data without exposing it to third-party infrastructure.",
    "features": [
      "Example pairs can be added up to twelve and removed individually from the list",
      "Numbered Turns layout labels each pair as Example N, Input, and Output",
      "XML layout wraps each pair in <example> tags and the task in <instructions>",
      "Chat JSON layout emits system, user, and assistant messages as a formatted array",
      "Markdown layout separates examples with ### headings and horizontal rules",
      "Pairs left blank are trimmed from the preview automatically"
    ],
    "howToUse": {
      "name": "How to convert AI prompts with Few-Shot Prompt Formatter",
      "steps": [
        {
          "name": "Prepare Your AI prompt",
          "text": "Navigate to /few-shot-formatter on SopKit. The tool loads entirely in your browser, so there is nothing to install or download before you begin."
        },
        {
          "name": "Input Your Data",
          "text": "Use the interface provided on this page to input your AI prompts. Depending on the tool, this may involve typing, pasting text, selecting a file, or entering a URL. All processing is done locally."
        },
        {
          "name": "Configure Settings",
          "text": "Adjust any available settings like output format, quality level, or specific options to customize the result to your needs. These adjustments also run client-side."
        },
        {
          "name": "Execute and Preview",
          "text": "Click the action button to process your AI prompts. Results appear instantly since there is no network upload or server-side queue. Preview the output to verify it meets your requirements."
        },
        {
          "name": "Save Your Result",
          "text": "Download the processed AI prompts directly to your device. Your original data is not stored anywhere — once you close the page, nothing remains. Repeat the process as many times as you need."
        }
      ]
    },
    "faqs": [
      {
        "question": "How many example pairs can I format into a few-shot prompt?",
        "answer": "Up to twelve example pairs can be added and removed individually. Pairs left blank are trimmed from the preview automatically."
      },
      {
        "question": "Which few-shot layouts can the formatter produce?",
        "answer": "Numbered Turns labels each pair as Example N, Input, and Output. Alternatives include XML example tags, Chat JSON messages, and Markdown headings with horizontal rules."
      },
      {
        "question": "Which layout should I pick for chat models?",
        "answer": "Chat JSON emits system, user, and assistant messages as a formatted array, which suits chat-style APIs. Numbered Turns and Markdown are easier to paste into plain chats."
      },
      {
        "question": "Are my few-shot examples or task instruction stored anywhere?",
        "answer": "The examples are formatted on the page with browser-local processing, so your sample inputs, expected outputs, and instructions are neither sent nor saved."
      }
    ],
    "seoDescription": "Private Few-Shot Prompt Formatter: privately convert AI prompts entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure."
  },
  "terabox-downloader": {
    "whatItIs": "Terabox Video Downloader allows users to inspect, stream, and download Terabox media links directly inside a distraction-free web player without third-party desktop clients.",
    "features": [
      "Paste a Terabox share link and press Watch to open the built-in player",
      "Extracts share IDs from /s/ links and surl= query URLs automatically",
      "Embeds the video in a full-width player with autoplay and fullscreen support",
      "Try Sample Video button loads a demo link for a quick test",
      "Share Link action copies the current URL to your clipboard for reuse",
      "Embed Video dialog generates an iframe snippet you can copy in one click"
    ],
    "howToUse": {
      "name": "How to use Terabox Video Downloader",
      "steps": [
        {
          "name": "Paste Link",
          "text": "Enter your public Terabox sharing URL into the input field."
        },
        {
          "name": "Resolve Stream",
          "text": "Click Get Video to load the media player and inspect stream options."
        },
        {
          "name": "Download",
          "text": "Use the download control to save the video file directly to your device."
        }
      ]
    },
    "faqs": [
      {
        "question": "Do I need a Terabox account?",
        "answer": "No, you can stream and download shared public links directly through the web interface."
      },
      {
        "question": "What does Terabox Downloader do with a share link?",
        "answer": "It extracts the share ID from /s/ links and surl= URLs, then embeds the video in a full-width player with autoplay and fullscreen support."
      },
      {
        "question": "Can I watch a Terabox video before downloading anything?",
        "answer": "Yes — pressing Watch opens the media in the built-in player, and streaming stays separate from the download action."
      },
      {
        "question": "How do I embed or reshare a Terabox video?",
        "answer": "The Embed Video dialog generates an iframe snippet that copies in one click, and the Share Link action copies the current URL to your clipboard."
      },
      {
        "question": "Does Terabox Downloader cost anything to use?",
        "answer": "There is no charge — the player, sample link, share and embed helpers are all included in the tool."
      },
      {
        "question": "Which service plays the Terabox video after I paste a link?",
        "answer": "The player is embedded from terabox.beer, so the video streams through that third-party viewer rather than from SopKit's own servers."
      }
    ],
    "seoDescription": "Play and download Terabox video links directly in your web browser. Fast streaming player, private processing, no account needed."
  },
  "url-extractor": {
    whatItIs: `URL Extractor is a text-first link harvester for anyone staring at a wall of raw content: log files, changelogs, scraped pages, Markdown notes, or an email thread archived as plain text. Paste the blob and it returns a tidy list of every http and https address it can find, one entry per line, cleaned up just enough to be usable.

## Cleanup that saves a follow-up pass

The extractor is deliberately fussy about edges. A link followed by a period, wrapped in parentheses, or embedded in Markdown syntax is captured without the punctuation that would break it when pasted somewhere else. Matches go through a normalization step and are checked before landing in the results, so a line like "see https://example.com/pricing." yields the bare address rather than a broken one.

## Practical uses

- Turn a monitoring alert digest into a checklist of endpoints to verify.
- Pull every link out of a Markdown README for a migration or redirect review.
- Build a plain URL inventory from copied browser output for spreadsheet import.

Because all parsing happens in the browser tab, the tool is safe to use with internal hostnames and staging links.`,
    features: [
      `Pulls http and https addresses out of plain text, Markdown, logs, and source snippets`,
      `Normalizes matches so trailing punctuation and Markdown artifacts are left behind`,
      `Unique toggle collapses repeats while keeping first-seen order`,
      `Reports each entry as a validated URL you can copy straight into another tool`,
      `Copy-all action and .txt download for spreadsheet or script handoff`,
      `Sample button loads demo text so you can test the flow before pasting real data`,
    ],
    howToUse: {
      name: `How to extract URLs from a block of text`,
      steps: [
        { name: `Paste Your Content`, text: `Drop the raw text — a log excerpt, Markdown file, or list of links — into the input area.` },
        { name: `Choose Unique Mode`, text: `Flip Unique on if you only care about distinct destinations rather than every occurrence.` },
        { name: `Run the Extraction`, text: `Matches are normalized, validated, and listed in the order they appeared.` },
        { name: `Copy or Download`, text: `Use the copy button for the clipboard, or download a .txt file when the list is long.` },
      ],
    },
    faqs: [
      { question: `What kinds of text can I paste into the extractor?`, answer: `Log excerpts, Markdown files, HTML source, code snippets, and email bodies all work, because the tool scans for link patterns rather than expecting one fixed format. Plain paragraphs mixed with other content are fine.` },
      { question: `Will a link that ends a sentence be captured correctly?`, answer: `Yes. Trailing punctuation such as a period or a closing parenthesis is trimmed during normalization, so the extracted address stays clickable when you paste it elsewhere.` },
      { question: `Does it resolve relative paths like /pricing?`, answer: `No. The extractor collects absolute http and https addresses. Relative paths need a base URL to become absolute, which is what the separate HTML Link Extractor handles.` },
      { question: `Is it safe to paste links from private systems?`, answer: `Yes. Everything runs in your browser tab, so internal hostnames and staging URLs are never uploaded to a server or stored anywhere.` },
    ],
    seoDescription: `Extract URLs from plain text, Markdown, logs and HTML snippets. Normalize and deduplicate links, then copy or download a clean list — all in your browser.`,
  },
  "email-extractor": {
    whatItIs: `Email Extractor is a contact-cleanup tool for lists that were never meant to be treated as lists: support threads, signature blocks, a CRM export pasted into a document, contact pages saved as HTML. Paste the text and it returns the addresses it finds, normalized and deduplicated, ready for a spreadsheet, an outreach tool, or an import step.

## From messy paste to clean list

Raw contact data carries noise. Addresses show up in different cases, inside markup, followed by punctuation, and often twice because a footer repeats what a header already said. The extractor normalizes every match and collapses repeats. A filter field helps isolate one domain while double-checking an import, and sorting puts the output in a stable order for repeatable reviews.

## Export in the shape you need

Results copy to the clipboard as plain text, download as a .txt list, or export as JSON when the next step is a script or pipeline. The Sample action loads demo content, so a trial run takes seconds before you paste anything real. Processing stays inside the browser tab, which keeps client contact data off any server.`,
    features: [
      `Extracts addresses from pasted text, HTML, Markdown, and document contents`,
      `Normalizes each match and strips surrounding punctuation`,
      `Deduplicates repeats so every address appears once`,
      `Filter field for isolating a domain or verifying a single contact`,
      `Clipboard copy, .txt download, and JSON export for different downstream tools`,
      `Sample and Clear controls for fast, throwaway test runs`,
    ],
    howToUse: {
      name: `How to extract email addresses from a block of text`,
      steps: [
        { name: `Paste the Source`, text: `Drop in the text containing the addresses — an export, a copied page, or a set of signatures.` },
        { name: `Extract`, text: `The tool scans for address-shaped strings and normalizes what it finds.` },
        { name: `Review the Results`, text: `Use the filter box to check specific domains, and sort to keep the list stable.` },
        { name: `Export`, text: `Copy the list, download it as .txt, or export JSON for scripts and pipelines.` },
      ],
    },
    faqs: [
      { question: `Which kinds of sources work best?`, answer: `Plain text, copied HTML, signature blocks, and document contents all work, because the tool scans for address patterns instead of expecting a prepared CSV. Mixed content is fine too.` },
      { question: `How does it handle an address that appears many times?`, answer: `Repeats are collapsed so each address appears once in the results. That is usually what you want for a contact list, since duplicate rows only create extra cleanup later.` },
      { question: `What is the JSON export for?`, answer: `It packages the extracted addresses as structured data for scripts, automations, or imports that expect a machine-readable format rather than a plain text list.` },
      { question: `Can I use it on a list of private contacts?`, answer: `Yes. Extraction runs in your browser, so pasted lists are not uploaded anywhere. That also makes it suitable for internal directories and client contact data.` },
    ],
    seoDescription: `Extract email addresses from text, HTML and contact lists. Normalize, deduplicate and filter addresses, then export a clean list without uploading anything.`,
  },
  "phone-number-extractor": {
    whatItIs: `Phone Number Extractor is for the document that contains everything: phone numbers mixed with order references, timestamps, prices, and account digits. A blunt search for digits returns far too much, so this tool looks specifically for phone-shaped sequences, keeps each match exactly as written, and shows the digit count beside it — a fast way to tell a complete number from a fragment.

## Why the digit count helps

Numbering plans vary and text gets truncated. An entry like 415-555-01 looks plausible at a glance but carries only eight digits. Seeing counts side by side makes incomplete entries obvious before they reach a call list or a dialer import. International formats with country codes count the same way: digits only, no punctuation.

## Working the list

Results can be deduplicated and sorted, and the filter field narrows the view while you verify one area or format. Copy the list into a spreadsheet, download it as a file, or export JSON when the next step is automation. Parsing happens locally, which suits customer and internal data.`,
    features: [
      `Finds phone-like sequences in pasted notes, logs, contact lists, and documents`,
      `Keeps the original formatting of each match instead of rewriting it`,
      `Shows a digit count per result so truncated numbers stand out`,
      `Deduplication and sorting keep working lists stable`,
      `Filter field for checking one format or area code at a time`,
      `Copy the filtered list, download it as a .txt file, or export it as JSON`,
    ],
    howToUse: {
      name: `How to pull phone numbers out of pasted text`,
      steps: [
        { name: `Paste the Text`, text: `Add the notes, log excerpt, or contact block that contains the numbers.` },
        { name: `Extract`, text: `The scanner collects phone-shaped sequences and records their formatting.` },
        { name: `Sort and Filter`, text: `Deduplicate repeats and use the filter field to verify specific formats.` },
        { name: `Export`, text: `Copy the list, download it, or export JSON for dialer prep and spreadsheets.` },
      ],
    },
    faqs: [
      { question: `Will it pick up international numbers with country codes?`, answer: `Yes. The scan targets phone-shaped digit sequences, so numbers written with country codes or trunk prefixes are matched as they appear, and the digit count helps you confirm nothing was cut off.` },
      { question: `Why did a result come back with fewer digits than expected?`, answer: `Usually because the source text breaks the number across lines, or the data was already truncated. The digit count column makes those cases visible instead of quietly including them.` },
      { question: `Does it reformat numbers with parentheses or dashes?`, answer: `No. Matches keep the formatting used in the source, so you can compare the output against the original whenever accuracy matters.` },
      { question: `Is there an upload or account step?`, answer: `None. The tool processes text in your browser tab, which keeps internal phone lists and customer data away from any server.` },
    ],
    seoDescription: `Extract phone-number-like values from notes, logs and contact lists. Preserve formatting, check digit counts and export clean lists — everything stays local.`,
  },
  "ip-address-extractor": {
    whatItIs: `IP Address Extractor is a small utility for the moments when you are reading an access log, a full email header, or diagnostic output and need the addresses, not the story around them. Paste the text and it collects every IPv4 and IPv6 address into one list, labeled by family, ready to copy or export.

## Mixed environments, one pass

Modern infrastructure logs both address families, often in the same file. The extractor tags each match as IPv4 or IPv6, which makes it straightforward to split an excerpt by family before digging further. Nothing is resolved or enriched — the output is exactly what was present in the text, which keeps the tool fast and appropriate for internal data.

## From raw logs to a working inventory

Typical uses: summarizing the addresses in an Nginx or edge-proxy excerpt, collecting origins from message headers during a mail investigation, or building a checklist of hosts after an incident. Deduplication collapses addresses that repeat hundreds of times in busy logs, sorting keeps long lists readable, and the filter field narrows the view while you verify a prefix.`,
    features: [
      `Extracts IPv4 and IPv6 addresses from logs, headers, and diagnostics text`,
      `Labels each result by address family for easy separation`,
      `Deduplication for high-traffic logs where the same address repeats constantly`,
      `Sort and filter controls for reviewing large result sets`,
      `Export the labeled list via clipboard, a .txt download or JSON`,
      `No lookups or enrichment — matches come only from your input`,
    ],
    howToUse: {
      name: `How to extract IP addresses from logs or headers`,
      steps: [
        { name: `Paste the Text`, text: `Add the log excerpt, header block, or diagnostics output.` },
        { name: `Extract`, text: `Every IPv4 and IPv6 address is collected and tagged by family.` },
        { name: `Deduplicate and Sort`, text: `Collapse repeated addresses and sort the list for readability.` },
        { name: `Export the Inventory`, text: `Copy the list, download it as text, or export JSON for further scripting.` },
      ],
    },
    faqs: [
      { question: `Does it distinguish private ranges like 10.x or 192.168.x?`, answer: `No. Results are classified by address family — IPv4 or IPv6 — rather than by private or public range. For range math, pair the extracted list with the IP Subnet Calculator.` },
      { question: `Can I paste full email headers?`, answer: `Yes. Headers are plain text as far as the extractor is concerned, so the received chain and any other addresses in the block are collected in one pass.` },
      { question: `Will it find addresses inside URLs?`, answer: `Only when a literal IPv4 or IPv6 address appears in the text, such as in an IP-based URL. Hostnames are not resolved into addresses.` },
      { question: `Is pasted log data uploaded anywhere?`, answer: `No. The extraction runs in your browser tab, so server logs and header data stay on your machine.` },
    ],
    seoDescription: `Extract IPv4 and IPv6 addresses from logs and headers. Classify by address family, deduplicate and export a clean IP inventory from your browser.`,
  },
  "domain-extractor": {
    whatItIs: `Domain Extractor reduces a mixed list of links and email addresses to the hostnames behind them. Paste the list and you get one domain per line — lowercased, common www. prefixes removed, duplicates collapsed — which is the form most audits, comparisons, and imports actually need.

## Why hostname-level extraction helps

Link dumps and contact lists answer different questions, but they share the same building block: the domain. A backlink review cares about which sites a page points to; account research cares about company domains inside an email export. Processing both in a single pass means the two outputs line up without any reconciliation work.

## How the output is normalized

URLs are reduced to their hostname, so paths, query strings, and fragments disappear. Email addresses contribute the part after the @ sign. Common www. prefixes are stripped and the list is deduplicated; sorting arranges it alphabetically for review. Subdomains beyond www. are kept, because blog.example.com and example.com often matter to different audits.

## Export

Copy the list to the clipboard, download it as a text file, or export JSON for scripts. The domains you paste are processed in the browser and never uploaded.`,
    features: [
      `Extracts hostnames from http and https URLs`,
      `Pulls the domain portion out of email addresses in the same pass`,
      `Normalizes output: lowercases entries and removes common www. prefixes`,
      `Deduplicates and optionally sorts for a clean, reviewable list`,
      `Keeps distinct subdomains so audits can tell blog.example.com from example.com`,
      `Take the cleaned hostname list to your clipboard, a .txt file or JSON`,
    ],
    howToUse: {
      name: `How to extract domains from URLs and email addresses`,
      steps: [
        { name: `Paste the Mixed List`, text: `Add links, email addresses, or both — no preprocessing is needed.` },
        { name: `Extract`, text: `Each entry is reduced to its hostname and normalized.` },
        { name: `Review and Sort`, text: `Check the deduplicated list, sort it, or filter for a specific domain.` },
        { name: `Export`, text: `Copy the domains, download a text file, or export JSON.` },
      ],
    },
    faqs: [
      { question: `Does it keep or remove subdomains?`, answer: `Subdomains are kept — a www. prefix is the one exception — because they often represent genuinely different properties during an audit.` },
      { question: `Can I paste URLs and email addresses together?`, answer: `Yes. One pass handles both source types, which is the point: contact lists and link dumps usually arrive together, and the output needs to be comparable.` },
      { question: `What happens to paths and query strings in URLs?`, answer: `Only the hostname is kept. Paths, query strings, and fragments are dropped, since they are not part of the domain and would only add noise to the list.` },
      { question: `Is the pasted list uploaded for processing?`, answer: `No. Extraction and normalization run in your browser tab, so internal link inventories and contact exports stay on your machine.` },
    ],
    seoDescription: `Extract domains from URLs and emails. Normalize hostnames, strip www, deduplicate and export a clean domain list — all processed locally in your browser.`,
  },
  "html-link-extractor": {
    whatItIs: `HTML Link Extractor parses raw HTML — a saved page, a template file, output from curl — and reports every anchor it finds, together with the details that matter during an audit: the href value, the visible anchor text, rel attributes, and target behavior. Supply a base URL and relative links such as /pricing or ../about are resolved into full addresses before they are listed.

## What each row tells you

An anchor tag carries more than a destination. Rel values like nofollow, sponsored, or noopener change how a link behaves for crawlers and browsers; a blank target changes how it opens; the anchor text is what a reader — and a search engine — associates with the destination. Seeing those fields side by side is what turns a link review into a checklist instead of a DevTools session, one link at a time.

## Typical audit passes

- Check a template for blank-target links that are missing rel noopener.
- List the outbound destinations on a page before a content or citation review.
- Resolve a batch of relative URLs against a staging base to build crawl seeds.`,
    features: [
      `Extracts href values, anchor text, rel attributes, and target values from raw HTML`,
      `Resolves relative links against an optional base URL you provide`,
      `Keeps one row per anchor so results stay comparable across pages`,
      `Filter field for narrowing long link lists during review`,
      `Copy results or download them as a plain-text file`,
      `Sample button loads demo HTML for a quick walkthrough`,
    ],
    howToUse: {
      name: `How to extract links from HTML source`,
      steps: [
        { name: `Paste the HTML`, text: `Use view-source output, a saved file, or output from curl, or click Sample for demo markup.` },
        { name: `Add a Base URL`, text: `For pages with relative links, enter the site's base URL so they resolve to absolute addresses.` },
        { name: `Extract`, text: `Every anchor is listed with its href, text, rel, and target fields.` },
        { name: `Review and Export`, text: `Filter the results, then copy them or download the list for your audit notes.` },
      ],
    },
    faqs: [
      { question: `How do I resolve relative links in a saved page?`, answer: `Enter the site's base URL in the base URL field before extracting. Links like /about or ../pricing are then combined with it to produce absolute addresses in the results.` },
      { question: `What are the rel attributes used for?`, answer: `Rel values tell crawlers and browsers how a link relates to its destination — nofollow and sponsored qualify links for search engines, while noopener hardens blank-target links. The extractor shows them so a template review can spot missing cases.` },
      { question: `Can it parse a partial HTML fragment?`, answer: `Yes. The parser looks for anchor tags wherever they appear, so fragments copied from DevTools work as well as full documents.` },
      { question: `Does it download the page for me?`, answer: `No. It parses the HTML you paste, which keeps the tool useful for private drafts, staging pages, and templates that are not publicly reachable.` },
    ],
    seoDescription: `Extract href links, anchor text, rel and target values from HTML. Resolve relative URLs with a base URL and export results — parsing stays in your browser.`,
  },
  "html-image-extractor": {
    whatItIs: `HTML Image Extractor rounds up every image reference in a block of HTML: standard img tags, the multiple candidates inside srcset, picture sources, and the image URLs that social platforms read from Open Graph and Twitter metadata. It is the quickest way to inventory the visuals on a page or template without clicking through it.

## Why srcset and social metadata matter

A single img element can point at four or five files through srcset alone, and an OG image often lives at a different URL from anything visible on the page. Audits that only check src attributes miss both categories. This extractor lists them together and deduplicates repeated sources, so the output can be diffed against an asset folder or a CDN manifest.

## Common uses

- Collect every image URL from a landing page template before a performance review.
- Verify that an OG image and Twitter image are present and point at the right files.
- Build a download list for a site migration or design handoff.`,
    features: [
      `Extracts img src values, srcset candidates, and picture source references`,
      `Includes Open Graph and Twitter image metadata for social preview checks`,
      `Deduplicates image URLs found across all of those sources`,
      `Optional base URL turns relative image paths into absolute links`,
      `Copy or download the list for audits, migrations, or asset reviews`,
      `Sample button provides demo markup for an instant trial run`,
    ],
    howToUse: {
      name: `How to extract every image URL from HTML`,
      steps: [
        { name: `Paste the HTML`, text: `Use a saved page, a template, or view-source output, or click Sample for demo markup.` },
        { name: `Add a Base URL`, text: `If the markup uses relative paths, enter the base URL so images resolve to absolute links.` },
        { name: `Extract`, text: `Image references from img, srcset, picture, OG, and Twitter metadata are collected together.` },
        { name: `Export`, text: `Copy the deduplicated list or download it for your asset or performance review.` },
      ],
    },
    faqs: [
      { question: `What is the difference between src, srcset, and picture sources?`, answer: `Src names one default file; srcset offers several candidates and lets the browser pick by screen size; picture sources define alternatives for formats or viewports. Extracting all three is why the list is longer than the number of visible images.` },
      { question: `Does it find Open Graph images that are not visible on the page?`, answer: `Yes. OG and Twitter image tags are read from the markup even when no img element points at them, which is exactly the case worth checking before a page is shared.` },
      { question: `Can it help me plan a site migration?`, answer: `It can produce the image URL inventory a migration needs. Whether you may reuse those images elsewhere depends on the site's licensing, so treat the list as a starting point for review.` },
      { question: `Does the pasted HTML leave my machine?`, answer: `No. All parsing happens in your browser tab, which makes the tool usable on staging pages and unreleased templates.` },
    ],
    seoDescription: `Extract image URLs from img tags, srcset, picture sources, Open Graph and Twitter metadata. Deduplicate and export an image inventory without uploading HTML.`,
  },
  "csv-column-extractor": {
    whatItIs: `CSV Column Extractor takes a wide export — a CRM dump, a product sheet, a log saved as CSV — and returns a narrow, cleaned file with only the columns you name. Paste the data, check the header row the tool detects, enter your column list, and it outputs a fresh CSV with duplicate rows collapsed and sorting applied if you want it.

## Trim before you share

Sending a forty-column export to someone who needs three columns is a small privacy problem wrapped inside a filesize problem. This tool makes the reduction explicit: you choose the fields, duplicate rows collapse to one entry, and the result is a clean CSV that needs no "just ignore columns N through Z" caveat.

## Ground rules that keep the output predictable

Parsing happens locally, and the tool expects a standard first-row header — the same assumption most CSV tooling makes. If the header row is missing or there is no data underneath it, extraction stops with a clear message instead of guessing at column names. With dedupe on, rows that differ only in an excluded column merge into one, which is usually the intended behavior when the other columns are being dropped.`,
    features: [
      `Paste CSV data and the tool shows the detected header row before extraction`,
      `Choose output columns by name, in the order you list them`,
      `Deduplicate rows and sort them with simple checkboxes`,
      `Numeric-aware sorting so values like 9 and 10 land in human order`,
      `Copy button and CSV download for the extracted result`,
      `Sample data loads instantly for a quick trial run`,
    ],
    howToUse: {
      name: `How to extract selected columns from a CSV export`,
      steps: [
        { name: `Paste the CSV`, text: `Copy the export's contents into the input area, header row included, or click Sample first.` },
        { name: `Name the Columns`, text: `Enter the column names you want, separated by commas, matching the header exactly.` },
        { name: `Set Row Options`, text: `Leave dedupe on to merge duplicate rows, and enable sorting if order matters.` },
        { name: `Extract and Export`, text: `Click Extract columns, then copy the result or download it as a fresh CSV file.` },
      ],
    },
    faqs: [
      { question: `What format does the Columns field accept?`, answer: `Comma-separated header names, like name,email,role, matching the first row of the pasted data. The output keeps that order, so list them in the sequence you want to see.` },
      { question: `What happens to rows that differ only in an excluded column?`, answer: `After extraction the remaining values are identical, so with dedupe enabled they collapse into a single row. That is usually the goal when the excluded column was noise for your use case.` },
      { question: `Does sorting use text or numeric order?`, answer: `The comparison is numeric-aware, so a column containing 9 and 10 sorts in human order instead of the strict alphabetical order that puts 10 first.` },
      { question: `Can I open a .csv file instead of pasting it?`, answer: `The tool works from pasted text, which keeps parsing entirely local. Open the file in your editor or spreadsheet, copy its contents, and paste them in — many exports also copy cleanly straight from a terminal.` },
    ],
    seoDescription: `Extract selected columns from CSV data in your browser. Choose fields, deduplicate rows, sort records and export a clean CSV without uploading your spreadsheet.`,
  },
};

// Hand-written entries (src/data/curated/*.ts) replace the generated text for
// the same id. They are written from the tool component code, not a template.
export const MANUAL_TOOL_CONTENT: Record<string, ManualToolContent> = {
  ...GENERATED_TOOL_CONTENT,
  ...PORTED_TOOL_CONTENT,
  ...CURATED_TOOL_CONTENT,
};
