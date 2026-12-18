import { describe, expect, it } from "vitest";
import { estimateParallelCapacity } from "./parallel-agent-capacity";

describe("estimateParallelCapacity", () => {
	it("divides the margin-adjusted budget rate by the per-session burn rate", () => {
		const result = estimateParallelCapacity({
			allowancePerWindow: 100,
			windowHours: 5,
			taskDurationHours: 0.5,
			usagePerTask: 10,
			safetyMarginPercent: 0,
		});
		expect(result).not.toBeNull();
		expect(result?.allowedUsagePerHour).toBeCloseTo(20);
		expect(result?.usagePerSessionPerHour).toBeCloseTo(20);
		expect(result?.maxParallelSessions).toBe(1);
	});

	it("reduces the usable budget by the safety margin", () => {
		const result = estimateParallelCapacity({
			allowancePerWindow: 100,
			windowHours: 5,
			taskDurationHours: 0.5,
			usagePerTask: 10,
			safetyMarginPercent: 50,
		});
		expect(result?.allowedUsagePerHour).toBeCloseTo(10);
		expect(result?.maxParallelSessions).toBe(0);
	});

	it("floors fractional capacity instead of rounding up", () => {
		const result = estimateParallelCapacity({
			allowancePerWindow: 90,
			windowHours: 3,
			taskDurationHours: 1,
			usagePerTask: 10,
			safetyMarginPercent: 0,
		});
		expect(result?.usagePerSessionPerHour).toBeCloseTo(10);
		expect(result?.allowedUsagePerHour).toBeCloseTo(30);
		expect(result?.maxParallelSessions).toBe(3);
	});

	it("reports utilization relative to the full, margin-free budget", () => {
		const result = estimateParallelCapacity({
			allowancePerWindow: 100,
			windowHours: 10,
			taskDurationHours: 1,
			usagePerTask: 5,
			safetyMarginPercent: 20,
		});
		expect(result?.maxParallelSessions).toBe(1);
		expect(result?.utilizationAtMax).toBeCloseTo(0.5);
	});

	it.each([
		{ allowancePerWindow: 0 },
		{ windowHours: 0 },
		{ taskDurationHours: 0 },
		{ usagePerTask: 0 },
		{ safetyMarginPercent: -1 },
		{ safetyMarginPercent: 100 },
		{ allowancePerWindow: Number.NaN },
	])("returns null for an invalid input %j", (overrides) => {
		const result = estimateParallelCapacity({
			allowancePerWindow: 100,
			windowHours: 5,
			taskDurationHours: 0.5,
			usagePerTask: 10,
			safetyMarginPercent: 20,
			...overrides,
		});
		expect(result).toBeNull();
	});
});
