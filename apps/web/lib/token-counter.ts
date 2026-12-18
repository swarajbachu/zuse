import type { Tiktoken } from "js-tiktoken/lite";

export const OPENAI_ENCODINGS = {
	o200k_base: {
		label: "o200k_base",
		models: "GPT-5, GPT-4o, o-series, Codex",
	},
	cl100k_base: {
		label: "cl100k_base",
		models: "GPT-4, GPT-3.5 Turbo",
	},
} as const;

export type OpenAiEncodingId = keyof typeof OPENAI_ENCODINGS;

export interface ModelFamily {
	readonly id: "gpt" | "claude" | "gemini" | "grok";
	readonly name: string;
	readonly vendor: string;
	/** Whether the count comes from the vendor's own published tokenizer. */
	readonly exact: boolean;
	readonly sourceLabel: string;
	readonly sourceHref: string;
}

export const MODEL_FAMILIES: readonly ModelFamily[] = [
	{
		id: "gpt",
		name: "GPT / Codex",
		vendor: "OpenAI",
		exact: true,
		sourceLabel: "tiktoken on GitHub",
		sourceHref: "https://github.com/openai/tiktoken",
	},
	{
		id: "claude",
		name: "Claude",
		vendor: "Anthropic",
		exact: false,
		sourceLabel: "Anthropic token-counting docs",
		sourceHref:
			"https://docs.claude.com/en/docs/build-with-claude/token-counting",
	},
	{
		id: "gemini",
		name: "Gemini",
		vendor: "Google",
		exact: false,
		sourceLabel: "Gemini token-counting guide",
		sourceHref: "https://ai.google.dev/gemini-api/docs/tokens",
	},
	{
		id: "grok",
		name: "Grok",
		vendor: "xAI",
		exact: false,
		sourceLabel: "xAI tokenize-text API reference",
		sourceHref:
			"https://docs.x.ai/developers/rest-api-reference/inference/other",
	},
] as const;

const encoderCache = new Map<OpenAiEncodingId, Promise<Tiktoken>>();

async function loadEncoder(id: OpenAiEncodingId): Promise<Tiktoken> {
	let pending = encoderCache.get(id);
	if (!pending) {
		pending = Promise.all([
			import("js-tiktoken/lite"),
			id === "o200k_base"
				? import("js-tiktoken/ranks/o200k_base")
				: import("js-tiktoken/ranks/cl100k_base"),
		]).then(([{ Tiktoken }, ranks]) => new Tiktoken(ranks.default));
		encoderCache.set(id, pending);
	}
	return pending;
}

/** Exact token count for the OpenAI family, using the published tiktoken ranks. */
export async function countOpenAiTokens(
	text: string,
	encoding: OpenAiEncodingId,
): Promise<number> {
	if (!text) return 0;
	const encoder = await loadEncoder(encoding);
	return encoder.encode(text, "all").length;
}

/**
 * No vendor publishes an offline tokenizer for this family, so this estimates
 * roughly one token per four characters (the ballpark these vendors themselves
 * give for English text) rather than claiming billing-accurate precision.
 */
export function approxTokenCount(text: string): number {
	if (!text.length) return 0;
	return Math.max(1, Math.ceil(text.length / 4));
}
