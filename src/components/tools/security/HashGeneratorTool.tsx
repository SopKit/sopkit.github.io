"use client";

import {
	CheckCircleIcon,
	CopyIcon,
	EyeIcon,
	FileTextIcon,
	HashIcon,
	RefreshCwIcon,
	ShieldIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ToolDropzone } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

export default function HashGeneratorTool() {
	const [inputText, setInputText] = useState("");
	const [hashes, setHashes] = useState<Record<string, string>>({});
	const [copied, setCopied] = useState("");
	const [file, setFile] = useState<File | null>(null);
	const [isHashing, setIsHashing] = useState(false);

	const hashAlgorithms = [
		{
			name: "MD5",
			description: "128-bit hash, fast but not cryptographically secure",
		},
		{
			name: "SHA-1",
			description: "160-bit hash, deprecated for security purposes",
		},
		{ name: "SHA-256", description: "256-bit hash, cryptographically secure" },
		{
			name: "SHA-512",
			description: "512-bit hash, high security applications",
		},
		{ name: "SHA3-512", description: "512-bit hash from the SHA-3 standard (FIPS 202)" },
	];

	const sampleTexts = [
		"Hello, World!",
		"The quick brown fox jumps over the lazy dog",
		"Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
		"Password123!@#",
		"This is a sample text for hashing demonstration.",
	];

	// A chosen file is hashed from its raw bytes; typed text from its UTF-8 bytes.
	useEffect(() => {
		if (!file && !inputText) return;
		let cancelled = false;
		const run = async () => {
			setIsHashing(true);
			try {
				const bytes = file
					? new Uint8Array(await file.arrayBuffer())
					: new TextEncoder().encode(inputText);
				const { hashBytes } = await import("@/lib/text-hashes");
				const results = await hashBytes(bytes);
				if (!cancelled) setHashes(results);
			} catch (error) {
				console.error("Error generating hashes:", error);
				if (!cancelled) toast.error("Could not hash this input.");
			} finally {
				if (!cancelled) setIsHashing(false);
			}
		};
		void run();
		return () => {
			cancelled = true;
		};
	}, [file, inputText]);

	const updateText = (value: string) => {
		setFile(null);
		setInputText(value);
		if (!value) setHashes({});
	};

	const copyToClipboard = (text, algorithm) => {
		navigator.clipboard.writeText(text);
		setCopied(algorithm);
		setTimeout(() => setCopied(""), 2000);
	};

	const handleFiles = ([chosen]: File[]) => {
		if (!chosen) return;
		setInputText("");
		setFile(chosen);
	};

	const loadSampleText = (sample) => {
		updateText(sample);
	};

	const clearAll = () => {
		setInputText("");
		setFile(null);
		setHashes({});
	};

	const downloadHashes = () => {
		const content = Object.entries(hashes)
			.map(([algorithm, hash]) => `${algorithm}: ${hash}`)
			.join("\n");

		const blob = new Blob([content], { type: "text/plain" });
		const url = URL.createObjectURL(blob);
		const link = document.createElement("a");
		link.href = url;
		link.download = "hashes.txt";
		link.click();
		URL.revokeObjectURL(url);
	};

	const compareHashes = (hash1, hash2) => {
		return hash1.trim().toLowerCase() === hash2.trim().toLowerCase();
	};

	return (
		<div className="space-y-6 p-6">
			<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
				{/* Main Hash Generator */}
				<div className="lg:col-span-2 space-y-6">
					{/* Input Section */}
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<FileTextIcon className="h-5 w-5" />
								Input Text
							</CardTitle>
							<CardDescription>
								Enter text to generate hashes or upload a file
							</CardDescription>
						</CardHeader>
						<CardContent className="space-y-4">
							<Tabs defaultValue="text" className="w-full">
								<TabsList className="grid w-full grid-cols-2">
									<TabsTrigger value="text">Text Input</TabsTrigger>
									<TabsTrigger value="file">File Upload</TabsTrigger>
								</TabsList>

								<TabsContent value="text" className="space-y-4">
									<Textarea
										value={inputText}
										onChange={(e) => updateText(e.target.value)}
										placeholder="Enter your text here to generate hashes..."
										className="min-h-[150px] font-mono"
									/>

									<div className="flex justify-between items-center">
										<div className="text-sm text-muted-foreground">
											{inputText.length} characters
										</div>
										<Button onClick={clearAll} variant="outline" size="sm">
											<RefreshCwIcon className="h-4 w-4 mr-2" />
											Clear
										</Button>
									</div>
								</TabsContent>

								<TabsContent value="file" className="space-y-4">
									<ToolDropzone
										title="Click or drag a file here"
										subtitle="Any file type. It is hashed in your browser."
										onFiles={handleFiles}
										enablePaste={false}
									/>

									{file && (
										<div className="flex items-center gap-2 p-3 bg-muted ">
											<FileTextIcon className="h-4 w-4" />
											<span className="text-sm font-medium">{file.name}</span>
											<span className="text-xs text-muted-foreground">
												({(file.size / 1024).toFixed(1)} KB)
											</span>
										</div>
									)}
								</TabsContent>
							</Tabs>
						</CardContent>
					</Card>

					{/* Hash Results */}
					{Object.keys(hashes).length > 0 && (
						<Card>
							<CardHeader>
								<CardTitle className="flex items-center justify-between">
									<span className="flex items-center gap-2">
										<HashIcon className="h-5 w-5" />
										Generated Hashes
									</span>
									{isHashing && (
										<div className="flex items-center gap-2 text-sm text-muted-foreground">
											<div className="animate-spin h-4 w-4 border-2 border-primary border-t-transparent "></div>
											Generating...
										</div>
									)}
								</CardTitle>
								<CardDescription>Click to copy any hash value</CardDescription>
							</CardHeader>
							<CardContent className="space-y-4">
								{hashAlgorithms.map((algorithm) => {
									const hash = hashes[algorithm.name];
									if (!hash) return null;

									return (
										<div key={algorithm.name} className="space-y-2">
											<div className="flex items-center justify-between">
												<div>
													<Label className="font-medium">
														{algorithm.name}
													</Label>
													<p className="text-xs text-muted-foreground">
														{algorithm.description}
													</p>
												</div>
												<Button aria-label="Copy hash"
													size="sm"
													variant="outline"
													onClick={() => copyToClipboard(hash, algorithm.name)}
												>
													{copied === algorithm.name ? (
														<CheckCircleIcon className="h-4 w-4 text-primary" />
													) : (
														<CopyIcon className="h-4 w-4" />
													)}
												</Button>
											</div>
											<div className="font-mono text-sm bg-muted p-3 break-all">
												{hash}
											</div>
										</div>
									);
								})}

								<div className="pt-4 border-t">
									<Button
										onClick={downloadHashes}
										variant="outline"
										className="w-full"
									>
										<FileTextIcon className="h-4 w-4 mr-2" />
										Download All Hashes
									</Button>
								</div>
							</CardContent>
						</Card>
					)}

					{/* Hash Comparison */}
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<EyeIcon className="h-5 w-5" />
								Hash Comparison
							</CardTitle>
							<CardDescription>
								Compare two hash values to check if they match
							</CardDescription>
						</CardHeader>
						<CardContent className="space-y-4">
							<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
								<div>
									<Label htmlFor="hash1">Hash 1</Label>
									<Input
										id="hash1"
										placeholder="Enter first hash..."
										className="font-mono"
									/>
								</div>
								<div>
									<Label htmlFor="hash2">Hash 2</Label>
									<Input
										id="hash2"
										placeholder="Enter second hash..."
										className="font-mono"
									/>
								</div>
							</div>

							<Button
								onClick={() => {
									const hash1 = (document.getElementById("hash1") as HTMLInputElement)?.value;
									const hash2 = (document.getElementById("hash2") as HTMLInputElement)?.value;
									if (hash1 && hash2) {
										const match = compareHashes(hash1, hash2);
										if (match) toast.success("Hashes match.");
										else toast.error("Hashes do not match.");
									}
								}}
								className="w-full"
							>
								Compare Hashes
							</Button>
						</CardContent>
					</Card>
				</div>

				{/* Sidebar */}
				<div className="space-y-6">
					{/* Sample Texts */}
					<Card>
						<CardHeader>
							<CardTitle>Sample Texts</CardTitle>
							<CardDescription>
								Click to load sample text for testing
							</CardDescription>
						</CardHeader>
						<CardContent>
							<div className="space-y-2">
								{sampleTexts.map((sample, index) => (
									<Button
										key={index}
										variant="outline"
										className="w-full justify-start text-left h-auto p-3"
										onClick={() => loadSampleText(sample)}
									>
										<div className="truncate text-sm">{sample}</div>
									</Button>
								))}
							</div>
						</CardContent>
					</Card>

					{/* Algorithm Info */}
					<Card>
						<CardHeader>
							<CardTitle>Hash Algorithms</CardTitle>
							<CardDescription>
								Information about each algorithm
							</CardDescription>
						</CardHeader>
						<CardContent className="space-y-4">
							{hashAlgorithms.map((algorithm, index) => (
								<div key={index} className="space-y-1">
									<div className="font-medium text-sm">{algorithm.name}</div>
									<div className="text-xs text-muted-foreground">
										{algorithm.description}
									</div>
								</div>
							))}
						</CardContent>
					</Card>

					{/* Security Notice */}
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<ShieldIcon className="h-5 w-5" />
								Security Note
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-3 text-sm">
							<div>
								<strong>• MD5 & SHA-1:</strong> Not recommended for security
								purposes due to known vulnerabilities.
							</div>
							<div>
								<strong>• SHA-256/512:</strong> Cryptographically secure, widely
								used in security applications.
							</div>
							<div>
								<strong>• SHA-3:</strong> Latest standard, designed to be
								quantum-resistant.
							</div>
							<div>
								<strong>• Client-side:</strong> All hashing is done in your
								browser for privacy.
							</div>
						</CardContent>
					</Card>

					{/* Use Cases */}
					<Card>
						<CardHeader>
							<CardTitle>Common Use Cases</CardTitle>
						</CardHeader>
						<CardContent className="space-y-2 text-sm">
							<div>• File integrity verification</div>
							<div>• Password storage</div>
							<div>• Digital signatures</div>
							<div>• Data deduplication</div>
							<div>• Blockchain applications</div>
							<div>• Checksum generation</div>
						</CardContent>
					</Card>
				</div>
			</div>
		</div>
	);
}
