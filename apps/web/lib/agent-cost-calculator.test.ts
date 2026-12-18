import { describe, expect, it } from "vitest";
import {
	API_MODELS,
	breakEvenRequestsPerDay,
	monthlyApiCost,
	monthlyTokensFromEstimate,
	SUBSCRIPTION_PLANS,
	type UsageEstimate,
} from "./agent-cost-calculator";

const sonnet = API_MODELS.find((model) => model.id === "claude-sonnet-5-5");
if (!sonnet) throw new Error("fixture model missing");

const claudePro = SUBSCRIPTION_PLANS.find((plan) => plan.id === "claude-pro");
if (!claudePro) throw new Error("fixture plan missing");

describe("monthlyTokensFromEstimate", () => {
	it("multiplies requests/day by 30 and by the per-request token shape", () => {
		const usage: UsageEstimate = {
			requestsPerDay: 10,
			inputTokensPerRequest: 20_000,
			outputTokensPerRequest: 3_000,
		};
		const tokens = monthlyTokensFromEstimate(usage);
		expect(tokens.inputTokensPerMonth).toBe(10 * 30 * 20_000);
		expect(tokens.outputTokensPerMonth).toBe(10 * 30 * 3_000);
	});
});

describe("monthlyApiCost", () => {
	it("prices input and output tokens independently at the model's per-MTok rate", () => {
		const cost = monthlyApiCost(
			{ inputTokensPerMonth: 1_000_000, outputTokensPerMonth: 1_000_000 },
			sonnet,
		);
		expect(cost).toBeCloseTo(sonnet.inputPerMTok + sonnet.outputPerMTok, 10);
	});

	it("returns 0 for zero usage", () => {
		const cost = monthlyApiCost(
			{ inputTokensPerMonth: 0, outputTokensPerMonth: 0 },
			sonnet,
		);
		expect(cost).toBe(0);
	});
});

describe("breakEvenRequestsPerDay", () => {
	it("matches the requests/day where monthlyApiCost equals the plan price", () => {
		const shape = {
			inputTokensPerRequest: 20_000,
			outputTokensPerRequest: 3_000,
		};
		const breakEven = breakEvenRequestsPerDay(shape, sonnet, claudePro);
		const tokens = monthlyTokensFromEstimate({
			requestsPerDay: breakEven,
			...shape,
		});
		expect(monthlyApiCost(tokens, sonnet)).toBeCloseTo(
			claudePro.pricePerMonth,
			8,
		);
	});

	it("is infinite when the per-request token shape costs nothing", () => {
		const breakEven = breakEvenRequestsPerDay(
			{ inputTokensPerRequest: 0, outputTokensPerRequest: 0 },
			sonnet,
			claudePro,
		);
		expect(breakEven).toBe(Number.POSITIVE_INFINITY);
	});

	it("scales down as the model gets more expensive", () => {
		const opus = API_MODELS.find((model) => model.id === "claude-opus-5-5");
		if (!opus) throw new Error("fixture model missing");
		const shape = {
			inputTokensPerRequest: 20_000,
			outputTokensPerRequest: 3_000,
		};
		const sonnetBreakEven = breakEvenRequestsPerDay(shape, sonnet, claudePro);
		const opusBreakEven = breakEvenRequestsPerDay(shape, opus, claudePro);
		expect(opusBreakEven).toBeLessThan(sonnetBreakEven);
	});
});
