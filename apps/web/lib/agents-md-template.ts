export interface AgentsMdFormValues {
	stack: string;
	packageManager: string;
	installCommand: string;
	devCommand: string;
	buildCommand: string;
	lintCommand: string;
	testCommand: string;
	overview: string;
	codeStyle: string;
	prInstructions: string;
	additionalNotes: string;
}

export const EMPTY_AGENTS_MD_FORM: AgentsMdFormValues = {
	stack: "",
	packageManager: "",
	installCommand: "",
	devCommand: "",
	buildCommand: "",
	lintCommand: "",
	testCommand: "",
	overview: "",
	codeStyle: "",
	prInstructions: "",
	additionalNotes: "",
};

function toBulletList(text: string): string[] {
	return text
		.split("\n")
		.map((line) => line.trim())
		.filter(Boolean)
		.map((line) => (line.startsWith("-") ? line : `- ${line}`));
}

function toCommandBullet(label: string, command: string): string | null {
	const trimmed = command.trim();
	return trimmed ? `- ${label}: \`${trimmed}\`` : null;
}

export function buildAgentsMd(values: AgentsMdFormValues): string {
	const sections: string[] = ["# AGENTS.md"];

	const overviewLines = [
		...toBulletList(values.overview).map((line) => line.replace(/^- /, "")),
	];
	const context = [
		values.stack.trim() && `Stack: ${values.stack.trim()}`,
		values.packageManager.trim() &&
			`Package manager: ${values.packageManager.trim()}`,
	].filter((line): line is string => Boolean(line));
	if (overviewLines.length || context.length) {
		sections.push(
			["## Project overview", ...overviewLines, ...context].join("\n\n"),
		);
	}

	const setupCommands = [
		toCommandBullet("Install dependencies", values.installCommand),
		toCommandBullet("Start dev server", values.devCommand),
		toCommandBullet("Build", values.buildCommand),
	].filter((line): line is string => Boolean(line));
	if (setupCommands.length) {
		sections.push(["## Setup commands", ...setupCommands].join("\n"));
	}

	const codeStyle = toBulletList(values.codeStyle);
	if (codeStyle.length) {
		sections.push(["## Code style", ...codeStyle].join("\n"));
	}

	const testingCommands = [
		toCommandBullet("Lint", values.lintCommand),
		toCommandBullet("Test", values.testCommand),
	].filter((line): line is string => Boolean(line));
	if (testingCommands.length) {
		sections.push(
			[
				"## Testing instructions",
				...testingCommands,
				"- Run lint and tests before committing changes.",
			].join("\n"),
		);
	}

	const prInstructions = toBulletList(values.prInstructions);
	if (prInstructions.length) {
		sections.push(["## PR instructions", ...prInstructions].join("\n"));
	}

	const additionalNotes = toBulletList(values.additionalNotes);
	if (additionalNotes.length) {
		sections.push(["## Additional notes", ...additionalNotes].join("\n"));
	}

	return `${sections.join("\n\n")}\n`;
}
