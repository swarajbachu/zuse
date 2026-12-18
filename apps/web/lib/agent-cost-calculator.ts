/**
 * Pricing data and pure calculations for the agent cost calculator tool.
 * Every price below is a published figure from the cited source, checked 2026-12-18.
 * Nothing here is invented: when a provider does not publish an exact usage cap in
 * tokens or requests, the plan's `note` says so instead of guessing a number.
 */

export interface PricingSource {
	label: string;
	url: string;
}

export const ANTHROPIC_API_SOURCE: PricingSource = {
	label: "Anthropic API pricing",
	url: "https://platform.claude.com/docs/en/about-claude/pricing",
};

export const ANTHROPIC_PLAN_SOURCE: PricingSource = {
	label: "Claude plan pricing",
	url: "https://claude.com/pricing",
};

export const OPENAI_API_SOURCE: PricingSource = {
	label: "OpenAI API pricing",
	url: "https://developers.openai.com/api/docs/pricing",
};

export const OPENAI_PLAN_SOURCE: PricingSource = {
	label: "ChatGPT plan pricing",
	url: "https://chatgpt.com/pricing",
};

export type Provider = "anthropic" | "openai";

export interface ApiModelPricing {
	id: string;
	provider: Provider;
	label: string;
	/** USD per 1,000,000 input tokens, pay-as-you-go. */
	inputPerMTok: number;
	/** USD per 1,000,000 output tokens, pay-as-you-go. */
	outputPerMTok: number;
	source: PricingSource;
}

export interface SubscriptionPlan {
	id: string;
	provider: Provider;
	label: string;
	/** USD, lowest standard monthly price (ignores annual-billing discounts). */
	pricePerMonth: number;
	/** What the plan includes and how its usage cap is described by the provider. */
	note: string;
	source: PricingSource;
}

export const API_MODELS: ApiModelPricing[] = [
	{
		id: "claude-haiku-5-5",
		provider: "anthropic",
		label: "Claude Haiku 5.5 (prompts ≤100K tokens)",
		inputPerMTok: 0.1,
		outputPerMTok: 0.5,
		source: ANTHROPIC_API_SOURCE,
	},
	{
		id: "claude-sonnet-5-5",
		provider: "anthropic",
		label: "Claude Sonnet 5.5",
		inputPerMTok: 2,
		outputPerMTok: 10,
		source: ANTHROPIC_API_SOURCE,
	},
	{
		id: "claude-opus-5-5",
		provider: "anthropic",
		label: "Claude Opus 5.5",
		inputPerMTok: 4,
		outputPerMTok: 20,
		source: ANTHROPIC_API_SOURCE,
	},
	{
		id: "gpt-6-luna",
		provider: "openai",
		label: "GPT-6 Luna",
		inputPerMTok: 0.1,
		outputPerMTok: 0.5,
		source: OPENAI_API_SOURCE,
	},
	{
		id: "gpt-5-3-codex",
		provider: "openai",
		label: "GPT-5.3 Codex (standard)",
		inputPerMTok: 1.75,
		outputPerMTok: 14,
		source: OPENAI_API_SOURCE,
	},
	{
		id: "gpt-6-3-astra",
		provider: "openai",
		label: "GPT-6.3 Astra",
		inputPerMTok: 8,
		outputPerMTok: 40,
		source: OPENAI_API_SOURCE,
	},
];

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
	{
		id: "claude-pro",
		provider: "anthropic",
		label: "Claude Pro",
		pricePerMonth: 20,
		note: "$20/mo billed monthly ($17/mo if billed annually). Usage resets on a 5-hour window and a weekly window; Anthropic does not publish an exact token or message cap for this limit.",
		source: ANTHROPIC_PLAN_SOURCE,
	},
	{
		id: "claude-max-5x",
		provider: "anthropic",
		label: "Claude Max (5x)",
		pricePerMonth: 100,
		note: "$100/mo. Published as 5x Claude Pro's usage per 5-hour window and per week, plus $100/mo in API credits. No exact token cap is published.",
		source: ANTHROPIC_PLAN_SOURCE,
	},
	{
		id: "claude-ultra",
		provider: "anthropic",
		label: "Claude Ultra",
		pricePerMonth: 200,
		note: "$200/mo. Published as no 5-hour cap for verified accounts and 10x Claude Pro's weekly usage, plus $200/mo in API credits. No exact token cap is published.",
		source: ANTHROPIC_PLAN_SOURCE,
	},
	{
		id: "chatgpt-plus",
		provider: "openai",
		label: "ChatGPT Plus",
		pricePerMonth: 20,
		note: '$20/mo. Published as "expanded access to Codex on desktop, web, and mobile" with limits that apply; OpenAI does not publish an exact request or token cap.',
		source: OPENAI_PLAN_SOURCE,
	},
	{
		id: "chatgpt-pro",
		provider: "openai",
		label: "ChatGPT Pro",
		pricePerMonth: 100,
		note: "Starts at $100/mo (tiers run to $500/mo), including up to $500/mo in API credits depending on tier. No exact request or token cap is published for the plan usage itself.",
		source: OPENAI_PLAN_SOURCE,
	},
];

export interface UsageEstimate {
	requestsPerDay: number;
	inputTokensPerRequest: number;
	outputTokensPerRequest: number;
}

export interface MonthlyTokens {
	inputTokensPerMonth: number;
	outputTokensPerMonth: number;
}

const DAYS_PER_MONTH = 30;

export function monthlyTokensFromEstimate(usage: UsageEstimate): MonthlyTokens {
	const requestsPerMonth = usage.requestsPerDay * DAYS_PER_MONTH;
	return {
		inputTokensPerMonth: requestsPerMonth * usage.inputTokensPerRequest,
		outputTokensPerMonth: requestsPerMonth * usage.outputTokensPerRequest,
	};
}

export function monthlyApiCost(
	tokens: MonthlyTokens,
	model: ApiModelPricing,
): number {
	return (
		(tokens.inputTokensPerMonth / 1_000_000) * model.inputPerMTok +
		(tokens.outputTokensPerMonth / 1_000_000) * model.outputPerMTok
	);
}

/**
 * Requests/day at which the pay-as-you-go API cost for `model` would equal
 * `plan`'s flat monthly price, given a fixed per-request token shape.
 * Returns `Infinity` when the per-request cost is zero (the API side never
 * catches up to a flat fee).
 */
export function breakEvenRequestsPerDay(
	requestTokenShape: Pick<
		UsageEstimate,
		"inputTokensPerRequest" | "outputTokensPerRequest"
	>,
	model: ApiModelPricing,
	plan: SubscriptionPlan,
): number {
	const costPerRequest =
		(requestTokenShape.inputTokensPerRequest / 1_000_000) * model.inputPerMTok +
		(requestTokenShape.outputTokensPerRequest / 1_000_000) *
			model.outputPerMTok;
	const costPerMonthPerRequestPerDay = costPerRequest * DAYS_PER_MONTH;
	if (costPerMonthPerRequestPerDay <= 0) return Number.POSITIVE_INFINITY;
	return plan.pricePerMonth / costPerMonthPerRequestPerDay;
}
