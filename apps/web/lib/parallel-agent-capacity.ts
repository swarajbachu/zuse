export interface CapacityInputs {
	/** Usage allowance that resets on a timer, e.g. messages, credits, or agent-hours. */
	allowancePerWindow: number;
	/** Length of the reset window, in hours. */
	windowHours: number;
	/** Wall-clock length of one typical agent task, in hours. */
	taskDurationHours: number;
	/** Usage consumed by one typical task, in the same unit as allowancePerWindow. */
	usagePerTask: number;
	/** Headroom to keep in reserve, 0-99. */
	safetyMarginPercent: number;
}

export interface CapacityResult {
	maxParallelSessions: number;
	allowedUsagePerHour: number;
	usagePerSessionPerHour: number;
	utilizationAtMax: number;
}

function isPositiveFinite(value: number): boolean {
	return Number.isFinite(value) && value > 0;
}

export function estimateParallelCapacity(
	inputs: CapacityInputs,
): CapacityResult | null {
	const {
		allowancePerWindow,
		windowHours,
		taskDurationHours,
		usagePerTask,
		safetyMarginPercent,
	} = inputs;

	if (
		!isPositiveFinite(allowancePerWindow) ||
		!isPositiveFinite(windowHours) ||
		!isPositiveFinite(taskDurationHours) ||
		!isPositiveFinite(usagePerTask) ||
		!Number.isFinite(safetyMarginPercent) ||
		safetyMarginPercent < 0 ||
		safetyMarginPercent >= 100
	) {
		return null;
	}

	const allowedUsagePerHour =
		(allowancePerWindow * (1 - safetyMarginPercent / 100)) / windowHours;
	const usagePerSessionPerHour = usagePerTask / taskDurationHours;
	const maxParallelSessions = Math.max(
		0,
		Math.floor(allowedUsagePerHour / usagePerSessionPerHour),
	);
	const usageAtMax = maxParallelSessions * usagePerSessionPerHour;
	const fullBudgetPerHour = allowancePerWindow / windowHours;
	const utilizationAtMax =
		fullBudgetPerHour > 0 ? usageAtMax / fullBudgetPerHour : 0;

	return {
		maxParallelSessions,
		allowedUsagePerHour,
		usagePerSessionPerHour,
		utilizationAtMax,
	};
}
