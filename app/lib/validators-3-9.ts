import { queryAllByRole } from "@testing-library/dom";
import { computeAccessibleName } from "dom-accessibility-api";
import type { ExerciseId } from "./exercises";
import type { CheckResult } from "./validators";

function sourceLine(source: string, needle: string): number | undefined {
  const index = source.indexOf(needle);
  if (index < 0) return undefined;
  return source.slice(0, index).split("\n").length;
}

function text(value: string | null | undefined): string {
  return (value ?? "").replace(/\s+/g, " ").trim();
}

function hasNativeRole(
  root: HTMLElement,
  role: string,
  element: Element | undefined,
): boolean {
  return Boolean(
    element &&
      queryAllByRole(root, role).some((candidate) => candidate === element),
  );
}

function validateLandmarks(
  document: Document,
  source: string,
): CheckResult[] {
  const root = document.body;
  const headers = Array.from(root.querySelectorAll("header"));
  const navs = Array.from(root.querySelectorAll("nav"));
  const mains = Array.from(root.querySelectorAll("main"));
  const footers = Array.from(root.querySelectorAll("footer"));

  const bannerIsValid =
    headers.length === 1 && hasNativeRole(root, "banner", headers[0]);
  const navigationLandmarks = queryAllByRole(root, "navigation");
  const navRolesAreValid =
    navs.length === 2 &&
    navigationLandmarks.length === 2 &&
    navs.every((nav) => navigationLandmarks.includes(nav as HTMLElement));
  const navLabels = navs.map((nav) => text(nav.getAttribute("aria-label")));
  const navNames = navs.map((nav) => text(computeAccessibleName(nav)));
  const navNamesAreUnique =
    navs.length === 2 &&
    navLabels.every(Boolean) &&
    navNames.every(Boolean) &&
    new Set(navNames.map((name) => name.toLocaleLowerCase())).size === 2;
  const mainIsValid =
    mains.length === 1 && hasNativeRole(root, "main", mains[0]);
  const contentinfoIsValid =
    footers.length === 1 && hasNativeRole(root, "contentinfo", footers[0]);

  return [
    {
      id: "banner-landmark",
      title: "Banner landmark",
      passed: bannerIsValid,
      message: bannerIsValid
        ? "The header is exposed as the banner landmark."
        : "Add one header element in page context so it is exposed as the banner landmark.",
      line: sourceLine(source, "<header"),
    },
    {
      id: "navigation-landmarks",
      title: "Two navigation landmarks",
      passed: navRolesAreValid,
      message: navRolesAreValid
        ? "Both nav elements are exposed as navigation landmarks."
        : "Use exactly two nav elements; both must expose the navigation role.",
      line: sourceLine(source, "<nav"),
    },
    {
      id: "navigation-names",
      title: "Distinct navigation names",
      passed: navNamesAreUnique,
      message: navNamesAreUnique
        ? `The navigation landmarks have distinct names: “${navNames.join("” and “")}”.`
        : "Give each nav a non-empty aria-label, and make the two accessible names different.",
      line: sourceLine(source, "aria-label"),
    },
    {
      id: "main-landmark",
      title: "Main landmark",
      passed: mainIsValid,
      message: mainIsValid
        ? "The main element is exposed as the main landmark."
        : "Add one main element with its native main role.",
      line: sourceLine(source, "<main"),
    },
    {
      id: "contentinfo-landmark",
      title: "Contentinfo landmark",
      passed: contentinfoIsValid,
      message: contentinfoIsValid
        ? "The footer is exposed as the contentinfo landmark."
        : "Add one footer element in page context so it is exposed as contentinfo.",
      line: sourceLine(source, "<footer"),
    },
  ];
}

const actionLabels = ["Save changes", "Open filters", "Copy code"];
const destinationLabels = ["Read documentation", "View profile", "Pricing"];

function validateButtonsAndLinks(
  document: Document,
  source: string,
): CheckResult[] {
  const root = document.body;
  const roleButtons = queryAllByRole(root, "button");
  const roleLinks = queryAllByRole(root, "link");
  const candidates = new Set(
    root.querySelectorAll("button, a, [role='button'], [role='link']"),
  );

  const validActions = actionLabels.filter((label) =>
    roleButtons.some(
      (element) =>
        element.tagName === "BUTTON" &&
        computeAccessibleName(element) === label &&
        !element.hasAttribute("href") &&
        !element.matches(":disabled") &&
        element.getAttribute("aria-disabled") !== "true" &&
        !element.closest("[inert]"),
    ),
  );
  const validDestinations = destinationLabels.filter((label) =>
    roleLinks.some(
      (element) =>
        element.tagName === "A" &&
        computeAccessibleName(element) === label &&
        Boolean(text(element.getAttribute("href"))) &&
        element.getAttribute("aria-disabled") !== "true" &&
        !element.closest("[inert]"),
    ),
  );

  return [
    {
      id: "six-controls",
      title: "Six controls",
      passed: candidates.size === 6,
      message:
        candidates.size === 6
          ? "There are exactly six button or link controls."
          : `Found ${candidates.size} button or link candidates. Keep exactly six.`,
      line: sourceLine(source, actionLabels[0]),
    },
    {
      id: "action-buttons",
      title: "Actions use buttons",
      passed: validActions.length === actionLabels.length,
      message:
        validActions.length === actionLabels.length
          ? "All three in-page actions use native buttons."
          : `Use native button elements for: ${actionLabels
              .filter((label) => !validActions.includes(label))
              .join(", ")}.`,
      line: sourceLine(
        source,
        actionLabels.find((label) => !validActions.includes(label)) ??
          actionLabels[0],
      ),
    },
    {
      id: "destination-links",
      title: "Destinations use links",
      passed: validDestinations.length === destinationLabels.length,
      message:
        validDestinations.length === destinationLabels.length
          ? "All three destinations use native links with href values."
          : `Use native a elements with non-empty href values for: ${destinationLabels
              .filter((label) => !validDestinations.includes(label))
              .join(", ")}.`,
      line: sourceLine(
        source,
        destinationLabels.find(
          (label) => !validDestinations.includes(label),
        ) ?? destinationLabels[0],
      ),
    },
  ];
}

function validateNavigationList(
  document: Document,
  source: string,
): CheckResult[] {
  const root = document.body;
  const nav = root.querySelector(".docs-nav");
  const list = nav?.querySelector(":scope > ul");
  const listIsExposed =
    list !== undefined &&
    list !== null &&
    queryAllByRole(root, "list").some((candidate) => candidate === list);
  const directItems = list ? Array.from(list.children) : [];
  const directLinks = directItems.map((item) =>
    item.matches("li") ? item.querySelector(":scope > a") : null,
  );
  const expectedLinkNames = ["Overview", "Components", "Patterns"];
  const exposedLinks = queryAllByRole(root, "link");
  const linksAreValid =
    directItems.length === expectedLinkNames.length &&
    directLinks.length === expectedLinkNames.length &&
    directLinks.every(
      (link, index) =>
        link?.tagName === "A" &&
        Boolean(text(link.getAttribute("href"))) &&
        computeAccessibleName(link) === expectedLinkNames[index] &&
        exposedLinks.includes(link as HTMLElement) &&
        link.getAttribute("aria-disabled") !== "true" &&
        !link.closest("[inert]") &&
        directItems[index].children.length === 1,
    );
  const currentLinks = directLinks.filter(
    (link) => link?.getAttribute("aria-current") === "page",
  );
  const currentIsValid =
    currentLinks.length === 1 &&
    text(currentLinks[0]?.textContent) === "Components";
  const view = document.defaultView;
  const bulletsAreRemoved =
    Boolean(list && view) &&
    view?.getComputedStyle(list as Element).listStyleType === "none";
  const structureIsValid =
    nav?.tagName === "NAV" &&
    list?.tagName === "UL" &&
    listIsExposed &&
    directItems.every((item) => item.tagName === "LI");

  return [
    {
      id: "navigation-list",
      title: "Semantic navigation list",
      passed: structureIsValid,
      message: structureIsValid
        ? "The docs navigation contains a native list and list items."
        : "Make .docs-nav a nav containing a direct ul child whose direct children are li elements.",
      line: sourceLine(source, "docs-nav"),
    },
    {
      id: "navigation-links",
      title: "Linked list items",
      passed: linksAreValid,
      message: linksAreValid
        ? "Every list item contains a direct link with an href."
        : "Put one direct a element with a non-empty href inside every list item.",
      line: sourceLine(source, "<ul"),
    },
    {
      id: "current-page",
      title: "Current page",
      passed: currentIsValid,
      message: currentIsValid
        ? "Components is the only link marked aria-current=\"page\"."
        : "Set aria-current=\"page\" on the Components link only.",
      line: sourceLine(source, "Components"),
    },
    {
      id: "safari-list-semantics",
      title: "Native list semantics inside nav",
      passed: bulletsAreRemoved && structureIsValid,
      message:
        bulletsAreRemoved && structureIsValid
          ? "Bullets are removed, and the native list remains inside nav."
          : "Keep list-style-type: none and keep the native ul directly inside nav.",
      line: sourceLine(source, "list-style"),
    },
  ];
}

function elementHasVisibleText(element: Element): boolean {
  const document = element.ownerDocument;
  const walker = document.createTreeWalker(element, 4);
  let node = walker.nextNode();

  while (node) {
    if (text(node.nodeValue)) {
      const range = document.createRange();
      range.selectNodeContents(node);
      const hasBox = Array.from(range.getClientRects()).some(
        (rect) => rect.width > 0 && rect.height > 0,
      );
      range.detach();
      if (hasBox) return true;
    }
    node = walker.nextNode();
  }

  return false;
}

const iconButtonNames = [
  "Delete message",
  "Mark as done",
  "Add message",
];

function validateIconButtons(
  document: Document,
  source: string,
): CheckResult[] {
  const toolbar = document.body.querySelector(".icon-toolbar");
  const buttons = toolbar
    ? queryAllByRole(toolbar as HTMLElement, "button").filter(
        (button) => button.tagName === "BUTTON",
      )
    : [];
  const names = buttons.map((button) => computeAccessibleName(button));
  const namesAreValid =
    buttons.length === iconButtonNames.length &&
    iconButtonNames.every((name) => names.includes(name)) &&
    new Set(names).size === iconButtonNames.length;
  const svgs = buttons.flatMap((button) =>
    Array.from(button.querySelectorAll("svg")),
  );
  const iconsAreHidden =
    svgs.length === buttons.length &&
    svgs.every(
      (svg) =>
        svg.getAttribute("aria-hidden") === "true" &&
        svg.getAttribute("focusable") === "false",
    );
  const controlsAreIconOnly =
    buttons.length === iconButtonNames.length &&
    buttons.every((button) => !elementHasVisibleText(button));

  return [
    {
      id: "icon-button-names",
      title: "Named icon buttons",
      passed: namesAreValid,
      message: namesAreValid
        ? "All three icon buttons have distinct, task-focused names."
        : `Name the three native buttons exactly: ${iconButtonNames.join(", ")}.`,
      line: sourceLine(source, "icon-toolbar"),
    },
    {
      id: "decorative-icons",
      title: "Decorative SVGs are hidden",
      passed: iconsAreHidden,
      message: iconsAreHidden
        ? "Each button SVG is hidden from assistive technology and cannot take focus."
        : "Give each button one SVG with aria-hidden=\"true\" and focusable=\"false\".",
      line: sourceLine(source, "<svg"),
    },
    {
      id: "icon-only-controls",
      title: "Icon-only presentation",
      passed: controlsAreIconOnly,
      message: controlsAreIconOnly
        ? "The buttons contain no visually rendered text."
        : "Keep the accessible names, but remove visually rendered text from the icon buttons.",
      line: sourceLine(source, "<button"),
    },
  ];
}

function validateNamePrecedence(
  document: Document,
  source: string,
): CheckResult[] {
  const candidates = Array.from(
    document.body.querySelectorAll(
      "button[aria-labelledby][aria-label][title]",
    ),
  ).filter((button) => Boolean(text(button.textContent)));
  const button = candidates.length === 1 ? candidates[0] : undefined;
  const referenceIds =
    button
      ?.getAttribute("aria-labelledby")
      ?.split(/\s+/)
      .filter(Boolean) ?? [];
  const references = referenceIds.map((id) => document.getElementById(id));
  const referencesResolve =
    referenceIds.length > 0 && references.every((element) => element !== null);
  const referencedName = referencesResolve
    ? text(references.map((element) => element?.textContent).join(" "))
    : "";
  const ariaLabel = text(button?.getAttribute("aria-label"));
  const title = text(button?.getAttribute("title"));
  const childText = text(button?.textContent);
  const sourcesAreDistinct =
    Boolean(button) &&
    [referencedName, ariaLabel, title, childText].every(Boolean) &&
    new Set([referencedName, ariaLabel, title, childText]).size === 4;
  const targetComesFromReference =
    referencesResolve && referencedName === "Save draft";
  const computedNameIsValid =
    Boolean(button) && computeAccessibleName(button as Element) === "Save draft";

  return [
    {
      id: "name-sources",
      title: "Four distinct name sources",
      passed: candidates.length === 1 && sourcesAreDistinct,
      message:
        candidates.length === 1 && sourcesAreDistinct
          ? "The button keeps four distinct potential name sources."
          : "Keep one native button with distinct child text, title, aria-label, and aria-labelledby text.",
      line: sourceLine(source, "aria-labelledby"),
    },
    {
      id: "labelledby-reference",
      title: "Resolved aria-labelledby",
      passed: targetComesFromReference,
      message: targetComesFromReference
        ? "aria-labelledby resolves to “Save draft”."
        : "Point aria-labelledby to existing text that reads “Save draft”.",
      line: sourceLine(source, "Save draft"),
    },
    {
      id: "name-precedence",
      title: "Accessible name precedence",
      passed: computedNameIsValid,
      message: computedNameIsValid
        ? "The computed accessible name is “Save draft”."
        : "The computed name is not “Save draft”; aria-labelledby must win over the other sources.",
      line: sourceLine(source, "aria-labelledby"),
    },
  ];
}

function validateLabelInName(
  document: Document,
  source: string,
): CheckResult[] {
  const label = document.body.querySelector(".visible-label");
  const button = label?.closest("button");
  const view = document.defaultView;
  const style = label && view ? view.getComputedStyle(label) : undefined;
  const rect = label?.getBoundingClientRect();
  const labelIsVisible =
    text(label?.textContent) === "Download report" &&
    Boolean(rect && rect.width > 0 && rect.height > 0) &&
    style?.display !== "none" &&
    style?.visibility === "visible" &&
    Number(style?.opacity ?? "1") > 0;
  const name = button ? computeAccessibleName(button) : "";
  const labelIsInName =
    button?.tagName === "BUTTON" && name.includes("Download report");

  return [
    {
      id: "visible-label",
      title: "Visible label",
      passed: labelIsVisible,
      message: labelIsVisible
        ? "“Download report” is visibly rendered next to its control."
        : "Keep .visible-label visible, non-empty, and sized on screen as “Download report”.",
      line: sourceLine(source, "visible-label"),
    },
    {
      id: "label-in-name",
      title: "Label included in name",
      passed: labelIsInName,
      message: labelIsInName
        ? `The accessible name “${name}” contains the visible label.`
        : "Make the native button accessible name include the exact text “Download report”.",
      line: sourceLine(source, "Download report"),
    },
  ];
}

function validatePaginationName(
  document: Document,
  source: string,
): CheckResult[] {
  const root = document.body;
  const button = root.querySelector("#page-2");
  const referenceIds =
    button
      ?.getAttribute("aria-labelledby")
      ?.split(/\s+/)
      .filter(Boolean) ?? [];
  const expectedIds = ["page-prefix", "page-2", "page-total"];
  const references = referenceIds.map((id) => document.getElementById(id));
  const referenceOrderIsValid =
    button?.tagName === "BUTTON" &&
    referenceIds.length === expectedIds.length &&
    referenceIds.every((id, index) => id === expectedIds[index]) &&
    references.every((element) => element !== null);
  const fragmentsAreValid =
    text(document.getElementById("page-prefix")?.textContent) === "Page" &&
    text(button?.textContent) === "2" &&
    text(document.getElementById("page-total")?.textContent) === "of 10";
  const name = button ? computeAccessibleName(button) : "";
  const computedNameIsValid = name === "Page 2 of 10";

  const textWalker = document.createTreeWalker(root, 4);
  let textNode = textWalker.nextNode();
  let duplicatedText = false;
  while (textNode) {
    if (text(textNode.nodeValue).includes("Page 2 of 10")) {
      duplicatedText = true;
      break;
    }
    textNode = textWalker.nextNode();
  }
  const duplicatedAttribute = Array.from(
    root.querySelectorAll("[aria-label], [title]"),
  ).some(
    (element) =>
      text(element.getAttribute("aria-label")).includes("Page 2 of 10") ||
      text(element.getAttribute("title")).includes("Page 2 of 10"),
  );
  const noDuplicatedName =
    Boolean(button) &&
    !button?.hasAttribute("aria-label") &&
    !button?.hasAttribute("title") &&
    !duplicatedText &&
    !duplicatedAttribute;

  return [
    {
      id: "pagination-references",
      title: "Ordered name references",
      passed: referenceOrderIsValid && fragmentsAreValid,
      message:
        referenceOrderIsValid && fragmentsAreValid
          ? "aria-labelledby references Page, the current button, and of 10 in order."
          : "Set #page-2 aria-labelledby to “page-prefix page-2 page-total” and keep the three text fragments intact.",
      line: sourceLine(source, "id=\"page-2\""),
    },
    {
      id: "pagination-name",
      title: "Concatenated accessible name",
      passed: computedNameIsValid,
      message: computedNameIsValid
        ? "The computed accessible name is “Page 2 of 10”."
        : "The computed accessible name must be exactly “Page 2 of 10”.",
      line: sourceLine(source, "aria-labelledby"),
    },
    {
      id: "pagination-no-duplication",
      title: "No duplicated name",
      passed: noDuplicatedName,
      message: noDuplicatedName
        ? "The name is assembled from existing text without duplication."
        : "Remove aria-label, title, or duplicated “Page 2 of 10” text; use only aria-labelledby.",
      line: sourceLine(source, "Page 2 of 10"),
    },
  ];
}

export async function validateExercise3to9(
  exerciseId: ExerciseId,
  document: Document,
  source: string,
): Promise<CheckResult[] | null> {
  if (exerciseId === 3) return validateLandmarks(document, source);
  if (exerciseId === 4) return validateButtonsAndLinks(document, source);
  if (exerciseId === 5) return validateNavigationList(document, source);
  if (exerciseId === 6) return validateIconButtons(document, source);
  if (exerciseId === 7) return validateNamePrecedence(document, source);
  if (exerciseId === 8) return validateLabelInName(document, source);
  if (exerciseId === 9) return validatePaginationName(document, source);
  return null;
}
