"use client";

import {
	ArrowLeft,
	Check,
	ChevronDown,
	Copy,
	Download,
	RotateCcw,
	ShieldCheck,
	SlidersHorizontal,
	X,
} from "lucide-react";
import Link from "next/link";
import {
	type ButtonHTMLAttributes,
	type InputHTMLAttributes,
	type TextareaHTMLAttributes,
	useEffect,
	useId,
	useState,
} from "react";
import { LogoMark } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import {
	type AgentsMdFormValues,
	buildAgentsMd,
	EMPTY_AGENTS_MD_FORM,
} from "@/lib/agents-md-template";

function Button({
	className = "",
	variant = "quiet",
	...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
	variant?: "quiet" | "primary";
}) {
	return (
		<button
			type="button"
			className={`studio-button studio-button--${variant} ${className}`}
			{...props}
		/>
	);
}

function TextField({
	label,
	optional,
	hint,
	...props
}: InputHTMLAttributes<HTMLInputElement> & {
	label: string;
	optional?: boolean;
	hint?: string;
}) {
	const id = useId();
	return (
		<div className="studio-field">
			<label htmlFor={id}>
				{label}
				{optional && <span className="studio-field-optional">Optional</span>}
			</label>
			<input id={id} type="text" spellCheck={false} {...props} />
			{hint && <p className="studio-field-hint">{hint}</p>}
		</div>
	);
}

function TextAreaField({
	label,
	optional,
	hint,
	...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & {
	label: string;
	optional?: boolean;
	hint?: string;
}) {
	const id = useId();
	return (
		<div className="studio-field">
			<label htmlFor={id}>
				{label}
				{optional && <span className="studio-field-optional">Optional</span>}
			</label>
			<textarea id={id} rows={3} spellCheck={false} {...props} />
			{hint && <p className="studio-field-hint">{hint}</p>}
		</div>
	);
}

export function AgentsMdGenerator() {
	const [controlsOpen, setControlsOpen] = useState(false);
	const [values, setValues] =
		useState<AgentsMdFormValues>(EMPTY_AGENTS_MD_FORM);
	const [copied, setCopied] = useState(false);

	useEffect(() => {
		if (!controlsOpen) return;
		const closeOnEscape = (event: KeyboardEvent) => {
			if (event.key === "Escape") setControlsOpen(false);
		};
		window.addEventListener("keydown", closeOnEscape);
		return () => window.removeEventListener("keydown", closeOnEscape);
	}, [controlsOpen]);

	useEffect(() => {
		if (!copied) return;
		const timer = window.setTimeout(() => setCopied(false), 1800);
		return () => window.clearTimeout(timer);
	}, [copied]);

	function update<K extends keyof AgentsMdFormValues>(
		key: K,
		value: AgentsMdFormValues[K],
	) {
		setValues((current) => ({ ...current, [key]: value }));
	}

	const markdown = buildAgentsMd(values);
	const isEmpty = markdown === buildAgentsMd(EMPTY_AGENTS_MD_FORM);

	async function copy() {
		await navigator.clipboard.writeText(markdown);
		setCopied(true);
	}

	function download() {
		const blob = new Blob([markdown], { type: "text/markdown" });
		const url = URL.createObjectURL(blob);
		const link = document.createElement("a");
		link.href = url;
		link.download = "AGENTS.md";
		link.click();
		window.setTimeout(() => URL.revokeObjectURL(url), 1000);
	}

	function reset() {
		setValues({ ...EMPTY_AGENTS_MD_FORM });
	}

	return (
		<main className="agents-md-studio" data-controls-open={controlsOpen}>
			<aside
				id="agents-md-controls"
				aria-label="AGENTS.md form"
				className="studio-sidebar"
			>
				<div className="studio-brand">
					<Link href="/" aria-label="Zuse home">
						<LogoMark className="size-6" />
						<span>Zuse</span>
					</Link>
					<span className="studio-brand-divider" />
					<h1>AGENTS.md generator</h1>
					<Button
						className="studio-icon-button studio-close-controls"
						aria-label="Close form"
						onClick={() => setControlsOpen(false)}
					>
						<X size={15} />
					</Button>
				</div>
				<div className="studio-controls-scroll">
					<details className="studio-section" open>
						<summary>
							<ChevronDown size={12} />
							<span>Stack</span>
						</summary>
						<div className="studio-section-body studio-fields">
							<TextField
								label="Language / stack"
								placeholder="TypeScript, Next.js, Tailwind CSS"
								value={values.stack}
								onChange={(event) => update("stack", event.target.value)}
							/>
							<TextField
								label="Package manager"
								placeholder="pnpm, bun, npm, pip, cargo…"
								value={values.packageManager}
								onChange={(event) =>
									update("packageManager", event.target.value)
								}
							/>
						</div>
					</details>
					<details className="studio-section" open>
						<summary>
							<ChevronDown size={12} />
							<span>Commands</span>
						</summary>
						<div className="studio-section-body studio-fields">
							<TextField
								label="Install command"
								placeholder="pnpm install"
								value={values.installCommand}
								onChange={(event) =>
									update("installCommand", event.target.value)
								}
							/>
							<TextField
								label="Dev command"
								optional
								placeholder="pnpm dev"
								value={values.devCommand}
								onChange={(event) => update("devCommand", event.target.value)}
							/>
							<TextField
								label="Build command"
								placeholder="pnpm build"
								value={values.buildCommand}
								onChange={(event) => update("buildCommand", event.target.value)}
							/>
							<TextField
								label="Lint command"
								placeholder="pnpm lint"
								value={values.lintCommand}
								onChange={(event) => update("lintCommand", event.target.value)}
							/>
							<TextField
								label="Test command"
								placeholder="pnpm test"
								value={values.testCommand}
								onChange={(event) => update("testCommand", event.target.value)}
							/>
						</div>
					</details>
					<details className="studio-section" open>
						<summary>
							<ChevronDown size={12} />
							<span>Conventions</span>
						</summary>
						<div className="studio-section-body studio-fields">
							<TextAreaField
								label="Project overview"
								optional
								placeholder="A short description of what this project does."
								value={values.overview}
								onChange={(event) => update("overview", event.target.value)}
							/>
							<TextAreaField
								label="Team conventions / code style"
								hint="One per line."
								placeholder={
									"Use TypeScript strict mode\nSingle quotes, no semicolons"
								}
								value={values.codeStyle}
								onChange={(event) => update("codeStyle", event.target.value)}
							/>
							<TextAreaField
								label="PR / commit instructions"
								optional
								hint="One per line."
								placeholder="Title format: [area] <summary>"
								value={values.prInstructions}
								onChange={(event) =>
									update("prInstructions", event.target.value)
								}
							/>
							<TextAreaField
								label="Additional notes"
								optional
								hint="One per line. Security considerations, large files, deploy steps…"
								placeholder="Never commit secrets or .env files"
								value={values.additionalNotes}
								onChange={(event) =>
									update("additionalNotes", event.target.value)
								}
							/>
						</div>
					</details>
				</div>
				<div className="studio-export">
					<Button onClick={reset}>
						<RotateCcw size={12} />
						Reset form
					</Button>
					<p>
						If you also use Claude Code, CLAUDE.md can be a symlink to AGENTS.md
						— this repository does exactly that.
					</p>
				</div>
			</aside>
			{controlsOpen && (
				<button
					type="button"
					className="studio-scrim"
					aria-label="Close form"
					onClick={() => setControlsOpen(false)}
				/>
			)}
			<div className="studio-workspace">
				<header className="studio-toolbar">
					<Button
						className="studio-icon-button studio-open-controls"
						aria-label="AGENTS.md form"
						aria-expanded={controlsOpen}
						aria-controls="agents-md-controls"
						onClick={() => setControlsOpen(!controlsOpen)}
					>
						<SlidersHorizontal size={16} />
					</Button>
					<span className="studio-preview-title">AGENTS.md</span>
					<div className="studio-toolbar-actions">
						<Button onClick={() => void copy()} disabled={isEmpty}>
							{copied ? <Check size={13} /> : <Copy size={13} />}
							{copied ? "Copied" : "Copy"}
						</Button>
						<Button variant="primary" onClick={download} disabled={isEmpty}>
							<Download size={13} />
							Download
						</Button>
						<ThemeToggle className="studio-button studio-button--quiet studio-icon-button" />
						<Link
							className="studio-back-link"
							href="/"
							aria-label="Back to Zuse"
						>
							<ArrowLeft size={13} />
							<span>Back to Zuse</span>
						</Link>
					</div>
				</header>
				<section
					aria-label="Generated AGENTS.md preview"
					className="studio-preview"
				>
					<div className="studio-preview-scroll">
						<pre className="studio-code">
							<code>{markdown}</code>
						</pre>
					</div>
				</section>
				<footer className="studio-statusbar">
					<span className="studio-filename">AGENTS.md</span>
					<span className="studio-private">
						<ShieldCheck size={12} />
						Generated on your device — nothing you type leaves your browser
					</span>
				</footer>
			</div>
		</main>
	);
}
