import type { Metadata } from "next";
import { CapacityPlanner } from "@/components/parallel-agent-capacity/capacity-planner";

export const metadata: Metadata = {
	title: "Parallel agent capacity planner — Zuse",
	description:
		"Estimate how many coding-agent sessions you could run in parallel before hitting your subscription's usage limits. Free, private, and entirely in your browser.",
	alternates: { canonical: "/tools/parallel-agent-capacity" },
};

export default function ParallelAgentCapacityPage() {
	return <CapacityPlanner />;
}
