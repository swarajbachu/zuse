export type PresetWindowUnit = "hours" | "days";

export interface ProviderPreset {
	id: string;
	/** Short label shown in the preset picker. */
	label: string;
	windowValue: number;
	windowUnit: PresetWindowUnit;
	/**
	 * Usage allowance per reset window, in the provider's own published unit
	 * (requests/day, messages/5h, etc). Left undefined where the provider
	 * publishes only a relative multiplier or a wide per-model estimate
	 * rather than one fixed number — the note explains why and links to
	 * the source instead of guessing at a figure.
	 */
	allowance?: number;
	note: string;
	sourceLabel: string;
	sourceHref: string;
}

/**
 * Figures last checked against each provider's own published page on
 * 2026-12-18. Providers change these without notice — the note on every
 * preset says so, and the linked page is the figure of record.
 */
export const PROVIDER_PRESETS: ProviderPreset[] = [
	{
		id: "claude-pro",
		label: "Claude Pro",
		windowValue: 5,
		windowUnit: "hours",
		note: "Anthropic publishes Max and Ultra as multiples of Pro, not an absolute number for any tier: Pro is the 1x baseline, with a 5-hour session limit and a separate weekly limit. Check Settings → Usage in your account for your current allowance.",
		sourceLabel: "Anthropic pricing page",
		sourceHref: "https://claude.com/pricing",
	},
	{
		id: "claude-max",
		label: "Claude Max",
		windowValue: 5,
		windowUnit: "hours",
		note: "Anthropic lists Max as roughly 5x Pro's usage, both every 5 hours and every week. No absolute figure is published for either tier — use your own account's Usage page for the real number.",
		sourceLabel: "Anthropic pricing page",
		sourceHref: "https://claude.com/pricing",
	},
	{
		id: "claude-ultra",
		label: "Claude Ultra",
		windowValue: 7,
		windowUnit: "days",
		note: "Anthropic lists Ultra as roughly 10x Pro's weekly usage, with no separate 5-hour limit for verified accounts — so the window here is the week, not a session. No absolute figure is published; check your account's Usage page.",
		sourceLabel: "Anthropic pricing page",
		sourceHref: "https://claude.com/pricing",
	},
	{
		id: "codex-plus",
		label: "ChatGPT Plus (Codex)",
		windowValue: 5,
		windowUnit: "hours",
		note: 'OpenAI publishes a 5-hour window plus a separate weekly one, with per-model local-message estimates that range from roughly single digits to several thousand per 5 hours depending on the model — explicitly "estimates, not fixed limits." Pick a figure from your own Usage page for the model you actually use.',
		sourceLabel: "OpenAI Codex pricing",
		sourceHref: "https://learn.chatgpt.com/docs/pricing",
	},
	{
		id: "codex-pro",
		label: "ChatGPT Pro (Codex)",
		windowValue: 7,
		windowUnit: "days",
		note: "OpenAI says Pro plans ($100/$200/$500 tiers) currently have no 5-hour limit, only a weekly one, so the window here is the week. OpenAI doesn't publish an absolute weekly number or a multiplier versus Plus — check your Usage page.",
		sourceLabel: "OpenAI Codex pricing",
		sourceHref: "https://learn.chatgpt.com/docs/pricing",
	},
	{
		id: "gemini-cli-pro",
		label: "Gemini CLI — Google AI Pro",
		windowValue: 1,
		windowUnit: "days",
		allowance: 1500,
		note: "The last figure Google published for Gemini CLI before the product was replaced by Antigravity CLI on June 18, 2026: 1,500 requests per user per day for Google AI Pro. Google hasn't published a comparable fixed number for Antigravity — treat this as historical, not current.",
		sourceLabel: "Gemini CLI quota docs (superseded)",
		sourceHref: "https://geminicli.com/docs/resources/quota-and-pricing",
	},
	{
		id: "gemini-cli-ultra",
		label: "Gemini CLI — Google AI Ultra",
		windowValue: 1,
		windowUnit: "days",
		allowance: 2000,
		note: "The last figure Google published for Gemini CLI before the product was replaced by Antigravity CLI on June 18, 2026: 2,000 requests per user per day for Google AI Ultra. Google hasn't published a comparable fixed number for Antigravity — treat this as historical, not current.",
		sourceLabel: "Gemini CLI quota docs (superseded)",
		sourceHref: "https://geminicli.com/docs/resources/quota-and-pricing",
	},
];
