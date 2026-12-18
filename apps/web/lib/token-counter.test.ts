import { describe, expect, it } from "vitest";
import {
	approxTokenCount,
	countOpenAiTokens,
	MODEL_FAMILIES,
} from "./token-counter";

describe("approxTokenCount", () => {
	it("returns zero for empty input", () => {
		expect(approxTokenCount("")).toBe(0);
	});
	it("estimates roughly one token per four characters", () => {
		expect(approxTokenCount("a".repeat(40))).toBe(10);
	});
	it("never reports zero for nonempty input", () => {
		expect(approxTokenCount("a")).toBe(1);
	});
});

describe("countOpenAiTokens", () => {
	it("returns zero for empty input without loading the encoder", async () => {
		expect(await countOpenAiTokens("", "o200k_base")).toBe(0);
	});
	it("matches tiktoken's published o200k_base count for known text", async () => {
		expect(await countOpenAiTokens("Hello, world!", "o200k_base")).toBe(4);
	});
	it("matches tiktoken's published cl100k_base count for known text", async () => {
		expect(await countOpenAiTokens("Hello, world!", "cl100k_base")).toBe(4);
	});
	it("counts subword splits consistently across both encodings", async () => {
		expect(await countOpenAiTokens("unbelievably", "o200k_base")).toBe(3);
		expect(await countOpenAiTokens("unbelievably", "cl100k_base")).toBe(3);
	});
});

describe("MODEL_FAMILIES", () => {
	it("marks only the GPT/Codex family as exact", () => {
		for (const family of MODEL_FAMILIES)
			expect(family.exact).toBe(family.id === "gpt");
	});
	it("links every family to a vendor source", () => {
		for (const family of MODEL_FAMILIES)
			expect(family.sourceHref).toMatch(/^https:\/\//);
	});
});
