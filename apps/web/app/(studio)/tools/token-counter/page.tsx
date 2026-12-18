import "./studio.css";
import type { Metadata } from "next";
import { TokenCounterEditor } from "@/components/token-counter/token-counter-editor";

export const metadata: Metadata = {
	title: "Token counter — Zuse",
	description:
		"Count tokens for GPT, Codex, Claude, Gemini, and Grok from code or text you paste. Free, private, and entirely in your browser.",
	alternates: { canonical: "/tools/token-counter" },
};

export default function TokenCounterPage() {
	return <TokenCounterEditor />;
}
