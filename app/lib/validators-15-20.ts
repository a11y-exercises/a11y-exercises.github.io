import { isInaccessible } from "@testing-library/dom";
import type { ExerciseId } from "./exercises";
import type { CheckResult } from "./validators";

type FocusableElement = Element & {
  blur?: () => void;
  focus: (options?: FocusOptions) => void;
};

interface ElementSnapshot {
  attributes: Array<[string, string]>;
  innerHTML: string;
}

interface Rgba {
  red: number;
  green: number;
  blue: number;
  alpha: number;
}

interface StyleRuleLike extends CSSRule {
  selectorText: string;
  style: CSSStyleDeclaration;
}

function sourceLine(source: string, needle: string): number | undefined {
  const index = source.indexOf(needle);
  if (index < 0) return undefined;
  return source.slice(0, index).split("\n").length;
}

function normalizedText(value: string | null | undefined): string {
  return (value ?? "").replace(/\s+/g, " ").trim();
}

function isFocusable(element: Element | null): element is FocusableElement {
  return Boolean(
    element &&
      typeof (element as { focus?: unknown }).focus === "function",
  );
}

function isExposed(element: Element | null): boolean {
  if (!element || !element.isConnected) return false;
  try {
    return !isInaccessible(element);
  } catch {
    return false;
  }
}

function isEnabledControl(element: Element | null): boolean {
  return Boolean(
    element &&
      !element.matches(":disabled") &&
      element.getAttribute("aria-disabled") !== "true" &&
      !element.closest("[inert]") &&
      isExposed(element),
  );
}

function isNativeInput(
  element: Element | null,
  expectedType: string,
): boolean {
  return Boolean(
    element?.localName === "input" &&
      (element.getAttribute("type") ?? "text").toLowerCase() ===
        expectedType &&
      isEnabledControl(element),
  );
}

function belongsToForm(element: Element | null, form: Element | null): boolean {
  return Boolean(
    element &&
      form?.localName === "form" &&
      (element as Element & { form?: Element | null }).form === form,
  );
}

function captureElement(element: Element): ElementSnapshot {
  return {
    attributes: Array.from(element.attributes, ({ name, value }) => [
      name,
      value,
    ]),
    innerHTML: element.innerHTML,
  };
}

function restoreElement(element: Element, snapshot: ElementSnapshot): void {
  for (const attribute of Array.from(element.attributes)) {
    element.removeAttribute(attribute.name);
  }
  for (const [name, value] of snapshot.attributes) {
    element.setAttribute(name, value);
  }
  element.innerHTML = snapshot.innerHTML;
}

function restoreFocus(
  document: Document,
  previousActiveElement: Element | null,
): void {
  const current = document.activeElement;
  if (current !== previousActiveElement && isFocusable(current)) {
    current.blur?.();
  }
  if (
    previousActiveElement?.isConnected &&
    isFocusable(previousActiveElement)
  ) {
    previousActiveElement.focus();
    return;
  }
}

async function settle(document: Document): Promise<void> {
  void document;
  await Promise.resolve();
  await new Promise<void>((resolve) => {
    globalThis.setTimeout(resolve, 0);
  });
}

function explicitLabels(
  document: Document,
  control: Element | null,
): HTMLLabelElement[] {
  const id = control?.id;
  if (!id) return [];
  return Array.from(document.querySelectorAll<HTMLLabelElement>("label")).filter(
    (label) => label.htmlFor === id,
  );
}

function hasVisibleExplicitLabel(
  document: Document,
  control: Element | null,
): boolean {
  return explicitLabels(document, control).some(
    (label) =>
      normalizedText(label.textContent).length > 0 && isExposed(label),
  );
}

function hasUniqueId(document: Document, element: Element | null): boolean {
  if (!element?.id) return false;
  return Array.from(document.querySelectorAll("[id]")).filter(
    (candidate) => candidate.id === element.id,
  ).length === 1;
}

function validateFormSemantics(
  document: Document,
  source: string,
): CheckResult[] {
  const form = document.getElementById("signup-form");
  const fullName = document.getElementById("full-name");
  const email = document.getElementById("email-address");
  const nativeForm = form?.localName === "form" && isExposed(form);
  const nativePersonalFields =
    isNativeInput(fullName, "text") &&
    isNativeInput(email, "email") &&
    belongsToForm(fullName, form) &&
    belongsToForm(email, form);
  const controlsBelongToForm = Boolean(
    nativeForm &&
      nativePersonalFields &&
      form &&
      fullName &&
      email &&
      form.contains(fullName) &&
      form.contains(email),
  );
  const labelledFields =
    controlsBelongToForm &&
    hasUniqueId(document, fullName) &&
    hasUniqueId(document, email) &&
    hasVisibleExplicitLabel(document, fullName) &&
    hasVisibleExplicitLabel(document, email);

  const autocompleteIsCorrect =
    nativePersonalFields &&
    fullName?.getAttribute("autocomplete") === "name" &&
    email?.getAttribute("autocomplete") === "email";

  const radios = form
    ? Array.from(
        form.querySelectorAll<HTMLInputElement>(
          'input[type="radio"][name="contact-method"]',
        ),
      )
    : [];
  const fieldset = radios[0]?.closest("fieldset") ?? null;
  const oneSemanticGroup =
    nativeForm &&
    radios.length >= 2 &&
    radios.every(
      (radio) =>
        isNativeInput(radio, "radio") && belongsToForm(radio, form),
    ) &&
    Boolean(fieldset) &&
    radios.every((radio) => radio.closest("fieldset") === fieldset);
  const legend = fieldset?.firstElementChild ?? null;
  const labelledGroup =
    oneSemanticGroup &&
    legend?.tagName === "LEGEND" &&
    normalizedText(legend.textContent).length > 0 &&
    isExposed(legend);
  const labelledRadios =
    oneSemanticGroup &&
    radios.every(
      (radio) =>
        hasUniqueId(document, radio) &&
        hasVisibleExplicitLabel(document, radio),
    );

  return [
    {
      id: "explicit-form-labels",
      title: "Native labelled fields",
      passed: labelledFields,
      message: labelledFields
        ? "The native form contains enabled name and email inputs with matching visible labels."
        : "Use a native form with enabled input#full-name[type=text] and input#email-address[type=email], plus visible labels with matching for values.",
      line: sourceLine(source, 'id="full-name"'),
    },
    {
      id: "input-purpose",
      title: "Input purposes",
      passed: autocompleteIsCorrect,
      message: autocompleteIsCorrect
        ? "The name and email fields expose the correct autocomplete purposes."
        : 'Set autocomplete="name" on Full name and autocomplete="email" on Email address.',
      line: sourceLine(source, 'id="email-address"'),
    },
    {
      id: "radio-group",
      title: "Radio group",
      passed: Boolean(labelledGroup),
      message: labelledGroup
        ? "The contact-method radios share a fieldset whose first child is a descriptive legend."
        : "Put all contact-method radios in one fieldset and make a descriptive legend its first element.",
      line: sourceLine(source, "contact-method"),
    },
    {
      id: "radio-labels",
      title: "Radio labels",
      passed: labelledRadios,
      message: labelledRadios
        ? "Every contact method has a visible explicit label."
        : "Give every contact-method radio a unique ID and a visible label with a matching for value.",
      line: sourceLine(source, 'type="radio"'),
    },
  ];
}

function describedByError(
  field: Element | null,
  error: Element | null,
  expectedId: string,
): boolean {
  const references = (field?.getAttribute("aria-describedby") ?? "")
    .split(/\s+/)
    .filter(Boolean);
  return Boolean(
    field?.getAttribute("aria-invalid") === "true" &&
      error &&
      references.includes(expectedId) &&
      error.id === expectedId &&
      normalizedText(error.textContent).length > 0 &&
      !isInaccessible(error),
  );
}

function summaryLinksMatch(
  summary: Element,
  expected: Array<{ href: string; text: string }>,
): boolean {
  const links = Array.from(summary.querySelectorAll("a[href]"));
  return (
    links.length === expected.length &&
    links.every(
      (link, index) =>
        link.getAttribute("href") === expected[index].href &&
        normalizedText(link.textContent) === expected[index].text,
    )
  );
}

async function validateFormErrors(
  document: Document,
  source: string,
): Promise<CheckResult[]> {
  const form = document.getElementById("profile-form");
  const name = document.getElementById("profile-name");
  const nameError = document.getElementById("name-error");
  const email = document.getElementById("profile-email");
  const emailError = document.getElementById("email-error");
  const summary = document.getElementById("error-summary");
  const submit = form?.querySelector<Element>(
    'button[type="submit"], input[type="submit"]',
  );
  const formStructureIsValid = Boolean(
    form?.localName === "form" &&
      isExposed(form) &&
      isNativeInput(name, "text") &&
      isNativeInput(email, "email") &&
      belongsToForm(name, form) &&
      belongsToForm(email, form) &&
      hasUniqueId(document, name) &&
      hasUniqueId(document, email) &&
      hasVisibleExplicitLabel(document, name) &&
      hasVisibleExplicitLabel(document, email) &&
      submit &&
      ["button", "input"].includes(submit.localName) &&
      belongsToForm(submit, form) &&
      isEnabledControl(submit),
  );

  const requiredElements = [
    form,
    name,
    nameError,
    email,
    emailError,
    summary,
    submit,
  ];
  if (
    requiredElements.some((element) => !element) ||
    !formStructureIsValid
  ) {
    return [
      {
        id: "invalid-fields",
        title: "Invalid fields",
        passed: false,
        message:
          "Keep a native profile form with labelled text and email inputs, both error elements, the error summary, and an enabled native submit control.",
      },
      {
        id: "described-errors",
        title: "Associated errors",
        passed: false,
        message:
          "The validator cannot test aria-describedby until all required profile-form elements exist.",
      },
      {
        id: "error-summary-focus",
        title: "Focused error summary",
        passed: false,
        message:
          "The validator cannot test focus until #error-summary and the submit button exist.",
      },
    ];
  }

  const definiteName = name as Element & { value?: string };
  const definiteEmail = email as Element & { value?: string };
  const definiteForm = form as Element;
  const definiteNameError = nameError as Element;
  const definiteEmailError = emailError as Element;
  const definiteSummary = summary as Element;
  const previousActiveElement = document.activeElement;
  const nameValue = definiteName.value ?? "";
  const emailValue = definiteEmail.value ?? "";
  const snapshots = new Map<Element, ElementSnapshot>([
    [definiteName, captureElement(definiteName)],
    [definiteEmail, captureElement(definiteEmail)],
    [definiteNameError, captureElement(definiteNameError)],
    [definiteEmailError, captureElement(definiteEmailError)],
    [definiteSummary, captureElement(definiteSummary)],
  ]);

  let interactionError = "";
  let fieldsInvalid = false;
  let errorsAssociated = false;
  let summaryFocused = false;
  let staleErrorsCleared = false;
  let summaryListsCurrentErrors = false;

  try {
    definiteName.value = "";
    definiteEmail.value = "";
    const EventConstructor = document.defaultView?.Event;
    if (EventConstructor) {
      definiteForm.dispatchEvent(
        new EventConstructor("submit", {
          bubbles: true,
          cancelable: true,
        }),
      );
    }
    await settle(document);

    fieldsInvalid =
      definiteName.getAttribute("aria-invalid") === "true" &&
      definiteEmail.getAttribute("aria-invalid") === "true";
    errorsAssociated =
      describedByError(definiteName, definiteNameError, "name-error") &&
      describedByError(definiteEmail, definiteEmailError, "email-error");
    summaryFocused =
      definiteSummary.getAttribute("tabindex") === "-1" &&
      !definiteSummary.hasAttribute("hidden") &&
      !isInaccessible(definiteSummary) &&
      normalizedText(definiteSummary.textContent).length > 0 &&
      document.activeElement === definiteSummary;
    const bothErrorsAreListed = summaryLinksMatch(definiteSummary, [
      { href: "#profile-name", text: "Enter your name." },
      {
        href: "#profile-email",
        text: "Enter a valid email address.",
      },
    ]);

    definiteName.value = "Ada Lovelace";
    definiteEmail.value = "";
    if (EventConstructor) {
      definiteForm.dispatchEvent(
        new EventConstructor("submit", {
          bubbles: true,
          cancelable: true,
        }),
      );
    }
    await settle(document);

    staleErrorsCleared =
      definiteName.getAttribute("aria-invalid") === "false" &&
      definiteNameError.hasAttribute("hidden") &&
      normalizedText(definiteNameError.textContent).length === 0 &&
      describedByError(definiteEmail, definiteEmailError, "email-error");
    const onlyCurrentErrorIsListed = summaryLinksMatch(definiteSummary, [
      {
        href: "#profile-email",
        text: "Enter a valid email address.",
      },
    ]);
    summaryListsCurrentErrors =
      bothErrorsAreListed && onlyCurrentErrorIsListed;
  } catch (error) {
    interactionError =
      error instanceof Error ? error.message : "The submit interaction failed.";
  } finally {
    for (const [element, snapshot] of snapshots) {
      restoreElement(element, snapshot);
    }
    definiteName.value = nameValue;
    definiteEmail.value = emailValue;
    restoreFocus(document, previousActiveElement);
  }

  const interactionSuffix = interactionError
    ? ` The submit interaction failed: ${interactionError}`
    : "";

  return [
    {
      id: "invalid-fields",
      title: "Invalid fields",
      passed: fieldsInvalid,
      message: fieldsInvalid
        ? "Submitting empty values marks both profile fields aria-invalid."
        : `On invalid submit, set aria-invalid="true" on both profile fields.${interactionSuffix}`,
      line: sourceLine(source, 'id="profile-name"'),
    },
    {
      id: "described-errors",
      title: "Associated errors",
      passed: errorsAssociated && staleErrorsCleared,
      message:
        errorsAssociated && staleErrorsCleared
          ? "Each invalid field references its visible error, and resolved errors are cleared."
          : `Associate each invalid field with its visible error using aria-describedby, then clear stale errors when a field becomes valid.${interactionSuffix}`,
      line: sourceLine(source, "aria-describedby"),
    },
    {
      id: "error-summary-focus",
      title: "Focused error summary",
      passed: summaryFocused && summaryListsCurrentErrors,
      message:
        summaryFocused && summaryListsCurrentErrors
          ? "The focused summary lists links for exactly the fields that are currently invalid."
          : `Give #error-summary tabindex="-1", reveal and focus it after invalid submit, and list links only for the current errors.${interactionSuffix}`,
      line: sourceLine(source, 'id="error-summary"'),
    },
  ];
}

function mutationTouches(
  region: Element,
  mutations: MutationRecord[],
): boolean {
  return mutations.some(
    (mutation) =>
      mutation.target === region || region.contains(mutation.target),
  );
}

async function validateLiveRegions(
  document: Document,
  source: string,
): Promise<CheckResult[]> {
  const root = document.documentElement;
  const saveTrigger = document.getElementById("save-status");
  const deleteTrigger = document.getElementById("delete-alert");
  const statusAtStart = document.getElementById("status-message");
  const alertAtStart = document.getElementById("alert-message");
  const initiallyEmpty =
    normalizedText(statusAtStart?.textContent).length === 0 &&
    normalizedText(alertAtStart?.textContent).length === 0;
  const statusWasReady =
    root.dataset.previewStatusRegionAtLoad === "true" &&
    statusAtStart?.getAttribute("role") === "status" &&
    statusAtStart.getAttribute("aria-live") !== "off" &&
    isExposed(statusAtStart);
  const alertWasReady =
    root.dataset.previewAlertRegionAtLoad === "true" &&
    alertAtStart?.getAttribute("role") === "alert" &&
    alertAtStart.getAttribute("aria-live") !== "off" &&
    isExposed(alertAtStart);

  if (
    !saveTrigger ||
    !deleteTrigger ||
    !statusAtStart ||
    !alertAtStart
  ) {
    return [
      {
        id: "preexisting-live-regions",
        title: "Pre-existing live regions",
        passed: false,
        message:
          "Add empty #status-message[role=status] and #alert-message[role=alert] containers before either action runs.",
        line: sourceLine(source, 'id="save-status"'),
      },
      {
        id: "polite-status",
        title: "Polite status update",
        passed: false,
        message:
          "The Save draft action needs an existing #status-message container to update.",
      },
      {
        id: "assertive-alert",
        title: "Assertive alert update",
        passed: false,
        message:
          "The Delete project action needs an existing #alert-message container to update.",
      },
    ];
  }

  const previousActiveElement = document.activeElement;
  const statusSnapshot = captureElement(statusAtStart);
  const alertSnapshot = captureElement(alertAtStart);
  const statusMutationFlag = root.dataset.previewStatusRegionMutated;
  const alertMutationFlag = root.dataset.previewAlertRegionMutated;
  const MutationObserverConstructor = document.defaultView?.MutationObserver;
  const statusMutations: MutationRecord[] = [];
  const alertMutations: MutationRecord[] = [];
  const statusObserver = MutationObserverConstructor
    ? new MutationObserverConstructor((records) => {
        statusMutations.push(...records);
      })
    : null;
  const alertObserver = MutationObserverConstructor
    ? new MutationObserverConstructor((records) => {
        alertMutations.push(...records);
      })
    : null;

  let interactionError = "";
  let statusUpdated = false;
  let alertUpdated = false;

  try {
    statusObserver?.observe(statusAtStart, {
      characterData: true,
      childList: true,
      subtree: true,
    });
    alertObserver?.observe(alertAtStart, {
      characterData: true,
      childList: true,
      subtree: true,
    });

    (saveTrigger as Element & { click(): void }).click();
    await settle(document);
    statusMutations.push(...(statusObserver?.takeRecords() ?? []));
    statusUpdated =
      document.getElementById("status-message") === statusAtStart &&
      statusAtStart.isConnected &&
      normalizedText(statusAtStart.textContent).length > 0 &&
      isExposed(statusAtStart) &&
      mutationTouches(statusAtStart, statusMutations) &&
      root.dataset.previewStatusRegionMutated === "true";

    (deleteTrigger as Element & { click(): void }).click();
    await settle(document);
    alertMutations.push(...(alertObserver?.takeRecords() ?? []));
    alertUpdated =
      document.getElementById("alert-message") === alertAtStart &&
      alertAtStart.isConnected &&
      normalizedText(alertAtStart.textContent).length > 0 &&
      isExposed(alertAtStart) &&
      mutationTouches(alertAtStart, alertMutations) &&
      root.dataset.previewAlertRegionMutated === "true";
  } catch (error) {
    interactionError =
      error instanceof Error ? error.message : "The live-region action failed.";
  } finally {
    statusObserver?.disconnect();
    alertObserver?.disconnect();
    restoreElement(statusAtStart, statusSnapshot);
    restoreElement(alertAtStart, alertSnapshot);
    // Let the preview's long-lived observers process restoration mutations
    // before restoring their diagnostic flags.
    await settle(document);
    if (statusMutationFlag === undefined) {
      delete root.dataset.previewStatusRegionMutated;
    } else {
      root.dataset.previewStatusRegionMutated = statusMutationFlag;
    }
    if (alertMutationFlag === undefined) {
      delete root.dataset.previewAlertRegionMutated;
    } else {
      root.dataset.previewAlertRegionMutated = alertMutationFlag;
    }
    restoreFocus(document, previousActiveElement);
  }

  const interactionSuffix = interactionError
    ? ` The interaction failed: ${interactionError}`
    : "";
  const readyBeforeUpdates = statusWasReady && alertWasReady && initiallyEmpty;

  return [
    {
      id: "preexisting-live-regions",
      title: "Pre-existing live regions",
      passed: readyBeforeUpdates,
      message: readyBeforeUpdates
        ? "Empty, exposed status and alert containers existed when preview behavior was installed."
        : "Both empty live-region containers must exist and be exposed before their messages are inserted.",
      line: sourceLine(source, 'id="status-message"'),
    },
    {
      id: "polite-status",
      title: "Polite status update",
      passed: statusUpdated,
      message: statusUpdated
        ? "Save draft mutates the original status region."
        : `Save draft must insert text into the original #status-message element, not replace it.${interactionSuffix}`,
      line: sourceLine(source, 'role="status"'),
    },
    {
      id: "assertive-alert",
      title: "Assertive alert update",
      passed: alertUpdated,
      message: alertUpdated
        ? "Delete project mutates the original alert region."
        : `Delete project must insert text into the original #alert-message element, not replace it.${interactionSuffix}`,
      line: sourceLine(source, 'role="alert"'),
    },
  ];
}

function styleRulesFrom(ruleList: CSSRuleList): StyleRuleLike[] {
  const styleRules: StyleRuleLike[] = [];
  for (const rule of Array.from(ruleList)) {
    if (
      rule.type === 1 &&
      "selectorText" in rule &&
      "style" in rule
    ) {
      styleRules.push(rule as StyleRuleLike);
    }
    const nested = (rule as CSSRule & { cssRules?: CSSRuleList }).cssRules;
    if (nested) styleRules.push(...styleRulesFrom(nested));
  }
  return styleRules;
}

function allStyleRules(document: Document): StyleRuleLike[] {
  const rules: StyleRuleLike[] = [];
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      rules.push(...styleRulesFrom(sheet.cssRules));
    } catch {
      // Cross-origin style sheets cannot be inspected. Exercise CSS is inline.
    }
  }
  return rules;
}

function selectorAppliesToFocusTarget(
  selectorText: string,
  target: Element,
): boolean {
  return selectorText.split(",").some((selector) => {
    if (!selector.includes(":focus-visible")) return false;
    const withoutFocusVisible = selector.replaceAll(":focus-visible", "").trim();
    try {
      return target.matches(withoutFocusVisible || "*");
    } catch {
      return false;
    }
  });
}

function parseColorChannel(value: string): number | null {
  if (value.endsWith("%")) {
    const percentage = Number.parseFloat(value);
    return Number.isFinite(percentage)
      ? Math.min(255, Math.max(0, (percentage / 100) * 255))
      : null;
  }
  const channel = Number.parseFloat(value);
  return Number.isFinite(channel)
    ? Math.min(255, Math.max(0, channel))
    : null;
}

function parseAlpha(value: string | undefined): number | null {
  if (value === undefined) return 1;
  if (value.endsWith("%")) {
    const percentage = Number.parseFloat(value);
    return Number.isFinite(percentage)
      ? Math.min(1, Math.max(0, percentage / 100))
      : null;
  }
  const alpha = Number.parseFloat(value);
  return Number.isFinite(alpha) ? Math.min(1, Math.max(0, alpha)) : null;
}

function parseColor(value: string): Rgba | null {
  const color = value.trim().toLowerCase();
  if (color === "transparent") {
    return { red: 0, green: 0, blue: 0, alpha: 0 };
  }
  if (/^#[\da-f]{3,8}$/i.test(color)) {
    const hex = color.slice(1);
    const expanded =
      hex.length === 3 || hex.length === 4
        ? Array.from(hex, (character) => character + character).join("")
        : hex;
    if (expanded.length !== 6 && expanded.length !== 8) return null;
    return {
      red: Number.parseInt(expanded.slice(0, 2), 16),
      green: Number.parseInt(expanded.slice(2, 4), 16),
      blue: Number.parseInt(expanded.slice(4, 6), 16),
      alpha:
        expanded.length === 8
          ? Number.parseInt(expanded.slice(6, 8), 16) / 255
          : 1,
    };
  }

  const match = color.match(/^rgba?\((.*)\)$/);
  if (!match) return null;
  const tokens = match[1]
    .replace(/,/g, " ")
    .replace(/\//g, " / ")
    .trim()
    .split(/\s+/);
  const slashIndex = tokens.indexOf("/");
  const channels = slashIndex < 0 ? tokens.slice(0, 3) : tokens.slice(0, slashIndex);
  const alphaToken =
    slashIndex < 0 ? tokens[3] : tokens[slashIndex + 1];
  if (channels.length !== 3) return null;
  const red = parseColorChannel(channels[0]);
  const green = parseColorChannel(channels[1]);
  const blue = parseColorChannel(channels[2]);
  const alpha = parseAlpha(alphaToken);
  if (red === null || green === null || blue === null || alpha === null) {
    return null;
  }
  return { red, green, blue, alpha };
}

function composite(foreground: Rgba, background: Rgba): Rgba {
  const alpha = foreground.alpha + background.alpha * (1 - foreground.alpha);
  if (alpha === 0) return { red: 0, green: 0, blue: 0, alpha: 0 };
  const mix = (front: number, back: number) =>
    (front * foreground.alpha +
      back * background.alpha * (1 - foreground.alpha)) /
    alpha;
  return {
    red: mix(foreground.red, background.red),
    green: mix(foreground.green, background.green),
    blue: mix(foreground.blue, background.blue),
    alpha,
  };
}

function externalBackground(element: Element): Rgba | null {
  const window = element.ownerDocument.defaultView;
  if (!window) return null;
  const layers: Rgba[] = [];
  let ancestor = element.parentElement;
  while (ancestor) {
    const color = parseColor(window.getComputedStyle(ancestor).backgroundColor);
    if (color) layers.push(color);
    ancestor = ancestor.parentElement;
  }
  let result: Rgba = { red: 255, green: 255, blue: 255, alpha: 1 };
  for (let index = layers.length - 1; index >= 0; index -= 1) {
    result = composite(layers[index], result);
  }
  return result;
}

function relativeLuminance(color: Rgba): number {
  const linearize = (channel: number) => {
    const normalized = channel / 255;
    return normalized <= 0.04045
      ? normalized / 12.92
      : ((normalized + 0.055) / 1.055) ** 2.4;
  };
  return (
    0.2126 * linearize(color.red) +
    0.7152 * linearize(color.green) +
    0.0722 * linearize(color.blue)
  );
}

function contrastRatio(first: Rgba, second: Rgba): number {
  const firstLuminance = relativeLuminance(first);
  const secondLuminance = relativeLuminance(second);
  return (
    (Math.max(firstLuminance, secondLuminance) + 0.05) /
    (Math.min(firstLuminance, secondLuminance) + 0.05)
  );
}

function validateFocusIndicator(
  document: Document,
  source: string,
): CheckResult[] {
  const target = document.getElementById("focus-target");
  const window = document.defaultView;
  if (!target || !window || !isFocusable(target)) {
    return [
      {
        id: "focus-visible-rule",
        title: "Keyboard-only focus style",
        passed: false,
        message: "Keep the focusable #focus-target button in the exercise.",
      },
      {
        id: "focus-outline",
        title: "Strong focus outline",
        passed: false,
        message: "The focus target is unavailable, so its outline cannot be measured.",
      },
      {
        id: "focus-contrast",
        title: "Focus contrast",
        passed: false,
        message: "The focus target is unavailable, so contrast cannot be calculated.",
      },
      {
        id: "focus-area",
        title: "Focus indicator area",
        passed: false,
        message: "The focus target is unavailable, so indicator area cannot be calculated.",
      },
    ];
  }

  const matchingRule = allStyleRules(document).some((rule) =>
    selectorAppliesToFocusTarget(rule.selectorText, target),
  );
  const previousActiveElement = document.activeElement;
  const modalityInput = document.createElement("input");
  modalityInput.setAttribute("aria-hidden", "true");
  modalityInput.tabIndex = -1;
  modalityInput.style.cssText =
    "position:fixed;left:-10000px;width:1px;height:1px;opacity:0";

  let hasFocusVisibleState = false;
  let outlineStyle = "";
  let outlineWidth = 0;
  let outlineOffset = 0;
  let ratio: number | null = null;
  let minimumArea = 0;
  let actualArea = 0;

  try {
    document.body.append(modalityInput);
    modalityInput.focus();
    target.focus();
    hasFocusVisibleState = target.matches(":focus-visible");
    const style = window.getComputedStyle(target);
    outlineStyle = style.outlineStyle;
    outlineWidth = Number.parseFloat(style.outlineWidth) || 0;
    outlineOffset = Number.parseFloat(style.outlineOffset) || 0;
    const outline = parseColor(style.outlineColor);
    const background = externalBackground(target);
    if (outline && background) {
      ratio = contrastRatio(composite(outline, background), background);
    }
    const rectangle = target.getBoundingClientRect();
    const width = Math.max(0, rectangle.width);
    const height = Math.max(0, rectangle.height);
    minimumArea = 4 * (width + height);
    if (outlineOffset >= 0 && outlineWidth > 0) {
      const outerWidth = width + 2 * (outlineOffset + outlineWidth);
      const outerHeight = height + 2 * (outlineOffset + outlineWidth);
      const innerWidth = width + 2 * outlineOffset;
      const innerHeight = height + 2 * outlineOffset;
      actualArea = outerWidth * outerHeight - innerWidth * innerHeight;
    }
  } finally {
    modalityInput.remove();
    restoreFocus(document, previousActiveElement);
  }

  const solidOutline =
    hasFocusVisibleState &&
    outlineStyle === "solid" &&
    outlineWidth >= 2 &&
    outlineOffset >= 0;
  const sufficientContrast = ratio !== null && ratio >= 3;
  const sufficientArea =
    minimumArea > 0 && actualArea + Number.EPSILON >= minimumArea;

  return [
    {
      id: "focus-visible-rule",
      title: "Keyboard-only focus style",
      passed: matchingRule,
      message: matchingRule
        ? "A CSSOM rule applies :focus-visible styles to the focus target."
        : "Add a :focus-visible rule that applies to #focus-target.",
      line: sourceLine(source, ":focus-visible"),
    },
    {
      id: "focus-outline",
      title: "Strong focus outline",
      passed: solidOutline,
      message: solidOutline
        ? `The keyboard focus outline is ${outlineWidth}px solid with a non-negative offset.`
        : "Use a solid external outline at least 2 CSS px wide and ensure it appears for keyboard focus.",
      line: sourceLine(source, "outline:"),
    },
    {
      id: "focus-contrast",
      title: "Focus contrast",
      passed: sufficientContrast,
      message:
        ratio === null
          ? "Use a browser-resolvable solid outline color so its contrast can be calculated."
          : sufficientContrast
            ? `The outline contrast is ${ratio.toFixed(2)}:1.`
            : `The outline contrast is ${ratio.toFixed(2)}:1; raise it to at least 3:1 without rounding.`,
      line: sourceLine(source, "outline:"),
    },
    {
      id: "focus-area",
      title: "Focus indicator area",
      passed: sufficientArea,
      message: sufficientArea
        ? `The outline area (${actualArea.toFixed(0)} CSS px²) meets the minimum (${minimumArea.toFixed(0)} CSS px²).`
        : `Use a full external outline whose area is at least ${minimumArea.toFixed(0)} CSS px²; the measured area is ${actualArea.toFixed(0)} CSS px².`,
      line: sourceLine(source, "outline:"),
    },
  ];
}

function toolbarName(toolbar: Element): string {
  const ariaLabel = normalizedText(toolbar.getAttribute("aria-label"));
  if (ariaLabel) return ariaLabel;
  const references = (toolbar.getAttribute("aria-labelledby") ?? "")
    .split(/\s+/)
    .filter(Boolean);
  return normalizedText(
    references
      .map((id) => toolbar.ownerDocument.getElementById(id)?.textContent ?? "")
      .join(" "),
  );
}

async function validateToolbar(
  document: Document,
  source: string,
): Promise<CheckResult[]> {
  const toolbar = document.getElementById("format-toolbar");
  const buttons = toolbar
    ? Array.from(
        toolbar.querySelectorAll<HTMLButtonElement>("button:not([disabled])"),
      )
    : [];
  const semanticsAreCorrect =
    toolbar?.getAttribute("role") === "toolbar" &&
    toolbarName(toolbar).length > 0 &&
    buttons.length === 4;
  const zeroButtons = buttons.filter(
    (button) => button.getAttribute("tabindex") === "0",
  );
  const initialTabStopsAreCorrect =
    zeroButtons.length === 1 &&
    buttons.every((button) => {
      const value = button.getAttribute("tabindex");
      return value === "0" || value === "-1";
    });

  if (!toolbar || buttons.length < 2 || zeroButtons.length !== 1) {
    return [
      {
        id: "toolbar-semantics",
        title: "Named toolbar",
        passed: Boolean(semanticsAreCorrect),
        message: semanticsAreCorrect
          ? "The toolbar has a role, an accessible name, and all four controls."
          : "Keep all four buttons in a role=toolbar container with an accessible name.",
        line: sourceLine(source, 'id="format-toolbar"'),
      },
      {
        id: "single-toolbar-tab-stop",
        title: "One toolbar tab stop",
        passed: initialTabStopsAreCorrect,
        message:
          "Set exactly one toolbar button to tabindex=0 and every other button to tabindex=-1.",
        line: sourceLine(source, 'tabindex="0"'),
      },
      {
        id: "toolbar-arrow-keys",
        title: "Arrow-key focus",
        passed: false,
        message:
          "Arrow-key behavior can be tested after the toolbar has exactly one tabindex=0 button.",
      },
    ];
  }

  const previousActiveElement = document.activeElement;
  const tabindexValues = buttons.map((button) =>
    button.getAttribute("tabindex"),
  );
  const start = buttons.indexOf(zeroButtons[0]);
  const moveRightFirst = start < buttons.length - 1;
  const firstKey = moveRightFirst ? "ArrowRight" : "ArrowLeft";
  const secondKey = moveRightFirst ? "ArrowLeft" : "ArrowRight";
  const expectedIndex = moveRightFirst ? start + 1 : start - 1;
  const KeyboardEventConstructor = document.defaultView?.KeyboardEvent;
  let focusMoved = false;
  let focusReturned = false;
  let bothEventsPrevented = false;

  try {
    zeroButtons[0].focus();
    if (KeyboardEventConstructor) {
      const firstEvent = new KeyboardEventConstructor("keydown", {
        key: firstKey,
        bubbles: true,
        cancelable: true,
      });
      buttons[start].dispatchEvent(firstEvent);
      await settle(document);
      const firstStateIsRoving =
        document.activeElement === buttons[expectedIndex] &&
        buttons[expectedIndex].getAttribute("tabindex") === "0" &&
        buttons[start].getAttribute("tabindex") === "-1" &&
        buttons.filter(
          (button) => button.getAttribute("tabindex") === "0",
        ).length === 1;
      focusMoved = firstStateIsRoving;

      const secondEvent = new KeyboardEventConstructor("keydown", {
        key: secondKey,
        bubbles: true,
        cancelable: true,
      });
      buttons[expectedIndex].dispatchEvent(secondEvent);
      await settle(document);
      focusReturned =
        document.activeElement === buttons[start] &&
        buttons[start].getAttribute("tabindex") === "0" &&
        buttons[expectedIndex].getAttribute("tabindex") === "-1" &&
        buttons.filter(
          (button) => button.getAttribute("tabindex") === "0",
        ).length === 1;
      bothEventsPrevented =
        firstEvent.defaultPrevented && secondEvent.defaultPrevented;
    }
  } finally {
    for (const [index, button] of buttons.entries()) {
      const value = tabindexValues[index];
      if (value === null) {
        button.removeAttribute("tabindex");
      } else {
        button.setAttribute("tabindex", value);
      }
    }
    restoreFocus(document, previousActiveElement);
  }

  const keyboardWorks = focusMoved && focusReturned && bothEventsPrevented;

  return [
    {
      id: "toolbar-semantics",
      title: "Named toolbar",
      passed: Boolean(semanticsAreCorrect),
      message: semanticsAreCorrect
        ? "The toolbar has a role, an accessible name, and at least three controls."
        : "Keep at least three buttons in a role=toolbar container with an accessible name.",
      line: sourceLine(source, 'id="format-toolbar"'),
    },
    {
      id: "single-toolbar-tab-stop",
      title: "One toolbar tab stop",
      passed: initialTabStopsAreCorrect,
      message: initialTabStopsAreCorrect
        ? "Exactly one toolbar button is in the page Tab sequence."
        : "Set exactly one toolbar button to tabindex=0 and every other button to tabindex=-1.",
      line: sourceLine(source, 'tabindex="0"'),
    },
    {
      id: "toolbar-arrow-keys",
      title: "Arrow-key focus",
      passed: keyboardWorks,
      message: keyboardWorks
        ? "ArrowRight and ArrowLeft move DOM focus, update the roving tab stop, and prevent scrolling."
        : "On ArrowRight/ArrowLeft, prevent the default scroll, move focus, set the new button to 0, and set the old one to -1.",
      line: sourceLine(source, 'id="format-toolbar"'),
    },
  ];
}

function nestedRuleList(rule: CSSRule): CSSRuleList | null {
  return (rule as CSSRule & { cssRules?: CSSRuleList }).cssRules ?? null;
}

interface OrderedStyleRule {
  insideForcedColors: boolean;
  order: number;
  rule: StyleRuleLike;
}

interface CascadedValue {
  important: boolean;
  insideForcedColors: boolean;
  order: number;
  specificity: [number, number, number, number];
  value: string;
}

function mediaCondition(rule: CSSRule): string {
  return (
    (rule as CSSRule & { conditionText?: string }).conditionText ??
    (rule as CSSRule & { media?: MediaList }).media?.mediaText ??
    ""
  );
}

function conditionMatches(
  document: Document,
  condition: string,
): boolean {
  const matchMedia = document.defaultView?.matchMedia;
  if (!condition || !matchMedia) return true;
  try {
    return matchMedia.call(document.defaultView, condition).matches;
  } catch {
    return false;
  }
}

function mediaMatchesInForcedColors(
  document: Document,
  condition: string,
): {
  matches: boolean;
  positiveActiveQuery: boolean;
} {
  const branches = condition.split(",");
  let matches = false;
  let positiveActiveQuery = false;

  for (const branch of branches) {
    const normalized = branch.toLowerCase().replace(/\s+/g, "");
    const containsActive = normalized.includes("(forced-colors:active)");
    const containsNone = normalized.includes("(forced-colors:none)");
    const containsFeature = containsActive || containsNone;

    if (!containsFeature) {
      matches ||= conditionMatches(document, branch);
      continue;
    }

    const isNegated =
      normalized.startsWith("not(") ||
      normalized.startsWith("notalland") ||
      normalized.startsWith("notscreenand");
    if (!containsActive || containsNone || isNegated) continue;

    const testableCondition = branch.replace(
      /\(\s*forced-colors\s*:\s*active\s*\)/gi,
      "(min-width: 0px)",
    );
    const branchMatches = conditionMatches(document, testableCondition);
    matches ||= branchMatches;
    positiveActiveQuery ||= branchMatches;
  }

  return { matches, positiveActiveQuery };
}

function supportsConditionMatches(
  document: Document,
  rule: CSSRule,
): boolean {
  const condition = mediaCondition(rule);
  const supports = document.defaultView?.CSS?.supports;
  if (!condition || !supports) return true;
  try {
    return supports.call(document.defaultView.CSS, condition);
  } catch {
    return false;
  }
}

function forcedColorStyleRules(document: Document): {
  foundMedia: boolean;
  rules: OrderedStyleRule[];
} {
  let foundMedia = false;
  let order = 0;
  const cascadeRules: OrderedStyleRule[] = [];

  const visit = (
    ruleList: CSSRuleList,
    insideForcedColors: boolean,
    viable: boolean,
  ) => {
    for (const rule of Array.from(ruleList)) {
      const cssText = rule.cssText.trim().toLowerCase();
      const isMediaRule = cssText.startsWith("@media");
      const isSupportsRule = cssText.startsWith("@supports");
      const mediaResult = isMediaRule
        ? mediaMatchesInForcedColors(document, mediaCondition(rule))
        : null;
      const nowInsideForcedColors =
        insideForcedColors || Boolean(mediaResult?.positiveActiveQuery);
      let nowViable = viable;
      if (isMediaRule) {
        nowViable &&= Boolean(mediaResult?.matches);
      } else if (isSupportsRule) {
        nowViable &&= supportsConditionMatches(document, rule);
      }
      if (viable && mediaResult?.positiveActiveQuery) foundMedia = true;

      if (
        nowViable &&
        rule.type === 1 &&
        "selectorText" in rule &&
        "style" in rule
      ) {
        cascadeRules.push({
          insideForcedColors: nowInsideForcedColors,
          order,
          rule: rule as StyleRuleLike,
        });
      }
      order += 1;
      const nested = nestedRuleList(rule);
      if (nested) visit(nested, nowInsideForcedColors, nowViable);
    }
  };

  for (const sheet of Array.from(document.styleSheets)) {
    try {
      visit(sheet.cssRules, false, true);
    } catch {
      // Cross-origin style sheets cannot be inspected. Exercise CSS is inline.
    }
  }

  return { foundMedia, rules: cascadeRules };
}

function specificityForSelector(
  selector: string,
): [number, number, number, number] {
  const withoutWhere = selector.replace(/:where\([^)]*\)/gi, "");
  const ids = withoutWhere.match(/#[\w-]+/g)?.length ?? 0;
  const classes = withoutWhere.match(/\.[\w-]+/g)?.length ?? 0;
  const attributes = withoutWhere.match(/\[[^\]]+\]/g)?.length ?? 0;
  const pseudoClasses =
    withoutWhere.match(/:(?!:)[\w-]+(?:\([^)]*\))?/g)?.length ?? 0;
  const stripped = withoutWhere
    .replace(/#[\w-]+/g, " ")
    .replace(/\.[\w-]+/g, " ")
    .replace(/\[[^\]]+\]/g, " ")
    .replace(/::?[\w-]+(?:\([^)]*\))?/g, " ")
    .replace(/[*>+~|]/g, " ");
  const types =
    stripped.match(/(?:^|\s)[a-z][\w-]*/gi)?.length ?? 0;
  return [0, ids, classes + attributes + pseudoClasses, types];
}

function compareSpecificity(
  first: CascadedValue["specificity"],
  second: CascadedValue["specificity"],
): number {
  for (let index = 0; index < first.length; index += 1) {
    if (first[index] !== second[index]) return first[index] - second[index];
  }
  return 0;
}

function matchingSpecificity(
  selectorText: string,
  element: Element,
): CascadedValue["specificity"] | null {
  let winner: CascadedValue["specificity"] | null = null;
  for (const selector of selectorText.split(",")) {
    const trimmed = selector.trim();
    try {
      if (!element.matches(trimmed)) continue;
    } catch {
      continue;
    }
    const specificity = specificityForSelector(trimmed);
    if (!winner || compareSpecificity(specificity, winner) > 0) {
      winner = specificity;
    }
  }
  return winner;
}

interface AuthoredDeclaration {
  important: boolean;
  value: string;
}

const BORDER_STYLES = new Set([
  "dashed",
  "dotted",
  "double",
  "groove",
  "hidden",
  "inset",
  "none",
  "outset",
  "ridge",
  "solid",
]);

function cssTokens(value: string): string[] {
  return value.match(/[^\s(]+(?:\([^)]*\))?/g) ?? [];
}

function expandedSideValue(
  value: string,
  side: "top" | "right" | "bottom" | "left",
): string {
  const values = cssTokens(value);
  const [top, right = top, bottom = top, left = right] = values;
  return { top, right, bottom, left }[side] ?? "";
}

function borderShorthandPart(
  value: string,
  part: "style" | "width" | "color",
): string {
  const tokens = cssTokens(value);
  if (part === "style") {
    return (
      tokens.find((token) => BORDER_STYLES.has(token.toLowerCase())) ?? "none"
    );
  }
  if (part === "width") {
    return (
      tokens.find((token) =>
        /^(?:0|thin|medium|thick|[-+]?(?:\d*\.)?\d+(?:[a-z%]+)?)$/i.test(
          token,
        ),
      ) ?? "medium"
    );
  }
  return (
    [...tokens]
      .reverse()
      .find(
        (token) =>
          !BORDER_STYLES.has(token.toLowerCase()) &&
          !/^(?:0|thin|medium|thick|[-+]?(?:\d*\.)?\d+(?:[a-z%]+)?)$/i.test(
            token,
          ),
      ) ?? "currentcolor"
  );
}

function authoredDeclaration(
  style: CSSStyleDeclaration,
  property: string,
): AuthoredDeclaration | null {
  const directValue = style.getPropertyValue(property).trim();
  if (directValue) {
    return {
      important: style.getPropertyPriority(property) === "important",
      value: directValue,
    };
  }

  if (property === "background-color") {
    const shorthand = style.getPropertyValue("background").trim();
    if (!shorthand) return null;
    const authoredColor =
      cssTokens(shorthand).find(
        (token) => isSystemColor(token) || parseColor(token) !== null,
      ) ?? "transparent";
    return {
      important: style.getPropertyPriority("background") === "important",
      value: authoredColor,
    };
  }

  const match = property.match(
    /^border-(top|right|bottom|left)-(style|width|color)$/,
  );
  if (!match) return null;
  const side = match[1] as "top" | "right" | "bottom" | "left";
  const part = match[2] as "style" | "width" | "color";
  const sideGroupProperty = `border-${part}`;
  const sideGroupValue = style.getPropertyValue(sideGroupProperty).trim();
  if (sideGroupValue) {
    return {
      important:
        style.getPropertyPriority(sideGroupProperty) === "important",
      value: expandedSideValue(sideGroupValue, side),
    };
  }
  const sideShorthandProperty = `border-${side}`;
  const sideShorthand = style
    .getPropertyValue(sideShorthandProperty)
    .trim();
  if (sideShorthand) {
    return {
      important:
        style.getPropertyPriority(sideShorthandProperty) === "important",
      value: borderShorthandPart(sideShorthand, part),
    };
  }
  const shorthand = style.getPropertyValue("border").trim();
  if (!shorthand) return null;
  return {
    important: style.getPropertyPriority("border") === "important",
    value: borderShorthandPart(shorthand, part),
  };
}

function cascadedAuthoredValue(
  rules: OrderedStyleRule[],
  element: Element,
  property: string,
): CascadedValue | null {
  let winner: CascadedValue | null = null;

  for (const { insideForcedColors, order, rule } of rules) {
    const declaration = authoredDeclaration(rule.style, property);
    if (!declaration) continue;
    const specificity = matchingSpecificity(rule.selectorText, element);
    if (!specificity) continue;
    const candidate: CascadedValue = {
      important: declaration.important,
      insideForcedColors,
      order,
      specificity,
      value: declaration.value,
    };
    if (
      !winner ||
      (candidate.important && !winner.important) ||
      (candidate.important === winner.important &&
        (compareSpecificity(candidate.specificity, winner.specificity) > 0 ||
          (compareSpecificity(candidate.specificity, winner.specificity) ===
            0 &&
            candidate.order >= winner.order)))
    ) {
      winner = candidate;
    }
  }

  const inlineStyle = (element as Element & {
    style?: CSSStyleDeclaration;
  }).style;
  const inlineDeclaration = inlineStyle
    ? authoredDeclaration(inlineStyle, property)
    : null;
  if (inlineDeclaration) {
    const inlineCandidate: CascadedValue = {
      important: inlineDeclaration.important,
      insideForcedColors: false,
      order: Number.MAX_SAFE_INTEGER,
      specificity: [1, 0, 0, 0],
      value: inlineDeclaration.value,
    };
    if (
      !winner ||
      (inlineCandidate.important && !winner.important) ||
      (inlineCandidate.important === winner.important &&
        compareSpecificity(
          inlineCandidate.specificity,
          winner.specificity,
        ) > 0)
    ) {
      winner = inlineCandidate;
    }
  }

  return winner;
}

const SYSTEM_COLORS = new Set([
  "accentcolor",
  "accentcolortext",
  "activetext",
  "buttonborder",
  "buttonface",
  "buttontext",
  "canvas",
  "canvastext",
  "field",
  "fieldtext",
  "graytext",
  "highlight",
  "highlighttext",
  "linktext",
  "mark",
  "marktext",
  "selecteditem",
  "selecteditemtext",
  "visitedtext",
]);

function isSystemColor(value: string): boolean {
  return SYSTEM_COLORS.has(value.trim().toLowerCase());
}

function hasRealSystemBorder(
  rules: OrderedStyleRule[],
  element: Element,
): boolean {
  const sides = ["top", "right", "bottom", "left"];
  return sides.every((side) => {
    const style = cascadedAuthoredValue(
      rules,
      element,
      `border-${side}-style`,
    );
    const width = cascadedAuthoredValue(
      rules,
      element,
      `border-${side}-width`,
    );
    const color = cascadedAuthoredValue(
      rules,
      element,
      `border-${side}-color`,
    );
    const numericWidth = Number.parseFloat(width?.value ?? "");
    return (
      style?.insideForcedColors === true &&
      width?.insideForcedColors === true &&
      color?.insideForcedColors === true &&
      style.value !== "none" &&
      style.value !== "hidden" &&
      Number.isFinite(numericWidth) &&
      numericWidth >= 1 &&
      isSystemColor(color.value)
    );
  });
}

function optsOutOfForcedColors(
  document: Document,
  rules: OrderedStyleRule[],
  element: Element,
): boolean {
  let current: Element | null = element;
  while (current) {
    const authored = cascadedAuthoredValue(
      rules,
      current,
      "forced-color-adjust",
    );
    if (authored) return authored.value.trim().toLowerCase() === "none";
    current = current.parentElement;
  }
  return (
    document.defaultView
      ?.getComputedStyle(element)
      .getPropertyValue("forced-color-adjust")
      .trim()
      .toLowerCase() === "none"
  );
}

function validateForcedColors(
  document: Document,
  source: string,
): CheckResult[] {
  const button = document.getElementById("forced-colors-button");
  const icon = document.querySelector(".forced-icon");
  const { foundMedia, rules } = forcedColorStyleRules(document);
  const optedOut =
    (button !== null && optsOutOfForcedColors(document, rules, button)) ||
    (icon !== null && optsOutOfForcedColors(document, rules, icon));
  const authoredSystemColors = new Set<string>();
  for (const element of [button, icon]) {
    if (!element) continue;
    for (const property of [
      "background-color",
      "border-top-color",
      "border-right-color",
      "border-bottom-color",
      "border-left-color",
      "color",
      "outline-color",
    ]) {
      const value = cascadedAuthoredValue(rules, element, property);
      if (value?.insideForcedColors && isSystemColor(value.value)) {
        authoredSystemColors.add(value.value.toLowerCase());
      }
    }
  }
  const usesSystemColors = authoredSystemColors.size >= 2 && !optedOut;
  const realBorder =
    button !== null && hasRealSystemBorder(rules, button);
  const iconBackground =
    icon === null
      ? null
      : cascadedAuthoredValue(rules, icon, "background-image");
  const iconColor =
    icon === null ? null : cascadedAuthoredValue(rules, icon, "color");
  const iconFallback =
    iconBackground?.insideForcedColors === true &&
    iconBackground.value.trim().toLowerCase() === "none" &&
    iconColor?.insideForcedColors === true &&
    isSystemColor(iconColor.value);

  return [
    {
      id: "forced-colors-query",
      title: "Forced-colors mode",
      passed: foundMedia,
      message: foundMedia
        ? "A CSSOM @media (forced-colors: active) rule is present."
        : "Add an @media (forced-colors: active) block for the broken component.",
      line: sourceLine(source, "@media (forced-colors: active)"),
    },
    {
      id: "forced-system-colors",
      title: "System colors",
      passed: usesSystemColors,
      message: usesSystemColors
        ? "The forced-colors rules use multiple system colors and respect user adjustment."
        : optedOut
          ? "Remove forced-color-adjust:none and let the user agent apply the forced palette."
          : "Use at least two system colors such as ButtonFace and ButtonText in the forced-colors rules.",
      line: sourceLine(source, "ButtonText"),
    },
    {
      id: "forced-real-border",
      title: "Visible button boundary",
      passed: realBorder,
      message: realBorder
        ? "Every button border side is at least 1px, visible, and uses a system color."
        : "Inside the forced-colors query, give the button a non-transparent border at least 1px wide using a system color.",
      line: sourceLine(source, "border:"),
    },
    {
      id: "forced-icon-fallback",
      title: "Visible icon fallback",
      passed: iconFallback,
      message: iconFallback
        ? "The forced-colors rule removes the background image and renders the icon with a system color."
        : "In forced colors, set .forced-icon background-image to none and its color to a system color.",
      line: sourceLine(source, ".forced-icon"),
    },
  ];
}

export async function validateExercise15to20(
  exerciseId: ExerciseId,
  document: Document,
  source: string,
): Promise<CheckResult[] | null> {
  switch (Number(exerciseId)) {
    case 15:
      return validateFormSemantics(document, source);
    case 16:
      return validateFormErrors(document, source);
    case 17:
      return validateLiveRegions(document, source);
    case 18:
      return validateFocusIndicator(document, source);
    case 19:
      return validateToolbar(document, source);
    case 20:
      return validateForcedColors(document, source);
    default:
      return null;
  }
}
