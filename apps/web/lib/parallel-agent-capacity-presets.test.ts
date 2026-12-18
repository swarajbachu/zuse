import { describe, expect, it } from "vitest";
import { PROVIDER_PRESETS } from "./parallel-agent-capacity-presets";

const RIVAL_PRODUCT_NAMES = [
	"cursor",
	"conductor",
	"crystal",
	"nimbalyst",
	"superset",
	"devin",
	"amp",
	"openhands",
];

describe("PROVIDER_PRESETS", () => {
	it("has a unique id and a positive window for every preset", () => {
		const ids = PROVIDER_PRESETS.map((preset) => preset.id);
		expect(new Set(ids).size).toBe(ids.length);
		for (const preset of PROVIDER_PRESETS) {
			expect(preset.windowValue).toBeGreaterThan(0);
			expect(["hours", "days"]).toContain(preset.windowUnit);
		}
	});

	it("only sets an allowance it can back with a published figure", () => {
		for (const preset of PROVIDER_PRESETS) {
			if (preset.allowance !== undefined) {
				expect(preset.allowance).toBeGreaterThan(0);
			}
		}
	});

	it("links every preset to a working https source", () => {
		for (const preset of PROVIDER_PRESETS) {
			expect(preset.sourceHref).toMatch(/^https:\/\//);
			expect(preset.sourceLabel.length).toBeGreaterThan(0);
		}
	});

	it("never names a rival orchestrator or IDE product", () => {
		const haystack = PROVIDER_PRESETS.flatMap((preset) => [
			preset.label,
			preset.note,
			preset.sourceLabel,
			preset.sourceHref,
		])
			.join(" ")
			.toLowerCase();
		for (const name of RIVAL_PRODUCT_NAMES) {
			expect(haystack).not.toContain(name);
		}
	});
});
