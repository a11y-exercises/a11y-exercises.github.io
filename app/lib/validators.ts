import {
  isInaccessible,
  queryAllByRole,
} from "@testing-library/dom";
import type { ExerciseId } from "./exercises";

export interface CheckResult {
  id: string;
  title: string;
  passed: boolean;
  message: string;
  line?: number;
}

function sourceLine(source: string, needle: string): number | undefined {
  const index = source.indexOf(needle);
  if (index < 0) return undefined;
  return source.slice(0, index).split("\n").length;
}

function text(value: string | null | undefined): string {
  return (value ?? "").replace(/\s+/g, " ").trim();
}

function validateDivSoup(document: Document, source: string): CheckResult[] {
  const root = document.body;
  const heading = queryAllByRole(root, "heading", {
    name: "Shopping list",
  }).find((candidate) => candidate.matches("h1, h2, h3, h4, h5, h6"));
  const nativeHeading = Boolean(heading);

  const expectedItems = ["Bread", "Milk", "Apples"];
  const list = queryAllByRole(root, "list").find((candidate) => {
    if (!candidate.matches("ul, ol")) return false;
    const items = Array.from(candidate.children)
      .filter((child) => child.matches("li"))
      .map((child) => text(child.textContent));
    return expectedItems.every((item) => items.includes(item));
  });

  const button = queryAllByRole(root, "button", {
    name: "Add item",
  }).find((candidate) => candidate.tagName === "BUTTON");
  const nativeButton =
    button?.tagName === "BUTTON" &&
    !(button as HTMLButtonElement).disabled &&
    !isInaccessible(button);

  return [
    {
      id: "heading",
      title: "Native heading",
      passed: nativeHeading,
      message: nativeHeading
        ? "“Shopping list” is exposed as a heading."
        : "“Shopping list” is not inside an h1–h6 element yet.",
      line: sourceLine(source, "Shopping list"),
    },
    {
      id: "list",
      title: "Real list",
      passed: Boolean(list),
      message: list
        ? "All three items are inside the same ul or ol."
        : "Put Bread, Milk, and Apples in li elements inside one ul or ol.",
      line: sourceLine(source, "Bread"),
    },
    {
      id: "button",
      title: "Native button",
      passed: nativeButton,
      message: nativeButton
        ? "“Add item” is exposed as a native button."
        : "Replace the clickable div with an enabled button containing the same text.",
      line: sourceLine(source, "Add item"),
    },
  ];
}

const requiredHeadingTexts = [
  "City garden guide",
  "Before you visit",
  "What to bring",
  "Routes",
  "Short route",
];

function headingLevel(element: Element): number {
  return Number(element.tagName.slice(1));
}

function validateHeadingOutline(
  document: Document,
  source: string,
): CheckResult[] {
  const headings = Array.from(
    document.body.querySelectorAll<HTMLElement>("h1, h2, h3, h4, h5, h6"),
  ).filter((heading) => !isInaccessible(heading));

  const h1s = headings.filter((heading) => heading.tagName === "H1");
  const missing = requiredHeadingTexts.filter(
    (required) =>
      !headings.some((heading) => text(heading.textContent) === required),
  );

  let gap:
    | { previous: HTMLElement; current: HTMLElement; previousLevel: number; level: number }
    | undefined;

  for (let index = 1; index < headings.length; index += 1) {
    const previous = headings[index - 1];
    const current = headings[index];
    const previousLevel = headingLevel(previous);
    const level = headingLevel(current);
    if (level > previousLevel + 1) {
      gap = { previous, current, previousLevel, level };
      break;
    }
  }

  const firstIsH1 = headings[0]?.tagName === "H1";
  const outlineIsContinuous = firstIsH1 && !gap;

  return [
    {
      id: "one-h1",
      title: "One main heading",
      passed: h1s.length === 1,
      message:
        h1s.length === 1
          ? "There is exactly one h1 on the page."
          : `Found ${h1s.length} h1 elements. Leave exactly one.`,
      line: sourceLine(source, h1s[1]?.textContent?.trim() ?? "<h1"),
    },
    {
      id: "content-preserved",
      title: "Headings preserved",
      passed: missing.length === 0,
      message:
        missing.length === 0
          ? "All original labels are still headings."
          : `No longer headings or removed: ${missing.join(", ")}.`,
      line: sourceLine(source, missing[0] ?? ""),
    },
    {
      id: "continuous-outline",
      title: "No skipped levels",
      passed: outlineIsContinuous,
      message: !firstIsH1
        ? "The first heading in the document must be h1."
        : gap
          ? `h${gap.level} “${text(gap.current.textContent)}” comes immediately after h${gap.previousLevel} “${text(gap.previous.textContent)}”.`
          : "There are no skipped heading levels in reading order.",
      line: sourceLine(source, text(gap?.current.textContent)),
    },
  ];
}

export async function runExerciseChecks(
  exerciseId: ExerciseId,
  document: Document,
  source: string,
): Promise<CheckResult[]> {
  if (exerciseId === 1) return validateDivSoup(document, source);
  if (exerciseId === 2) return validateHeadingOutline(document, source);

  if (exerciseId >= 3 && exerciseId <= 9) {
    const { validateExercise3to9 } = await import("./validators-3-9");
    return (await validateExercise3to9(exerciseId, document, source)) ?? [];
  }

  if (exerciseId >= 10 && exerciseId <= 14) {
    const { validateExercise10to14 } = await import("./validators-10-14");
    return (
      (await validateExercise10to14(exerciseId, document, source)) ?? []
    );
  }

  const { validateExercise15to20 } = await import("./validators-15-20");
  return (await validateExercise15to20(exerciseId, document, source)) ?? [];
}
