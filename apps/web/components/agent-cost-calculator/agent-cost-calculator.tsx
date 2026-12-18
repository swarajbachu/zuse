"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useId, useMemo, useState } from "react";
import { LogoMark } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import {
	API_MODELS,
	type ApiModelPricing,
	breakEvenRequestsPerDay,
	monthlyApiCost,
	monthlyTokensFromEstimate,
	SUBSCRIPTION_PLANS,
	type SubscriptionPlan,
} from "@/lib/agent-cost-calculator";

const currency = new Intl.NumberFormat("en-US", {
	style: "currency",
	currency: "USD",
	maximumFractionDigits: 2,
});

const wholeNumber = new Intl.NumberFormat("en-US", {
	maximumFractionDigits: 0,
});

function formatRequestsPerDay(value: number): string {
	if (!Number.isFinite(value)) return "any volume you'd realistically run";
	return `~${wholeNumber.format(Math.max(1, Math.round(value)))} requests/day`;
}

function NumberField({
	label,
	hint,
	value,
	onChange,
	min = 0,
	step = 1,
}: {
	label: string;
	hint?: string;
	value: number;
	onChange: (value: number) => void;
	min?: number;
	step?: number;
}) {
	const id = useId();
	return (
		<div className="flex flex-col gap-1.5">
			<label className="text-heading text-sm font-medium" htmlFor={id}>
				{label}
			</label>
			<input
				id={id}
				type="number"
				inputMode="numeric"
				min={min}
				step={step}
				value={Number.isFinite(value) ? value : 0}
				onChange={(event) => onChange(Number(event.target.value))}
				className="border-border bg-card text-foreground focus-visible:ring-primary h-9 rounded-md border px-3 text-sm focus-visible:ring-2 focus-visible:outline-none"
			/>
			{hint ? (
				<span className="text-muted-foreground text-xs">{hint}</span>
			) : null}
		</div>
	);
}

function SelectField<T extends { id: string; label: string }>({
	label,
	options,
	value,
	onChange,
}: {
	label: string;
	options: T[];
	value: string;
	onChange: (id: string) => void;
}) {
	const id = useId();
	return (
		<div className="flex flex-col gap-1.5">
			<label className="text-heading text-sm font-medium" htmlFor={id}>
				{label}
			</label>
			<select
				id={id}
				value={value}
				onChange={(event) => onChange(event.target.value)}
				className="border-border bg-card text-foreground focus-visible:ring-primary h-9 rounded-md border px-3 text-sm focus-visible:ring-2 focus-visible:outline-none"
			>
				{options.map((option) => (
					<option key={option.id} value={option.id}>
						{option.label}
					</option>
				))}
			</select>
		</div>
	);
}

type UsageMode = "requests" | "tokens";

export function AgentCostCalculator() {
	const [mode, setMode] = useState<UsageMode>("requests");
	const [requestsPerDay, setRequestsPerDay] = useState(20);
	const [inputTokensPerRequest, setInputTokensPerRequest] = useState(20_000);
	const [outputTokensPerRequest, setOutputTokensPerRequest] = useState(3_000);
	const [inputTokensPerMonth, setInputTokensPerMonth] = useState(12_000_000);
	const [outputTokensPerMonth, setOutputTokensPerMonth] = useState(1_800_000);
	const [modelId, setModelId] = useState(API_MODELS[1].id);
	const [planId, setPlanId] = useState(SUBSCRIPTION_PLANS[0].id);

	const model = useMemo<ApiModelPricing>(
		() =>
			API_MODELS.find((candidate) => candidate.id === modelId) ?? API_MODELS[0],
		[modelId],
	);
	const plan = useMemo<SubscriptionPlan>(
		() =>
			SUBSCRIPTION_PLANS.find((candidate) => candidate.id === planId) ??
			SUBSCRIPTION_PLANS[0],
		[planId],
	);

	const tokens = useMemo(() => {
		if (mode === "tokens") {
			return { inputTokensPerMonth, outputTokensPerMonth };
		}
		return monthlyTokensFromEstimate({
			requestsPerDay,
			inputTokensPerRequest,
			outputTokensPerRequest,
		});
	}, [
		mode,
		inputTokensPerMonth,
		outputTokensPerMonth,
		requestsPerDay,
		inputTokensPerRequest,
		outputTokensPerRequest,
	]);

	const apiCost = useMemo(() => monthlyApiCost(tokens, model), [tokens, model]);
	const delta = plan.pricePerMonth - apiCost;
	const cheaper =
		Math.abs(delta) < 0.01 ? "tie" : delta > 0 ? "api" : "subscription";

	const breakEven = useMemo(() => {
		if (mode === "tokens") return null;
		return breakEvenRequestsPerDay(
			{ inputTokensPerRequest, outputTokensPerRequest },
			model,
			plan,
		);
	}, [mode, inputTokensPerRequest, outputTokensPerRequest, model, plan]);

	return (
		<main className="bg-background text-foreground min-h-dvh">
			<div className="border-border flex items-center justify-between border-b px-4 py-3 sm:px-8">
				<Link
					href="/"
					className="text-muted-foreground hover:text-heading flex items-center gap-2 text-sm transition-colors"
				>
					<ArrowLeft size={15} aria-hidden="true" />
					<LogoMark className="size-6" />
					<span className="font-medium">Zuse</span>
				</Link>
				<ThemeToggle />
			</div>

			<div className="mx-auto flex max-w-3xl flex-col gap-10 px-4 py-10 sm:px-8 sm:py-16">
				<header className="flex flex-col gap-3">
					<h1 className="text-heading text-2xl font-semibold sm:text-3xl">
						Agent cost calculator
					</h1>
					<p className="text-muted-foreground text-sm leading-6 sm:text-base">
						Pay-as-you-go API billing charges for exactly what a coding agent
						uses. A flat subscription charges the same amount whether the agent
						runs twice or runs all day. Enter a rough estimate of your own usage
						below and this tool tells you, in dollars, which approach comes out
						cheaper at that volume. Everything runs in your browser — nothing
						you type here is sent anywhere.
					</p>
				</header>

				<section className="flex flex-col gap-6">
					<div className="flex gap-2">
						<button
							type="button"
							onClick={() => setMode("requests")}
							aria-pressed={mode === "requests"}
							className={`h-8 rounded-md px-3 text-sm font-medium transition-colors ${
								mode === "requests"
									? "bg-primary text-primary-foreground"
									: "bg-elevated text-muted-foreground hover:text-heading"
							}`}
						>
							Estimate from requests/day
						</button>
						<button
							type="button"
							onClick={() => setMode("tokens")}
							aria-pressed={mode === "tokens"}
							className={`h-8 rounded-md px-3 text-sm font-medium transition-colors ${
								mode === "tokens"
									? "bg-primary text-primary-foreground"
									: "bg-elevated text-muted-foreground hover:text-heading"
							}`}
						>
							I know my tokens/month
						</button>
					</div>

					{mode === "requests" ? (
						<div className="grid gap-4 sm:grid-cols-3">
							<NumberField
								label="Requests per day"
								value={requestsPerDay}
								onChange={setRequestsPerDay}
								min={0}
							/>
							<NumberField
								label="Input tokens / request"
								hint="Estimate — files, prior turns, and tool output read into context. Adjust to match your own usage."
								value={inputTokensPerRequest}
								onChange={setInputTokensPerRequest}
								min={0}
								step={1000}
							/>
							<NumberField
								label="Output tokens / request"
								hint="Estimate — the reply, the diff, and any tool calls the agent writes back."
								value={outputTokensPerRequest}
								onChange={setOutputTokensPerRequest}
								min={0}
								step={100}
							/>
						</div>
					) : (
						<div className="grid gap-4 sm:grid-cols-2">
							<NumberField
								label="Input tokens / month"
								value={inputTokensPerMonth}
								onChange={setInputTokensPerMonth}
								min={0}
								step={100_000}
							/>
							<NumberField
								label="Output tokens / month"
								value={outputTokensPerMonth}
								onChange={setOutputTokensPerMonth}
								min={0}
								step={10_000}
							/>
						</div>
					)}

					<div className="grid gap-4 sm:grid-cols-2">
						<SelectField
							label="Pay-as-you-go model"
							options={API_MODELS}
							value={modelId}
							onChange={setModelId}
						/>
						<SelectField
							label="Flat subscription plan"
							options={SUBSCRIPTION_PLANS}
							value={planId}
							onChange={setPlanId}
						/>
					</div>
				</section>

				<section
					className="border-border bg-card flex flex-col gap-4 rounded-xl border p-5 sm:p-6"
					aria-live="polite"
				>
					<div className="flex flex-col gap-1">
						<span className="text-heading text-lg font-semibold">
							{cheaper === "tie"
								? "Both cost about the same at this volume."
								: cheaper === "api"
									? `Pay-as-you-go on ${model.label} is cheaper by ${currency.format(Math.abs(delta))}/mo.`
									: `${plan.label} is cheaper by ${currency.format(Math.abs(delta))}/mo.`}
						</span>
						<span className="text-muted-foreground text-sm">
							At this volume: {currency.format(apiCost)}/mo pay-as-you-go on{" "}
							{model.label} vs. {currency.format(plan.pricePerMonth)}/mo flat on{" "}
							{plan.label}.
						</span>
					</div>

					{breakEven !== null ? (
						<p className="text-muted-foreground text-sm leading-6">
							With {wholeNumber.format(inputTokensPerRequest)} input and{" "}
							{wholeNumber.format(outputTokensPerRequest)} output tokens per
							request on {model.label}, the break-even point against{" "}
							{plan.label} is {formatRequestsPerDay(breakEven)}. Below that,
							pay-as-you-go is cheaper; above it, the flat plan is.
						</p>
					) : null}

					<p className="text-muted-foreground text-xs leading-5">
						This compares dollar cost only. {plan.label} also caps usage on a
						recurring window rather than a token budget, and neither Anthropic
						nor OpenAI publishes that cap as an exact token or request count
						(see the plan's note below) — this tool assumes your usage fits
						inside it.
					</p>
				</section>

				<section className="flex flex-col gap-3">
					<h2 className="text-heading text-base font-semibold">
						Where these numbers come from
					</h2>
					<dl className="text-sm leading-6">
						<div className="flex flex-col gap-1 py-2">
							<dt className="text-heading font-medium">
								{model.label}: {currency.format(model.inputPerMTok)} / M input
								tokens, {currency.format(model.outputPerMTok)} / M output tokens
							</dt>
							<dd className="text-muted-foreground">
								<a
									href={model.source.url}
									target="_blank"
									rel="noopener noreferrer"
									className="hover:text-heading underline underline-offset-2"
								>
									{model.source.label}
								</a>
							</dd>
						</div>
						<div className="border-border flex flex-col gap-1 border-t py-2">
							<dt className="text-heading font-medium">
								{plan.label}: {currency.format(plan.pricePerMonth)}/mo
							</dt>
							<dd className="text-muted-foreground">{plan.note}</dd>
							<dd className="text-muted-foreground">
								<a
									href={plan.source.url}
									target="_blank"
									rel="noopener noreferrer"
									className="hover:text-heading underline underline-offset-2"
								>
									{plan.source.label}
								</a>
							</dd>
						</div>
					</dl>
					<p className="text-muted-foreground text-xs leading-5">
						Prices checked against each provider's published pricing page on
						2026-12-18 and may have changed since — follow the links above for
						the current figures. Per-request token counts are your own estimate,
						not a published number.
					</p>
				</section>
			</div>
		</main>
	);
}
