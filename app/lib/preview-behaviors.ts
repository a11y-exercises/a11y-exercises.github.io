import type { ExerciseId } from "./exercises";

const INSTALLATION_DATA_KEY = "previewBehaviorsInstalled";

function focus(element: Element | null): void {
  const focusable = element as (Element & { focus?: () => void }) | null;
  focusable?.focus?.();
}

function setExpanded(
  trigger: Element,
  panel: Element,
  expanded: boolean,
): void {
  trigger.setAttribute("aria-expanded", String(expanded));
  panel.toggleAttribute("hidden", !expanded);
}

function toggleExpanded(trigger: Element, panel: Element): void {
  setExpanded(trigger, panel, trigger.getAttribute("aria-expanded") !== "true");
}

function installDisclosure(document: Document): void {
  const trigger = document.getElementById("disclosure-trigger");
  const panel = document.getElementById("disclosure-panel");

  if (!trigger || !panel) return;

  trigger.addEventListener("click", () => {
    toggleExpanded(trigger, panel);
  });
}

function installAccordion(document: Document): void {
  const triggers = Array.from(
    document.querySelectorAll(".accordion-trigger"),
  );

  for (const [index, trigger] of triggers.entries()) {
    trigger.addEventListener("click", () => {
      const panelId = trigger.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;
      if (panel) toggleExpanded(trigger, panel);
    });

    trigger.addEventListener("keydown", (event) => {
      const key = (event as Event & { key?: string }).key;
      if (key !== "ArrowDown" && key !== "ArrowUp") return;

      event.preventDefault();
      const offset = key === "ArrowDown" ? 1 : -1;
      const nextIndex = (index + offset + triggers.length) % triggers.length;
      focus(triggers[nextIndex] ?? null);
    });
  }
}

function installMenu(document: Document): void {
  const trigger = document.getElementById("services-trigger");
  const menu = document.getElementById("services-menu");

  if (!trigger || !menu) return;

  trigger.addEventListener("click", () => {
    toggleExpanded(trigger, menu);
  });

  document.addEventListener("keydown", (event) => {
    if (
      event.key !== "Escape" ||
      trigger.getAttribute("aria-expanded") !== "true"
    ) {
      return;
    }

    event.preventDefault();
    setExpanded(trigger, menu, false);
    focus(trigger);
  });
}

function setFieldError(
  field: Element,
  error: Element | null,
  message: string,
  valid: boolean,
): void {
  field.setAttribute("aria-invalid", String(!valid));

  if (!error) return;

  error.textContent = valid ? "" : message;
  error.toggleAttribute("hidden", valid);
}

function fieldValue(field: Element): string {
  const value = (field as Element & { value?: unknown }).value;
  return typeof value === "string" ? value.trim() : "";
}

function renderErrorSummary(
  document: Document,
  summary: Element,
  errors: Array<{ field: Element; message: string }>,
): void {
  const heading = document.createElement("strong");
  heading.textContent = "There is a problem";
  summary.replaceChildren(heading);

  if (errors.length > 0) {
    const list = document.createElement("ul");
    for (const { field, message } of errors) {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = `#${field.id}`;
      link.textContent = message;
      item.append(link);
      list.append(item);
    }
    summary.append(list);
  }

  summary.toggleAttribute("hidden", errors.length === 0);
}

function installFormValidation(document: Document): void {
  const form = document.getElementById("profile-form");
  const name =
    document.getElementById("name") ?? document.getElementById("profile-name");
  const email =
    document.getElementById("email") ?? document.getElementById("profile-email");
  const errorSummary = document.getElementById("error-summary");

  if (!form || !name || !email) return;

  const nameError = document.getElementById("name-error");
  const emailError = document.getElementById("email-error");

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const nameIsValid = fieldValue(name).length > 0;
    const emailIsValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
      fieldValue(email),
    );

    setFieldError(name, nameError, "Enter your name.", nameIsValid);
    setFieldError(
      email,
      emailError,
      "Enter a valid email address.",
      emailIsValid,
    );

    const formIsValid = nameIsValid && emailIsValid;
    if (!errorSummary) return;

    renderErrorSummary(document, errorSummary, [
      ...(!nameIsValid
        ? [{ field: name, message: "Enter your name." }]
        : []),
      ...(!emailIsValid
        ? [{ field: email, message: "Enter a valid email address." }]
        : []),
    ]);
    if (!formIsValid) focus(errorSummary);
  });
}

function observeRegion(
  document: Document,
  region: Element | null,
  dataKey: string,
): void {
  const MutationObserverConstructor = document.defaultView?.MutationObserver;
  if (!MutationObserverConstructor || !region) return;

  const observer = new MutationObserverConstructor(() => {
    document.documentElement.dataset[dataKey] = "true";
  });

  observer.observe(region, {
    characterData: true,
    childList: true,
    subtree: true,
  });
}

function installLiveRegions(document: Document): void {
  const root = document.documentElement;
  const saveTrigger = document.getElementById("save-status");
  const statusRegion = document.getElementById("status-message");
  const deleteTrigger = document.getElementById("delete-alert");
  const alertRegion = document.getElementById("alert-message");

  root.dataset.previewStatusRegionAtLoad = String(Boolean(statusRegion));
  root.dataset.previewAlertRegionAtLoad = String(Boolean(alertRegion));
  root.dataset.previewStatusRegionMutated = "false";
  root.dataset.previewAlertRegionMutated = "false";

  observeRegion(
    document,
    statusRegion,
    "previewStatusRegionMutated",
  );
  observeRegion(document, alertRegion, "previewAlertRegionMutated");

  saveTrigger?.addEventListener("click", () => {
    if (statusRegion) statusRegion.textContent = "Changes saved.";
  });

  deleteTrigger?.addEventListener("click", () => {
    if (alertRegion) alertRegion.textContent = "Item deleted.";
  });
}

function closestElement(
  target: EventTarget | null,
  selector: string,
): Element | null {
  const candidate = target as (EventTarget & {
    closest?: (value: string) => Element | null;
  }) | null;
  return candidate?.closest?.(selector) ?? null;
}

function installToolbar(document: Document): void {
  const toolbar = document.getElementById("format-toolbar");
  if (!toolbar) return;

  const itemSelector =
    'button:not([disabled]), [role="button"]:not([aria-disabled="true"])';
  const items = Array.from(toolbar.querySelectorAll(itemSelector));
  if (items.length === 0) return;

  toolbar.addEventListener("keydown", (event) => {
    const current = closestElement(event.target, itemSelector);
    const index = current ? items.indexOf(current) : -1;
    if (index < 0) return;

    let nextIndex: number;
    switch (event.key) {
      case "ArrowRight":
        nextIndex = (index + 1) % items.length;
        break;
      case "ArrowLeft":
        nextIndex = (index - 1 + items.length) % items.length;
        break;
      case "Home":
        nextIndex = 0;
        break;
      case "End":
        nextIndex = items.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    for (const [itemIndex, item] of items.entries()) {
      item.setAttribute("tabindex", itemIndex === nextIndex ? "0" : "-1");
    }
    focus(items[nextIndex] ?? null);
  });
}

export function installPreviewBehaviors(
  exerciseId: ExerciseId,
  document: Document,
): void {
  const installationId = String(exerciseId);
  const root = document.documentElement;

  if (root.dataset[INSTALLATION_DATA_KEY] === installationId) return;
  root.dataset[INSTALLATION_DATA_KEY] = installationId;

  switch (Number(exerciseId)) {
    case 12:
      installDisclosure(document);
      break;
    case 13:
      installAccordion(document);
      break;
    case 14:
      installMenu(document);
      break;
    case 16:
      installFormValidation(document);
      break;
    case 17:
      installLiveRegions(document);
      break;
    case 19:
      installToolbar(document);
      break;
  }
}
