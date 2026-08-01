import { isInaccessible, queryAllByRole } from "@testing-library/dom";
import userEvent from "@testing-library/user-event";
import { restoreFocus as restoreUserEventFocus } from "@testing-library/user-event/dist/esm/document/patchFocus.js";
import { computeAccessibleName } from "dom-accessibility-api";
import type { ExerciseId } from "./exercises";
import type { CheckResult } from "./validators";

const FORBIDDEN_MENU_ROLES = new Set([
  "menu",
  "menubar",
  "menuitem",
  "menuitemcheckbox",
  "menuitemradio",
]);

interface PanelSnapshot {
  ariaHidden: string | null;
  className: string | null;
  hidden: string | null;
  style: string | null;
}

function sourceLine(source: string, needle: string): number | undefined {
  if (!needle) return undefined;
  const index = source.indexOf(needle);
  if (index < 0) return undefined;
  return source.slice(0, index).split("\n").length;
}

function text(value: string | null | undefined): string {
  return (value ?? "").replace(/\s+/g, " ").trim();
}

function computedStyle(element: Element | null): CSSStyleDeclaration | null {
  return element?.ownerDocument.defaultView?.getComputedStyle(element) ?? null;
}

function box(element: Element | null): DOMRect | null {
  return element?.getBoundingClientRect() ?? null;
}

function hasPositiveBox(rect: DOMRect | null): boolean {
  return Boolean(rect && rect.width > 0 && rect.height > 0);
}

function hasZeroBox(rect: DOMRect | null): boolean {
  return Boolean(rect && rect.width <= 0.01 && rect.height <= 0.01);
}

function safelyIsInaccessible(element: Element | null): boolean {
  if (!element) return true;
  try {
    return isInaccessible(element);
  } catch {
    return true;
  }
}

function unpatchUserEventFocus(document: Document): void {
  const HTMLElement = document.defaultView?.HTMLElement;
  if (HTMLElement) restoreUserEventFocus(HTMLElement);
}

function isNativeButton(element: Element | null): boolean {
  if (!element || element.localName !== "button") return false;
  return (
    !(element as Element & { disabled?: boolean }).disabled &&
    !element.matches(":disabled") &&
    element.getAttribute("aria-disabled") !== "true" &&
    !element.closest("[inert]") &&
    !safelyIsInaccessible(element)
  );
}

function restoreAttribute(
  element: Element,
  name: string,
  value: string | null,
): void {
  if (value === null) {
    element.removeAttribute(name);
  } else {
    element.setAttribute(name, value);
  }
}

function snapshotPanel(panel: Element): PanelSnapshot {
  return {
    ariaHidden: panel.getAttribute("aria-hidden"),
    className: panel.getAttribute("class"),
    hidden: panel.getAttribute("hidden"),
    style: panel.getAttribute("style"),
  };
}

function restorePanel(panel: Element, snapshot: PanelSnapshot): void {
  restoreAttribute(panel, "aria-hidden", snapshot.ariaHidden);
  restoreAttribute(panel, "class", snapshot.className);
  restoreAttribute(panel, "hidden", snapshot.hidden);
  restoreAttribute(panel, "style", snapshot.style);
}

function expandedState(element: Element | null): boolean | null {
  const value = element?.getAttribute("aria-expanded");
  if (value === "true") return true;
  if (value === "false") return false;
  return null;
}

function stateMatchesPanel(trigger: Element, panel: Element): boolean {
  const expanded = expandedState(trigger);
  return expanded !== null && expanded !== safelyIsInaccessible(panel);
}

function associatedLabels(input: Element): Element[] {
  const nativeLabels = (
    input as Element & { labels?: NodeListOf<HTMLLabelElement> | null }
  ).labels;

  if (nativeLabels) return Array.from(nativeLabels);

  return Array.from(input.ownerDocument.querySelectorAll("label")).filter(
    (label) =>
      label.contains(input) ||
      (Boolean(input.id) && label.getAttribute("for") === input.id),
  );
}

function overlapRatio(cover: DOMRect | null, target: DOMRect | null): number {
  if (!cover || !target || target.width <= 0 || target.height <= 0) return 0;

  const width = Math.max(
    0,
    Math.min(cover.right, target.right) - Math.max(cover.left, target.left),
  );
  const height = Math.max(
    0,
    Math.min(cover.bottom, target.bottom) - Math.max(cover.top, target.top),
  );

  return (width * height) / (target.width * target.height);
}

function validateHidingTechniques(
  document: Document,
  source: string,
): CheckResult[] {
  const visuallyHidden = document.getElementById("visually-hidden-note");
  const displayNone = document.getElementById("display-none-note");
  const ariaHidden = document.getElementById("aria-hidden-note");
  const hidden = document.getElementById("hidden-note");

  const visuallyHiddenStyle = computedStyle(visuallyHidden);
  const visuallyHiddenBox = box(visuallyHidden);
  const clipping =
    visuallyHiddenStyle !== null &&
    ((visuallyHiddenStyle.clipPath !== "none" &&
      visuallyHiddenStyle.clipPath !== "") ||
      (visuallyHiddenStyle.clip !== "auto" &&
        visuallyHiddenStyle.clip !== ""));
  const clippedOverflow =
    visuallyHiddenStyle !== null &&
    [visuallyHiddenStyle.overflow, visuallyHiddenStyle.overflowX].some(
      (value) => value === "hidden" || value === "clip",
    );
  const visuallyHiddenPasses =
    visuallyHidden !== null &&
    !safelyIsInaccessible(visuallyHidden) &&
    visuallyHiddenStyle !== null &&
    visuallyHiddenStyle.display !== "none" &&
    visuallyHiddenStyle.visibility !== "hidden" &&
    ["absolute", "fixed"].includes(visuallyHiddenStyle.position) &&
    clipping &&
    clippedOverflow &&
    hasPositiveBox(visuallyHiddenBox) &&
    visuallyHiddenBox !== null &&
    visuallyHiddenBox.width <= 2 &&
    visuallyHiddenBox.height <= 2;

  const displayNoneStyle = computedStyle(displayNone);
  const displayNonePasses =
    displayNone !== null &&
    displayNoneStyle?.display === "none" &&
    safelyIsInaccessible(displayNone) &&
    hasZeroBox(box(displayNone)) &&
    !displayNone.hasAttribute("hidden") &&
    displayNone.getAttribute("aria-hidden") !== "true";

  const ariaHiddenStyle = computedStyle(ariaHidden);
  const ariaHiddenPasses =
    ariaHidden !== null &&
    ariaHidden.getAttribute("aria-hidden") === "true" &&
    safelyIsInaccessible(ariaHidden) &&
    !ariaHidden.hasAttribute("hidden") &&
    ariaHiddenStyle !== null &&
    ariaHiddenStyle.display !== "none" &&
    ariaHiddenStyle.visibility !== "hidden" &&
    hasPositiveBox(box(ariaHidden));

  const hiddenPasses =
    hidden !== null &&
    hidden.hasAttribute("hidden") &&
    hidden.getAttribute("aria-hidden") !== "true" &&
    safelyIsInaccessible(hidden) &&
    hasZeroBox(box(hidden));

  return [
    {
      id: "visually-hidden",
      title: "Visually hidden, still exposed",
      passed: visuallyHiddenPasses,
      message: visuallyHiddenPasses
        ? "The note stays exposed in a clipped 1px box."
        : "Keep #visually-hidden-note exposed, position it absolutely in a 1px box, and clip its overflow.",
      line: sourceLine(source, "visually-hidden-note"),
    },
    {
      id: "display-none",
      title: "Hidden with display: none",
      passed: displayNonePasses,
      message: displayNonePasses
        ? "The display-none note has no box and is excluded from accessibility APIs."
        : "Hide only #display-none-note with display: none; do not add hidden or aria-hidden.",
      line: sourceLine(source, "display-none-note"),
    },
    {
      id: "aria-hidden",
      title: "Hidden only from assistive technology",
      passed: ariaHiddenPasses,
      message: ariaHiddenPasses
        ? "The aria-hidden note remains visibly boxed but is excluded from the accessibility tree."
        : "Set aria-hidden=\"true\" on #aria-hidden-note while keeping it visible and rendered.",
      line: sourceLine(source, "aria-hidden-note"),
    },
    {
      id: "hidden-attribute",
      title: "Hidden with the HTML attribute",
      passed: hiddenPasses,
      message: hiddenPasses
        ? "The hidden attribute removes the note from layout and accessibility APIs."
        : "Use the hidden attribute alone on #hidden-note so it has no rendered box.",
      line: sourceLine(source, "hidden-note"),
    },
  ];
}

async function testCheckboxInteraction(
  document: Document,
  input: Element,
): Promise<{ click: boolean; error: string; space: boolean }> {
  const checkbox = input as Element & {
    blur(): void;
    checked: boolean;
    focus(): void;
  };
  const initialChecked = checkbox.checked;
  const user = userEvent.setup({ document });
  let click = false;
  let space = false;
  let error = "";

  try {
    await user.click(input);
    click = checkbox.checked !== initialChecked;
  } catch (caught) {
    error = caught instanceof Error ? caught.message : "Pointer click failed.";
  }

  checkbox.checked = initialChecked;

  try {
    checkbox.focus();
    await user.keyboard("[Space]");
    space =
      document.activeElement === input &&
      checkbox.checked !== initialChecked;
  } catch (caught) {
    if (!error) {
      error =
        caught instanceof Error ? caught.message : "Space activation failed.";
    }
  } finally {
    checkbox.checked = initialChecked;
    checkbox.blur();
    unpatchUserEventFocus(document);
  }

  return { click, error, space };
}

async function validateCustomCheckbox(
  document: Document,
  source: string,
): Promise<CheckResult[]> {
  const input = document.getElementById("custom-checkbox");
  const visual = document.querySelector(".custom-check-visual");
  const labels = input ? associatedLabels(input) : [];
  const visibleLabel = labels.find(
    (label) =>
      !safelyIsInaccessible(label) &&
      hasPositiveBox(box(label)) &&
      text(label.textContent).length > 0,
  );
  const checkboxRole =
    input !== null &&
    queryAllByRole(document.body, "checkbox").includes(input);
  const accessibleName = input ? text(computeAccessibleName(input)) : "";
  const nativeAndNamed =
    input?.localName === "input" &&
    input.getAttribute("type")?.toLowerCase() === "checkbox" &&
    checkboxRole &&
    !safelyIsInaccessible(input) &&
    accessibleName.length > 0;
  const labelPasses = Boolean(visibleLabel && visual);

  const inputStyle = computedStyle(input);
  const inputBox = box(input);
  const control = visual?.closest(".custom-check-control") ?? null;
  const controlBox = box(control);
  const transparentOverlay =
    input !== null &&
    visual !== null &&
    control !== null &&
    inputStyle !== null &&
    Number.parseFloat(inputStyle.opacity) === 0 &&
    inputStyle.display !== "none" &&
    inputStyle.visibility !== "hidden" &&
    inputStyle.pointerEvents !== "none" &&
    !input.hasAttribute("hidden") &&
    input.getAttribute("aria-hidden") !== "true" &&
    inputBox !== null &&
    controlBox !== null &&
    controlBox.width >= 32 &&
    controlBox.height >= 32 &&
    inputBox.width >= controlBox.width &&
    inputBox.height >= controlBox.height &&
    overlapRatio(inputBox, controlBox) >= 0.99;

  let interaction = { click: false, error: "", space: false };
  if (input?.localName === "input") {
    interaction = await testCheckboxInteraction(document, input);
  }
  const interactionPasses = interaction.click && interaction.space;

  return [
    {
      id: "checkbox-semantics",
      title: "Native named checkbox",
      passed: nativeAndNamed,
      message: nativeAndNamed
        ? `The native checkbox is exposed as “${accessibleName}”.`
        : "Keep #custom-checkbox as an exposed input[type=\"checkbox\"] with a non-empty accessible name.",
      line: sourceLine(source, "custom-checkbox"),
    },
    {
      id: "checkbox-label",
      title: "Visible associated label",
      passed: labelPasses,
      message: labelPasses
        ? "The checkbox has a visible label and a custom visual."
        : "Associate a visible label with #custom-checkbox and keep .custom-check-visual in the control.",
      line: sourceLine(source, "<label"),
    },
    {
      id: "checkbox-touch-area",
      title: "Touch-explorable input",
      passed: transparentOverlay,
      message: transparentOverlay
        ? "The zero-opacity input fully covers the visible 32×32 control."
        : "Use opacity: 0 on a pointer-enabled input that fully covers the 32×32 .custom-check-visual.",
      line: sourceLine(source, "opacity"),
    },
    {
      id: "checkbox-operation",
      title: "Pointer and keyboard operation",
      passed: interactionPasses,
      message: interactionPasses
        ? "Click and Space both change the checkbox state."
        : `Make the checkbox respond to click and Space.${interaction.error ? ` ${interaction.error}` : ""}`,
      line: sourceLine(source, "custom-checkbox"),
    },
  ];
}

async function testDisclosureClick(
  document: Document,
  trigger: Element,
  panel: Element,
): Promise<{ error: string; passed: boolean }> {
  const initialExpanded = trigger.getAttribute("aria-expanded");
  const panelSnapshot = snapshotPanel(panel);
  const beforeInaccessible = safelyIsInaccessible(panel);
  const user = userEvent.setup({ document });
  let passed = false;
  let error = "";

  try {
    await user.click(trigger);
    const afterExpanded = expandedState(trigger);
    passed =
      afterExpanded !== null &&
      String(afterExpanded) !== initialExpanded &&
      safelyIsInaccessible(panel) !== beforeInaccessible &&
      stateMatchesPanel(trigger, panel);
  } catch (caught) {
    error = caught instanceof Error ? caught.message : "Click failed.";
  } finally {
    restoreAttribute(trigger, "aria-expanded", initialExpanded);
    restorePanel(panel, panelSnapshot);
    unpatchUserEventFocus(document);
  }

  return { error, passed };
}

async function validateDisclosure(
  document: Document,
  source: string,
): Promise<CheckResult[]> {
  const trigger = document.getElementById("disclosure-trigger");
  const panel = document.getElementById("disclosure-panel");
  const triggerName = trigger ? computeAccessibleName(trigger) : "";
  const relationPasses =
    isNativeButton(trigger) &&
    triggerName === "Delivery details" &&
    panel !== null &&
    Boolean(panel.id) &&
    trigger?.getAttribute("aria-controls") === panel.id &&
    expandedState(trigger) === false;
  const initialStatePasses =
    trigger !== null &&
    panel !== null &&
    expandedState(trigger) === false &&
    safelyIsInaccessible(panel);

  let interaction = { error: "", passed: false };
  if (trigger && panel) {
    interaction = await testDisclosureClick(document, trigger, panel);
  }

  return [
    {
      id: "disclosure-relationship",
      title: "Disclosure relationship",
      passed: relationPasses,
      message: relationPasses
        ? "The enabled “Delivery details” button starts collapsed and controls the panel."
        : "Use an enabled button named “Delivery details” with aria-expanded=\"false\" and aria-controls=\"disclosure-panel\".",
      line: sourceLine(source, "disclosure-trigger"),
    },
    {
      id: "disclosure-state",
      title: "State matches visibility",
      passed: initialStatePasses,
      message: initialStatePasses
        ? "The initially collapsed panel is excluded from the accessibility tree."
        : "Start with aria-expanded=\"false\" and exclude #disclosure-panel from the accessibility tree.",
      line: sourceLine(source, "aria-expanded"),
    },
    {
      id: "disclosure-click",
      title: "Click toggles the disclosure",
      passed: interaction.passed,
      message: interaction.passed
        ? "Click flips aria-expanded and the panel’s accessibility-tree state."
        : `Update aria-expanded and panel visibility together when the button is clicked.${interaction.error ? ` ${interaction.error}` : ""}`,
      line: sourceLine(source, "disclosure-trigger"),
    },
  ];
}

function isHeading(element: Element | null): boolean {
  if (!element) return false;
  if (/^h[1-6]$/.test(element.localName)) return true;
  if (element.getAttribute("role") !== "heading") return false;
  const level = Number(element.getAttribute("aria-level"));
  return Number.isInteger(level) && level > 0;
}

interface AccordionEntry {
  panel: Element;
  trigger: Element;
}

function accordionEntries(document: Document): AccordionEntry[] {
  return Array.from(
    document.querySelectorAll(".accordion-trigger"),
  ).flatMap((trigger) => {
    const controls = trigger.getAttribute("aria-controls");
    const panel = controls ? document.getElementById(controls) : null;
    return panel ? [{ panel, trigger }] : [];
  });
}

async function testAccordionKeyboard(
  document: Document,
  entries: AccordionEntry[],
): Promise<{ error: string; passed: boolean }> {
  const triggerSnapshots = entries.map(({ trigger }) =>
    trigger.getAttribute("aria-expanded"),
  );
  const panelSnapshots = entries.map(({ panel }) => snapshotPanel(panel));
  const user = userEvent.setup({ document });
  let error = "";
  let passed = entries.length > 0;

  try {
    for (const [index, { panel, trigger }] of entries.entries()) {
      triggerSnapshots.forEach((value, snapshotIndex) => {
        restoreAttribute(
          entries[snapshotIndex].trigger,
          "aria-expanded",
          value,
        );
        restorePanel(entries[snapshotIndex].panel, panelSnapshots[snapshotIndex]);
      });

      const initialExpanded = expandedState(trigger);
      const beforeInaccessible = safelyIsInaccessible(panel);

      if (initialExpanded === null) {
        passed = false;
        break;
      }

      (
        trigger as Element & {
          focus(): void;
        }
      ).focus();
      await user.keyboard("[Enter]");

      const enterPassed =
        expandedState(trigger) === !initialExpanded &&
        safelyIsInaccessible(panel) !== beforeInaccessible &&
        stateMatchesPanel(trigger, panel) &&
        document.activeElement === trigger;

      restoreAttribute(trigger, "aria-expanded", triggerSnapshots[index]);
      restorePanel(panel, panelSnapshots[index]);
      (
        trigger as Element & {
          focus(): void;
        }
      ).focus();
      await user.keyboard("[Space]");

      const spacePassed =
        expandedState(trigger) === !initialExpanded &&
        safelyIsInaccessible(panel) !== beforeInaccessible &&
        stateMatchesPanel(trigger, panel) &&
        document.activeElement === trigger;

      if (!enterPassed || !spacePassed) {
        passed = false;
        break;
      }
    }
  } catch (caught) {
    passed = false;
    error =
      caught instanceof Error ? caught.message : "Keyboard activation failed.";
  } finally {
    triggerSnapshots.forEach((value, index) => {
      restoreAttribute(entries[index].trigger, "aria-expanded", value);
      restorePanel(entries[index].panel, panelSnapshots[index]);
    });
    const focused = document.activeElement as
      | (Element & { blur?: () => void })
      | null;
    focused?.blur?.();
    unpatchUserEventFocus(document);
  }

  return { error, passed };
}

async function validateAccordion(
  document: Document,
  source: string,
): Promise<CheckResult[]> {
  const triggers = Array.from(
    document.querySelectorAll(".accordion-trigger"),
  );
  const headingsPass =
    triggers.length === 3 &&
    triggers.every((trigger) => {
      const heading = trigger.parentElement;
      return (
        isNativeButton(trigger) &&
        !safelyIsInaccessible(trigger) &&
        computeAccessibleName(trigger).trim().length > 0 &&
        isHeading(heading) &&
        heading?.children.length === 1
      );
    });

  const entries = accordionEntries(document);
  const controlIds = triggers.map((trigger) =>
    text(trigger.getAttribute("aria-controls")),
  );
  const relationshipsPass =
    entries.length === triggers.length &&
    controlIds.every(Boolean) &&
    new Set(controlIds).size === controlIds.length &&
    entries.every(({ panel, trigger }) => stateMatchesPanel(trigger, panel));

  const keyboard =
    entries.length === triggers.length
      ? await testAccordionKeyboard(document, entries)
      : { error: "", passed: false };

  return [
    {
      id: "accordion-headings",
      title: "Buttons inside headings",
      passed: headingsPass,
      message: headingsPass
        ? "All three accordion headings contain exactly one native button."
        : "Add exactly three .accordion-trigger buttons, each as the only element inside its heading.",
      line: sourceLine(source, "accordion-trigger"),
    },
    {
      id: "accordion-relationships",
      title: "Unique controlled panels",
      passed: relationshipsPass,
      message: relationshipsPass
        ? "Every trigger controls one unique panel and exposes matching state."
        : "Give each trigger a unique aria-controls target and keep aria-expanded synchronized with that panel.",
      line: sourceLine(source, "aria-controls"),
    },
    {
      id: "accordion-keyboard",
      title: "Enter and Space operation",
      passed: keyboard.passed,
      message: keyboard.passed
        ? "Enter and Space toggle every panel without moving focus."
        : `Keep every trigger in the Tab order and toggle it with Enter and Space.${keyboard.error ? ` ${keyboard.error}` : ""}`,
      line: sourceLine(source, "accordion-trigger"),
    },
  ];
}

function containsForbiddenMenuRole(root: Element): boolean {
  return [root, ...Array.from(root.querySelectorAll("[role]"))].some((element) =>
    text(element.getAttribute("role"))
      .toLowerCase()
      .split(" ")
      .some((role) => FORBIDDEN_MENU_ROLES.has(role)),
  );
}

async function testNavigationEscape(
  document: Document,
  trigger: Element,
  menu: Element,
): Promise<{ error: string; passed: boolean }> {
  const initialExpanded = trigger.getAttribute("aria-expanded");
  const menuSnapshot = snapshotPanel(menu);
  const user = userEvent.setup({ document });
  let error = "";
  let passed = false;

  try {
    if (expandedState(trigger) !== true) {
      await user.click(trigger);
    }

    const opened =
      expandedState(trigger) === true && !safelyIsInaccessible(menu);
    const firstLink = queryAllByRole(menu as HTMLElement, "link")[0] as
      | (Element & { focus(): void })
      | undefined;
    firstLink?.focus();
    await user.keyboard("[Escape]");

    passed =
      opened &&
      expandedState(trigger) === false &&
      safelyIsInaccessible(menu) &&
      document.activeElement === trigger;
  } catch (caught) {
    error =
      caught instanceof Error ? caught.message : "Escape interaction failed.";
  } finally {
    restoreAttribute(trigger, "aria-expanded", initialExpanded);
    restorePanel(menu, menuSnapshot);
    unpatchUserEventFocus(document);
  }

  return { error, passed };
}

async function validateDropdownNavigation(
  document: Document,
  source: string,
): Promise<CheckResult[]> {
  const trigger = document.getElementById("services-trigger");
  const menu = document.getElementById("services-menu");
  const navigation = trigger?.closest("nav") ?? null;
  const item = trigger?.closest("li") ?? null;
  const parentList = item?.parentElement ?? null;
  const links = menu ? Array.from(menu.querySelectorAll("a")) : [];
  const semanticStructure =
    navigation?.localName === "nav" &&
    item !== null &&
    (parentList?.localName === "ul" || parentList?.localName === "ol") &&
    menu !== null &&
    (menu.localName === "ul" || menu.localName === "ol") &&
    item.contains(menu) &&
    links.length > 0 &&
    links.every((link) => text(link.getAttribute("href")).length > 0);
  const noMenuRoles =
    navigation !== null &&
    !containsForbiddenMenuRole(navigation) &&
    !navigation.querySelector("[aria-haspopup]");
  const disclosurePasses =
    isNativeButton(trigger) &&
    menu !== null &&
    trigger?.getAttribute("aria-controls") === menu.id &&
    stateMatchesPanel(trigger, menu);

  const escape =
    trigger && menu
      ? await testNavigationEscape(document, trigger, menu)
      : { error: "", passed: false };

  return [
    {
      id: "dropdown-navigation-structure",
      title: "Semantic navigation lists",
      passed: semanticStructure,
      message: semanticStructure
        ? "The dropdown is a nested list of real links inside nav."
        : "Place #services-trigger and a nested #services-menu list of links inside a nav list item.",
      line: sourceLine(source, "services-trigger"),
    },
    {
      id: "dropdown-no-menu-roles",
      title: "No application menu roles",
      passed: noMenuRoles,
      message: noMenuRoles
        ? "The site navigation keeps native list, button, and link semantics."
        : "Remove menu, menubar, menuitem, and aria-haspopup semantics from this site navigation.",
      line: sourceLine(source, "role="),
    },
    {
      id: "dropdown-disclosure",
      title: "Dropdown disclosure state",
      passed: disclosurePasses,
      message: disclosurePasses
        ? "The trigger controls the list and its state matches visibility."
        : "Use an enabled button with aria-controls=\"services-menu\" and synchronize aria-expanded.",
      line: sourceLine(source, "aria-expanded"),
    },
    {
      id: "dropdown-escape",
      title: "Escape closes and restores focus",
      passed: escape.passed,
      message: escape.passed
        ? "Escape closes the dropdown and returns focus to its trigger."
        : `On Escape, hide #services-menu, set aria-expanded=\"false\", and focus #services-trigger.${escape.error ? ` ${escape.error}` : ""}`,
      line: sourceLine(source, "services-trigger"),
    },
  ];
}

export async function validateExercise10to14(
  exerciseId: ExerciseId,
  document: Document,
  source: string,
): Promise<CheckResult[] | null> {
  const id = exerciseId as number;
  if (id === 10) return validateHidingTechniques(document, source);
  if (id === 11) return validateCustomCheckbox(document, source);
  if (id === 12) return validateDisclosure(document, source);
  if (id === 13) return validateAccordion(document, source);
  if (id === 14) return validateDropdownNavigation(document, source);
  return null;
}
