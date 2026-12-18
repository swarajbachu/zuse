import "./studio.css";
import type { Metadata } from "next";
import { AgentsMdGenerator } from "@/components/agents-md-generator/agents-md-generator";

export const metadata: Metadata = {
	title: "AGENTS.md generator — Zuse",
	description:
		"Generate a ready-to-use AGENTS.md file from your stack, package manager, and commands. Free, private, and entirely in your browser — matches the open agents.md convention used by coding agents.",
	alternates: { canonical: "/tools/agents-md-generator" },
};

export default function AgentsMdGeneratorPage() {
	return <AgentsMdGenerator />;
}
