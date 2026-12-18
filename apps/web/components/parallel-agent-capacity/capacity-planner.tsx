"use client";

import { ArrowLeft, Info, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { type ReactNode, useId, useMemo, useState } from "react";
import { LogoMark } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { estimateParallelCapacity } from "@/lib/parallel-agent-capacity";
import { PROVIDER_PRESETS } from "@/lib/parallel-agent-capacity-presets";

type HoursUnit = "minutes" | "hours" | "days";

const UNIT_TO_HOURS: Record<HoursUnit, number> = {
	minutes: 1 / 60,
	hours: 1,
	days: 24,
};

function NumberField({
	label,
	hint,
	value,
	onChange,
	min = 0,
	step = 1,
	unit,
}: {
	label: string;
	hint?: string;
	value: number;
	onChange: (value: number) => void;
	min?: number;
	step?: number;
	unit?: ReactNode;
}) {
	const id = useId();
	return (
		<div className="flex flex-col gap-1.5">
			<label htmlFor={id} className="text-heading text-sm font-medium">
				{label}
			</label>
			<div className="flex items-center gap-2">
				<input
					id={id}
					type="number"
					inputMode="decimal"
					min={min}
					step={step}
					value={Number.isFinite(value) ? value : ""}
					onChange={(event) => onChange(event.target.valueAsNumber)}
					className="border-border bg-card text-heading focus-visible:ring-heading/60 w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:outline-none"
				/>
				{unit}
			</div>
			{hint && (
				<p className="text-muted-foreground text-xs leading-5">{hint}</p>
			)}
		</div>
	);
}

function UnitSelect({
	value,
	onChange,
	options,
}: {
	value: HoursUnit;
	onChange: (value: HoursUnit) => void;
	options: HoursUnit[];
}) {
	return (
		<select
			aria-label="Unit"
			value={value}
			onChange={(event) => onChange(event.target.value as HoursUnit)}
			className="border-border bg-card text-heading focus-visible:ring-heading/60 shrink-0 rounded-md border px-2 py-2 text-sm focus-visible:ring-2 focus-visible:outline-none"
		>
			{options.map((option) => (
				<option key={option} value={option}>
					{option}
				</option>
			))}
		</select>
	);
}

function Stat({ label, value }: { label: string; value: string }) {
	return (
		<div className="flex flex-col gap-1">
			<span className="text-muted-foreground text-xs">{label}</span>
			<span className="text-heading text-sm font-medium">{value}</span>
		</div>
	);
}

export function CapacityPlanner() {
	const [allowance, setAllowance] = useState(100);
	const [windowValue, setWindowValue] = useState(5);
	const [windowUnit, setWindowUnit] = useState<HoursUnit>("hours");
	const [taskDuration, setTaskDuration] = useState(30);
	const [taskDurationUnit, setTaskDurationUnit] =
		useState<HoursUnit>("minutes");
	const [usagePerTask, setUsagePerTask] = useState(10);
	const [margin, setMargin] = useState(20);
	const [presetId, setPresetId] = useState("custom");

	const selectedPreset = PROVIDER_PRESETS.find(
		(preset) => preset.id === presetId,
	);

	function applyPreset(id: string) {
		setPresetId(id);
		const preset = PROVIDER_PRESETS.find((candidate) => candidate.id === id);
		if (!preset) return;
		setWindowValue(preset.windowValue);
		setWindowUnit(preset.windowUnit);
		setAllowance(preset.allowance ?? Number.NaN);
	}

	const windowHours = windowValue * UNIT_TO_HOURS[windowUnit];
	const taskDurationHours = taskDuration * UNIT_TO_HOURS[taskDurationUnit];

	const result = useMemo(
		() =>
			estimateParallelCapacity({
				allowancePerWindow: allowance,
				windowHours,
				taskDurationHours,
				usagePerTask,
				safetyMarginPercent: margin,
			}),
		[allowance, windowHours, taskDurationHours, usagePerTask, margin],
	);

	return (
		<main className="bg-background text-foreground min-h-dvh overflow-y-auto">
			<div className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col px-4 py-8 sm:px-6">
				<header className="flex items-center justify-between gap-4">
					<Link
						href="/"
						className="text-heading flex items-center gap-2 text-sm font-medium"
					>
						<LogoMark className="size-6" />
						<span>Zuse</span>
					</Link>
					<div className="flex items-center gap-4">
						<ThemeToggle />
						<Link
							href="/"
							className="text-muted-foreground hover:text-heading flex items-center gap-1.5 text-sm transition-colors"
						>
							<ArrowLeft size={13} />
							<span>Back to Zuse</span>
						</Link>
					</div>
				</header>

				<div className="mt-10 flex flex-col gap-3">
					<h1 className="text-heading text-2xl font-semibold -tracking-sm sm:text-3xl">
						Parallel agent capacity planner
					</h1>
					<p className="text-muted-foreground text-sm leading-6">
						<Link
							href="/blog/run-six-agents-side-by-side"
							className="text-heading underline underline-offset-2"
						>
							Running several coding agents side by side
						</Link>{" "}
						and{" "}
						<Link
							href="/blog/parallel-agents-without-collisions"
							className="text-heading underline underline-offset-2"
						>
							giving each one its own checkout
						</Link>{" "}
						solves the collision problem. It doesn&apos;t answer a different
						question: how many of those sessions can actually run at once before
						a shared, time-boxed usage allowance runs out partway through the
						day. Enter the numbers from your own plan below to see where that
						ceiling is.
					</p>
				</div>

				<div className="border-border bg-card mt-8 rounded-xl border p-5 sm:p-6">
					<h2 className="text-heading text-sm font-semibold">
						Your plan&apos;s limits
					</h2>
					<p className="text-muted-foreground mt-1 text-xs leading-5">
						Most coding-agent subscriptions publish usage as an allowance that
						resets on a timer (for example, a rolling window or a weekly cap).
						You can usually find the exact figures on your account&apos;s
						billing or usage page.
					</p>
					<div className="mt-4 flex flex-col gap-1.5">
						<label
							htmlFor="preset"
							className="text-heading text-sm font-medium"
						>
							Start from a published plan
						</label>
						<select
							id="preset"
							value={presetId}
							onChange={(event) => applyPreset(event.target.value)}
							className="border-border bg-card text-heading focus-visible:ring-heading/60 w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:outline-none sm:w-auto"
						>
							<option value="custom">Custom (enter your own numbers)</option>
							{PROVIDER_PRESETS.map((preset) => (
								<option key={preset.id} value={preset.id}>
									{preset.label}
								</option>
							))}
						</select>
					</div>
					{selectedPreset && (
						<div className="border-border bg-elevated mt-3 rounded-lg border p-3 text-xs leading-5">
							<p className="text-muted-foreground">{selectedPreset.note}</p>
							<a
								href={selectedPreset.sourceHref}
								target="_blank"
								rel="noopener noreferrer"
								className="text-heading mt-1.5 inline-block underline underline-offset-2"
							>
								{selectedPreset.sourceLabel} ↗
							</a>
						</div>
					)}
					<div className="mt-4 grid gap-5 sm:grid-cols-2">
						<NumberField
							label="Usage allowance per reset window"
							hint="In whatever unit your plan uses: messages, prompts, credits, or agent-hours."
							value={allowance}
							min={0}
							step={1}
							onChange={setAllowance}
						/>
						<NumberField
							label="Reset window length"
							value={windowValue}
							min={0}
							step={1}
							onChange={setWindowValue}
							unit={
								<UnitSelect
									value={windowUnit}
									onChange={setWindowUnit}
									options={["hours", "days"]}
								/>
							}
						/>
						<NumberField
							label="Typical task duration"
							hint="How long one agent session usually runs before it's done or handed off."
							value={taskDuration}
							min={0}
							step={1}
							onChange={setTaskDuration}
							unit={
								<UnitSelect
									value={taskDurationUnit}
									onChange={setTaskDurationUnit}
									options={["minutes", "hours"]}
								/>
							}
						/>
						<NumberField
							label="Usage consumed by one typical task"
							hint="Same unit as the allowance above."
							value={usagePerTask}
							min={0}
							step={1}
							onChange={setUsagePerTask}
						/>
					</div>
					<div className="mt-5">
						<label
							htmlFor="margin"
							className="text-heading text-sm font-medium"
						>
							Safety margin: {margin}%
						</label>
						<input
							id="margin"
							type="range"
							min={0}
							max={60}
							step={5}
							value={margin}
							onChange={(event) => setMargin(event.target.valueAsNumber)}
							className="accent-primary mt-2 w-full"
						/>
						<p className="text-muted-foreground mt-1 text-xs leading-5">
							Headroom so a slightly longer task or a burst of activity
							doesn&apos;t put you over the edge.
						</p>
					</div>
				</div>

				<div className="border-border bg-card mt-6 rounded-xl border p-5 sm:p-6">
					{result ? (
						<>
							<p className="text-muted-foreground text-xs">
								Estimated parallel capacity
							</p>
							<p className="text-heading mt-1 text-4xl font-semibold -tracking-sm">
								≈ {result.maxParallelSessions}{" "}
								<span className="text-xl font-medium">
									session{result.maxParallelSessions === 1 ? "" : "s"} at once
								</span>
							</p>
							{result.maxParallelSessions === 0 && (
								<p className="text-muted-foreground mt-2 text-sm leading-6">
									With this margin and task size, there&apos;s no safe room for
									a second concurrent session. Consider running tasks one after
									another instead, or revisit the margin and task size above.
								</p>
							)}
							<div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
								<Stat
									label="Budget after margin"
									value={`${result.allowedUsagePerHour.toFixed(2)} / hr`}
								/>
								<Stat
									label="Usage per active session"
									value={`${result.usagePerSessionPerHour.toFixed(2)} / hr`}
								/>
								<Stat
									label="Window used at that pace"
									value={`${Math.round(result.utilizationAtMax * 100)}%`}
								/>
							</div>
						</>
					) : (
						<p className="text-muted-foreground flex items-center gap-2 text-sm">
							<Info size={14} />
							Fill in your plan&apos;s allowance, reset window, task duration,
							and usage per task to see an estimate.
						</p>
					)}
				</div>

				<div className="border-border bg-elevated mt-6 flex gap-3 rounded-xl border p-4 text-sm">
					<TriangleAlert size={16} className="mt-0.5 shrink-0" />
					<p className="text-muted-foreground leading-6">
						<span className="text-heading font-medium">
							This is a planning estimate, not a guarantee.
						</span>{" "}
						Real rate and usage limits vary by account, plan tier, and provider,
						are adjusted over time, and often reset on rolling windows rather
						than a fixed clock. Treat this number as a rough guide for planning
						parallel work, and check your provider&apos;s current published
						limits before relying on an exact figure.
					</p>
				</div>

				<details className="mt-6 text-sm">
					<summary className="text-heading cursor-pointer font-medium">
						How this is calculated
					</summary>
					<p className="text-muted-foreground mt-2 leading-6">
						The allowance is converted into a rate: how much usage you&apos;re
						allowed per hour, after setting aside the safety margin. One typical
						task is converted into the same rate: how much usage an active
						session burns per hour it runs. Dividing the first rate by the
						second gives the number of sessions that could run continuously, in
						parallel, without the combined rate outrunning the allowance before
						it resets. All of this runs in your browser; nothing you type here
						is sent anywhere.
					</p>
				</details>

				<p className="text-muted-foreground mt-10 pb-8 text-xs">
					No data leaves your device. This tool only performs arithmetic on the
					numbers you enter.
				</p>
			</div>
		</main>
	);
}
