import { describe, expect, it } from "vitest";
import { buildAgentsMd, EMPTY_AGENTS_MD_FORM } from "@/lib/agents-md-template";

describe("buildAgentsMd", () => {
	it("renders only the heading when the form is empty", () => {
		expect(buildAgentsMd(EMPTY_AGENTS_MD_FORM)).toBe("# AGENTS.md\n");
	});

	it("renders a full file with all sections populated", () => {
		const markdown = buildAgentsMd({
			stack: "TypeScript, Next.js",
			packageManager: "pnpm",
			installCommand: "pnpm install",
			devCommand: "pnpm dev",
			buildCommand: "pnpm build",
			lintCommand: "pnpm lint",
			testCommand: "pnpm test",
			overview: "A tool for generating AGENTS.md files.",
			codeStyle: "Use TypeScript strict mode\nSingle quotes, no semicolons",
			prInstructions: "Title format: [tool] <Title>",
			additionalNotes: "Never commit secrets.",
		});

		expect(markdown).toBe(
			[
				"# AGENTS.md",
				"",
				"## Project overview",
				"",
				"A tool for generating AGENTS.md files.",
				"",
				"Stack: TypeScript, Next.js",
				"",
				"Package manager: pnpm",
				"",
				"## Setup commands",
				"- Install dependencies: `pnpm install`",
				"- Start dev server: `pnpm dev`",
				"- Build: `pnpm build`",
				"",
				"## Code style",
				"- Use TypeScript strict mode",
				"- Single quotes, no semicolons",
				"",
				"## Testing instructions",
				"- Lint: `pnpm lint`",
				"- Test: `pnpm test`",
				"- Run lint and tests before committing changes.",
				"",
				"## PR instructions",
				"- Title format: [tool] <Title>",
				"",
				"## Additional notes",
				"- Never commit secrets.",
				"",
			].join("\n"),
		);
	});

	it("omits sections that have no data and keeps provided ones", () => {
		const markdown = buildAgentsMd({
			...EMPTY_AGENTS_MD_FORM,
			lintCommand: "bun run lint",
			testCommand: "bun test",
		});

		expect(markdown).toContain("## Testing instructions");
		expect(markdown).not.toContain("## Project overview");
		expect(markdown).not.toContain("## Setup commands");
		expect(markdown).not.toContain("## Code style");
		expect(markdown).not.toContain("## PR instructions");
		expect(markdown).not.toContain("## Additional notes");
	});

	it("preserves user-supplied bullet markers instead of doubling them", () => {
		const markdown = buildAgentsMd({
			...EMPTY_AGENTS_MD_FORM,
			codeStyle: "- Already a bullet\nNeeds a bullet",
		});

		expect(markdown).toContain("- Already a bullet\n- Needs a bullet");
	});

	it("trims blank lines out of multi-line fields", () => {
		const markdown = buildAgentsMd({
			...EMPTY_AGENTS_MD_FORM,
			additionalNotes: "First note\n\n   \nSecond note",
		});

		expect(markdown).toContain("- First note\n- Second note");
	});
});
