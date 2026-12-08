export function choiceInput(description: string, options: string[]) {
	return { type: "string", description, enum: options };
}

export function numberInput(description: string, minimum?: number, maximum?: number) {
	return { type: "number", description, minimum, maximum };
}

export function textInput(description: string, maxLength?: number) {
	return { type: "string", description, maxLength };
}

export function textResult(message: string) {
	return { status: "ok", message };
}

export function useWorkspaceWebMcp(..._args: unknown[]) {
	// WebMCP browser extension hooks intentionally disabled in standalone web bundle
}

export function useWebMcpReview() {
	return {
		pending: false,
		begin: () => Promise.resolve({ status: "cancelled" }),
		finish: () => {},
	};
}

export function WebMcpReview(_props: { onCancel?: () => void; children?: React.ReactNode }) {
	return null;
}
