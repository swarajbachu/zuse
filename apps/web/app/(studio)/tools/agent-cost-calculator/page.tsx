import type { Metadata } from "next";
import { AgentCostCalculator } from "@/components/agent-cost-calculator/agent-cost-calculator";

export const metadata: Metadata = {
	title: "Agent cost calculator — Zuse",
	description:
		"Estimate whether pay-as-you-go API billing or a flat monthly plan is cheaper for your coding agent usage, with every price point sourced and linked. Free, private, and entirely in your browser.",
	alternates: { canonical: "/tools/agent-cost-calculator" },
};

export default function AgentCostCalculatorPage() {
	return <AgentCostCalculator />;
}
