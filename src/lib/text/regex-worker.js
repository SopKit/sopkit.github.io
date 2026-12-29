import { matchRegex } from "./regex-match";

self.onmessage = ({ data }) => {
	try {
		self.postMessage({ result: matchRegex(data) });
	} catch (error) {
		self.postMessage({ error: error instanceof Error ? error.message : String(error) });
	}
};
