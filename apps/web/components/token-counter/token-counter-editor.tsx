"use client";

import {
	ArrowLeft,
	Check,
	Eraser,
	ExternalLink,
	ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { LogoMark } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import {
	approxTokenCount,
	countOpenAiTokens,
	MODEL_FAMILIES,
	OPENAI_ENCODINGS,
	type OpenAiEncodingId,
} from "@/lib/token-counter";

const SAMPLE_TEXT = `function fibonacci(n) {
	if (n < 2) return n;
	return fibonacci(n - 1) + fibonacci(n - 2);
}`;

function countWords(text: string): number {
	const trimmed = text.trim();
	return trimmed ? trimmed.split(/\s+/).length : 0;
}

export function TokenCounterEditor() {
	const [text, setText] = useState("");
	const [encoding, setEncoding] = useState<OpenAiEncodingId>("o200k_base");
	const [gptTokens, setGptTokens] = useState(0);
	const [counting, setCounting] = useState(false);
	const encodingGroupId = useId();

	useEffect(() => {
		let cancelled = false;
		setCounting(true);
		const timer = window.setTimeout(() => {
			void countOpenAiTokens(text, encoding).then((count) => {
				if (cancelled) return;
				setGptTokens(count);
				setCounting(false);
			});
		}, 150);
		return () => {
			cancelled = true;
			window.clearTimeout(timer);
		};
	}, [text, encoding]);

	const approx = approxTokenCount(text);
	const characters = text.length;
	const words = countWords(text);
	const lines = text ? text.split("\n").length : 0;

	return (
		<main className="token-counter-studio">
			<header className="studio-toolbar">
				<div className="studio-brand">
					<Link href="/" aria-label="Zuse home">
						<LogoMark className="size-6" />
						<span>Zuse</span>
					</Link>
					<span className="studio-brand-divider" />
					<h1>Token counter</h1>
				</div>
				<div className="studio-toolbar-actions">
					<ThemeToggle className="studio-button studio-button--quiet studio-icon-button" />
					<Link className="studio-back-link" href="/" aria-label="Back to Zuse">
						<ArrowLeft size={13} />
						<span>Back to Zuse</span>
					</Link>
				</div>
			</header>
			<div className="token-counter-body">
				<section aria-label="Text input" className="token-counter-input">
					<div className="token-counter-input-toolbar">
						<button
							type="button"
							className="studio-button studio-button--quiet"
							onClick={() => setText(SAMPLE_TEXT)}
						>
							Load sample
						</button>
						<button
							type="button"
							className="studio-button studio-button--quiet"
							onClick={() => setText("")}
							disabled={!text}
						>
							<Eraser size={13} />
							Clear
						</button>
					</div>
					<textarea
						className="token-counter-textarea"
						placeholder="Paste code or text…"
						spellCheck={false}
						value={text}
						onChange={(event) => setText(event.target.value)}
					/>
					<div className="token-counter-input-stats">
						<span>{characters.toLocaleString()} characters</span>
						<span>{words.toLocaleString()} words</span>
						<span>{lines.toLocaleString()} lines</span>
					</div>
				</section>
				<section aria-label="Token counts" className="token-counter-results">
					{MODEL_FAMILIES.map((family) => (
						<div key={family.id} className="token-counter-row">
							<div className="token-counter-row-header">
								<div>
									<span className="token-counter-row-name">{family.name}</span>
									<span className="token-counter-row-vendor">
										{family.vendor}
									</span>
								</div>
								<span className="token-counter-badge" data-exact={family.exact}>
									{family.exact ? <Check size={10} /> : null}
									{family.exact ? "Exact" : "Estimated"}
								</span>
							</div>
							{family.id === "gpt" && (
								<fieldset
									className="token-counter-encoding"
									aria-label="OpenAI encoding"
								>
									{(
										Object.entries(OPENAI_ENCODINGS) as [
											OpenAiEncodingId,
											(typeof OPENAI_ENCODINGS)[OpenAiEncodingId],
										][]
									).map(([id, info]) => (
										<label key={id}>
											<input
												type="radio"
												name={encodingGroupId}
												checked={encoding === id}
												onChange={() => setEncoding(id)}
											/>
											<span>{info.label}</span>
											<span className="token-counter-encoding-models">
												{info.models}
											</span>
										</label>
									))}
								</fieldset>
							)}
							<div className="token-counter-row-count">
								{(family.id === "gpt" ? gptTokens : approx).toLocaleString()}
								<span>tokens</span>
							</div>
							<a
								className="token-counter-row-source"
								href={family.sourceHref}
								target="_blank"
								rel="noopener noreferrer"
							>
								{family.exact
									? `Computed with ${family.sourceLabel}`
									: `No public offline tokenizer — see ${family.sourceLabel}`}
								<ExternalLink size={11} />
							</a>
						</div>
					))}
				</section>
			</div>
			<footer className="studio-statusbar">
				<span
					role="status"
					className="studio-render-status"
					data-busy={counting}
				>
					<i />
					{counting ? "Counting…" : "Ready"}
				</span>
				<span className="studio-private">
					<ShieldCheck size={12} />
					Processed in your browser — nothing is sent to a server
				</span>
			</footer>
		</main>
	);
}
