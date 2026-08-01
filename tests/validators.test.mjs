import assert from "node:assert/strict";
import test from "node:test";
import { JSDOM } from "jsdom";

const dom = new JSDOM("<!doctype html><html><body></body></html>", {
  pretendToBeVisual: true,
  url: "https://a11y-lab.test/",
});
const { window } = dom;
const nativeGetComputedStyle = window.getComputedStyle.bind(window);

function shorthandPart(shorthand, kind) {
  const tokens = shorthand.trim().split(/\s+/);
  if (kind === "width") {
    return tokens.find((token) => /^-?[\d.]+(?:px|em|rem)?$/i.test(token)) ?? "";
  }
  if (kind === "style") {
    return (
      tokens.find((token) =>
        /^(?:none|hidden|dotted|dashed|solid|double|groove|ridge|inset|outset)$/i.test(
          token,
        ),
      ) ?? ""
    );
  }
  return (
    tokens.find(
      (token) =>
        /^#|^rgba?\(|^[a-z]+$/i.test(token) &&
        !/^(?:none|hidden|dotted|dashed|solid|double|groove|ridge|inset|outset)$/i.test(
          token,
        ),
    ) ?? ""
  );
}

function expandedProperty(getPropertyValue, property) {
  const value = getPropertyValue(property);
  if (value) return value;

  const borderPart = property.match(
    /^border-(?:top|right|bottom|left)-(width|style|color)$/,
  );
  if (borderPart) {
    const border = getPropertyValue("border");
    if (border) return shorthandPart(border, borderPart[1]);
  }
  if (property === "background-color") {
    const background = getPropertyValue("background");
    if (background && !/gradient|url\(/i.test(background)) {
      return shorthandPart(background, "color");
    }
  }
  if (property === "list-style-type") {
    const listStyle = getPropertyValue("list-style");
    if (/\bnone\b/i.test(listStyle)) return "none";
  }
  return "";
}

function patchAuthoredStyleRules(ruleList) {
  for (const rule of ruleList) {
    if ("style" in rule) {
      const original = rule.style.getPropertyValue.bind(rule.style);
      Object.defineProperty(rule.style, "getPropertyValue", {
        configurable: true,
        value(property) {
          return expandedProperty(original, property);
        },
      });
    }
    if ("cssRules" in rule) patchAuthoredStyleRules(rule.cssRules);
  }
}

function authoredTopLevelProperty(element, property) {
  let value = "";
  for (const sheet of window.document.styleSheets) {
    for (const rule of sheet.cssRules) {
      if (rule.type !== window.CSSRule.STYLE_RULE) continue;
      try {
        if (element.matches(rule.selectorText)) {
          value = rule.style.getPropertyValue(property) || value;
        }
      } catch {
        // Invalid or unsupported selectors are irrelevant to these fixtures.
      }
    }
  }
  return value;
}

window.getComputedStyle = (element, pseudoElement) => {
  const style = nativeGetComputedStyle(element, pseudoElement);
  return new Proxy(style, {
    get(target, property) {
      if (typeof property !== "string") return Reflect.get(target, property);
      if (property === "opacity") return target.opacity || "1";
      if (property === "visibility") return target.visibility || "visible";
      if (property === "clip") {
        return target.clip || authoredTopLevelProperty(element, "clip");
      }
      if (property === "listStyleType") {
        return (
          authoredTopLevelProperty(element, "list-style-type") ||
          target.listStyleType
        );
      }

      const cssProperty = property.replace(
        /[A-Z]/g,
        (character) => `-${character.toLowerCase()}`,
      );
      const value = target.getPropertyValue(cssProperty);
      if (value) return value;

      if (property.startsWith("outline")) {
        const kind = property.slice("outline".length).toLowerCase();
        return shorthandPart(target.outline, kind);
      }
      const result = Reflect.get(target, property, target);
      return typeof result === "function" ? result.bind(target) : result;
    },
  });
};
window.matchMedia = (query) => {
  const normalized = query.toLowerCase();
  const minimumWidths = Array.from(
    normalized.matchAll(/\(\s*min-width\s*:\s*(-?[\d.]+)px\s*\)/g),
    (match) => Number(match[1]),
  );
  const maximumWidths = Array.from(
    normalized.matchAll(/\(\s*max-width\s*:\s*(-?[\d.]+)px\s*\)/g),
    (match) => Number(match[1]),
  );
  const viewportWidth = 1024;
  const matches =
    minimumWidths.every((width) => viewportWidth >= width) &&
    maximumWidths.every((width) => viewportWidth <= width);
  return {
    addEventListener() {},
    addListener() {},
    dispatchEvent() {
      return true;
    },
    matches,
    media: query,
    onchange: null,
    removeEventListener() {},
    removeListener() {},
  };
};

for (const key of [
  "CSSRule",
  "CSSStyleDeclaration",
  "DOMRect",
  "Element",
  "Event",
  "HTMLButtonElement",
  "HTMLElement",
  "HTMLInputElement",
  "KeyboardEvent",
  "MouseEvent",
  "MutationObserver",
  "Node",
  "NodeFilter",
  "Range",
]) {
  Object.defineProperty(globalThis, key, {
    configurable: true,
    value: window[key],
  });
}
Object.defineProperty(globalThis, "document", {
  configurable: true,
  value: window.document,
});
Object.defineProperty(globalThis, "getComputedStyle", {
  configurable: true,
  value: window.getComputedStyle.bind(window),
});
Object.defineProperty(globalThis, "navigator", {
  configurable: true,
  value: window.navigator,
});
Object.defineProperty(globalThis, "window", {
  configurable: true,
  value: window,
});

function isBoxSuppressed(element) {
  for (
    let candidate = element;
    candidate;
    candidate = candidate.parentElement
  ) {
    const style = window.getComputedStyle(candidate);
    if (
      candidate.hasAttribute("hidden") ||
      style.display === "none" ||
      style.visibility === "hidden" ||
      style.visibility === "collapse"
    ) {
      return true;
    }
  }
  return false;
}

function pixelValue(value) {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

function elementRect(element) {
  if (isBoxSuppressed(element)) return new window.DOMRect(0, 0, 0, 0);

  const style = window.getComputedStyle(element);
  const width =
    pixelValue(style.width) ||
    (element.matches("button, input, select, textarea") ? 160 : 100);
  const height =
    pixelValue(style.height) ||
    (element.matches("button, input, select, textarea") ? 44 : 20);
  return new window.DOMRect(0, 0, width, height);
}

Object.defineProperty(window.HTMLElement.prototype, "getBoundingClientRect", {
  configurable: true,
  value() {
    return elementRect(this);
  },
});
Object.defineProperty(window.HTMLElement.prototype, "getClientRects", {
  configurable: true,
  value() {
    const rect = elementRect(this);
    return rect.width > 0 && rect.height > 0 ? [rect] : [];
  },
});
Object.defineProperty(window.Range.prototype, "getBoundingClientRect", {
  configurable: true,
  value() {
    const node = this.commonAncestorContainer;
    const element =
      node.nodeType === window.Node.ELEMENT_NODE
        ? node
        : node.parentElement;
    return element ? elementRect(element) : new window.DOMRect();
  },
});
Object.defineProperty(window.Range.prototype, "getClientRects", {
  configurable: true,
  value() {
    const rect = this.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0 ? [rect] : [];
  },
});

const [
  { exercises },
  { installPreviewBehaviors },
  { runExerciseChecks },
  { validateExercise3to9 },
  { validateExercise10to14 },
  { validateExercise15to20 },
] = await Promise.all([
  import("../app/lib/exercises.ts"),
  import("../app/lib/preview-behaviors.ts"),
  import("../app/lib/validators.ts"),
  import("../app/lib/validators-3-9.ts"),
  import("../app/lib/validators-10-14.ts"),
  import("../app/lib/validators-15-20.ts"),
]);

function loadPreview(exerciseId, source) {
  window.document.open();
  window.document.write(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"></head><body>${source}</body></html>`,
  );
  window.document.close();
  for (const sheet of window.document.styleSheets) {
    patchAuthoredStyleRules(sheet.cssRules);
  }
  installPreviewBehaviors(exerciseId, window.document);
  return window.document;
}

async function validate(exerciseId, source) {
  const preview = loadPreview(exerciseId, source);
  if (exerciseId <= 2) {
    return runExerciseChecks(exerciseId, preview, source);
  }
  if (exerciseId <= 9) {
    return validateExercise3to9(exerciseId, preview, source);
  }
  if (exerciseId <= 14) {
    return validateExercise10to14(exerciseId, preview, source);
  }
  return validateExercise15to20(exerciseId, preview, source);
}

function failedChecks(checks) {
  return checks.filter((check) => !check.passed).map((check) => check.id);
}

test("all reference solutions pass their production validators", async () => {
  const failures = [];

  for (const exercise of exercises) {
    const checks = await validate(exercise.id, exercise.solutionCode);
    if (checks.length === 0) {
      failures.push(`${exercise.id}: validator returned no checks`);
      continue;
    }
    const failed = failedChecks(checks);
    if (failed.length > 0) {
      failures.push(
        `${exercise.id}: ${checks
          .filter(({ passed }) => !passed)
          .map(({ id, message }) => `${id} (${message})`)
          .join(", ")}`,
      );
    }
  }

  assert.deepEqual(failures, []);
});

test("every starter still presents at least one failing check", async () => {
  const unexpectedlyPassing = [];

  for (const exercise of exercises) {
    const checks = await validate(exercise.id, exercise.starterCode);
    if (checks.length === 0 || checks.every((check) => check.passed)) {
      unexpectedlyPassing.push(exercise.id);
    }
  }

  assert.deepEqual(unexpectedlyPassing, []);
});

test("disabled action buttons cannot satisfy exercise 4", async () => {
  const exercise = exercises.find(({ id }) => id === 4);
  assert.ok(exercise);
  const source = exercise.solutionCode.replace(
    /<button([^>]*)>Save changes<\/button>/,
    '<button$1 disabled>Save changes</button>',
  );
  const checks = await validate(4, source);

  assert.equal(
    checks.find(({ id }) => id === "action-buttons")?.passed,
    false,
  );
});

test("a one-link navigation cannot satisfy exercise 5", async () => {
  const source = `<style>.docs-nav ul { list-style: none; }</style>
    <nav class="docs-nav" aria-label="Documentation">
      <ul>
        <li><a href="/components" aria-current="page">Components</a></li>
      </ul>
    </nav>`;
  const checks = await validate(5, source);

  assert.equal(
    checks.find(({ id }) => id === "navigation-links")?.passed,
    false,
  );
});

test("exercise 11 requires the input to cover the full custom visual", async () => {
  const exercise = exercises.find(({ id }) => id === 11);
  assert.ok(exercise);
  const source = exercise.solutionCode.replace(
    "width: 100%; height: 100%",
    "width: 28px; height: 28px",
  );
  const checks = await validate(11, source);

  assert.equal(
    checks.find(({ id }) => id === "checkbox-touch-area")?.passed,
    false,
  );
});

test("exercise 12 requires the named, initially collapsed disclosure", async () => {
  const exercise = exercises.find(({ id }) => id === 12);
  assert.ok(exercise);
  const wrongName = exercise.solutionCode.replace(
    "Delivery details",
    "Shipping options",
  );
  const expanded = exercise.solutionCode
    .replace('aria-expanded="false"', 'aria-expanded="true"')
    .replace('id="disclosure-panel" hidden', 'id="disclosure-panel"');

  const wrongNameChecks = await validate(12, wrongName);
  const expandedChecks = await validate(12, expanded);

  assert.equal(
    wrongNameChecks.find(({ id }) => id === "disclosure-relationship")
      ?.passed,
    false,
  );
  assert.equal(
    expandedChecks.find(({ id }) => id === "disclosure-state")?.passed,
    false,
  );
});

test("exercise 13 requires all three accordion sections", async () => {
  const exercise = exercises.find(({ id }) => id === 13);
  assert.ok(exercise);
  const source = exercise.solutionCode.replace(
    /\s*<h2>\s*<button class="accordion-trigger"[^>]*aria-controls="answer-refunds">[\s\S]*?<\/div>/,
    "",
  );
  const checks = await validate(13, source);

  assert.equal(
    checks.find(({ id }) => id === "accordion-headings")?.passed,
    false,
  );
});

test("divs with form-like attributes cannot satisfy exercise 15", async () => {
  const source = `<div id="signup-form">
    <label for="full-name">Full name</label>
    <div id="full-name" autocomplete="name"></div>
    <label for="email-address">Email address</label>
    <div id="email-address" autocomplete="email"></div>
    <fieldset>
      <legend>Contact method</legend>
      <label for="contact-email">Email</label>
      <input id="contact-email" type="radio" name="contact-method">
      <label for="contact-phone">Phone</label>
      <input id="contact-phone" type="radio" name="contact-method">
    </fieldset>
  </div>`;
  const checks = await validate(15, source);

  assert.equal(
    checks.find(({ id }) => id === "explicit-form-labels")?.passed,
    false,
  );
  assert.equal(
    checks.find(({ id }) => id === "input-purpose")?.passed,
    false,
  );
});

test("hidden live regions cannot satisfy exercise 17", async () => {
  const exercise = exercises.find(({ id }) => id === 17);
  assert.ok(exercise);
  const source = exercise.solutionCode
    .replace(
      'id="status-message"',
      'id="status-message" hidden',
    )
    .replace(
      'id="alert-message"',
      'id="alert-message" aria-hidden="true"',
    );
  const checks = await validate(17, source);

  assert.equal(
    checks.find(({ id }) => id === "preexisting-live-regions")?.passed,
    false,
  );
});

test("form-like divs cannot satisfy exercise 16", async () => {
  const source = `<div id="profile-form">
    <label for="profile-name">Name</label>
    <div id="profile-name" aria-describedby="name-error"></div>
    <p id="name-error">Enter your name.</p>
    <label for="profile-email">Email</label>
    <div id="profile-email" aria-describedby="email-error"></div>
    <p id="email-error">Enter a valid email address.</p>
    <div id="error-summary" tabindex="-1"></div>
    <button type="submit">Save profile</button>
  </div>`;
  const checks = await validate(16, source);

  assert.equal(
    checks.find(({ id }) => id === "invalid-fields")?.passed,
    false,
  );
});

test("exercise 19 requires all four toolbar buttons", async () => {
  const exercise = exercises.find(({ id }) => id === 19);
  assert.ok(exercise);
  const source = exercise.solutionCode.replace(
    /\s*<button type="button" tabindex="-1" aria-label="Add link">↗<\/button>/,
    "",
  );
  const checks = await validate(19, source);

  assert.equal(
    checks.find(({ id }) => id === "toolbar-semantics")?.passed,
    false,
  );
});

test("inline forced-color opt-outs cannot satisfy exercise 20", async () => {
  const exercise = exercises.find(({ id }) => id === 20);
  assert.ok(exercise);
  const source = exercise.solutionCode.replace(
    'id="forced-colors-button"',
    'id="forced-colors-button" style="forced-color-adjust: none"',
  );
  const checks = await validate(20, source);

  assert.equal(
    checks.find(({ id }) => id === "forced-system-colors")?.passed,
    false,
  );
});

test("later overrides cannot neutralize the exercise 20 fallback", async () => {
  const exercise = exercises.find(({ id }) => id === 20);
  assert.ok(exercise);
  const source = `${exercise.solutionCode}
    <style>
      .demo .forced-action {
        border: 0;
        background: #155f58;
        color: white;
      }
      .demo .forced-icon {
        color: transparent;
        background-image: linear-gradient(#d8ff72, #ff7a59);
      }
    </style>`;
  const checks = await validate(20, source);

  for (const id of [
    "forced-system-colors",
    "forced-real-border",
    "forced-icon-fallback",
  ]) {
    assert.equal(
      checks.find((check) => check.id === id)?.passed,
      false,
      `${id} should reject a later normal-color override`,
    );
  }
});

test("an impossible forced-colors media branch cannot satisfy exercise 20", async () => {
  const exercise = exercises.find(({ id }) => id === 20);
  assert.ok(exercise);
  const source = exercise.solutionCode.replace(
    "@media (forced-colors: active)",
    "@media (forced-colors: active) and (max-width: -1px)",
  );
  const checks = await validate(20, source);

  assert.equal(
    checks.find(({ id }) => id === "forced-colors-query")?.passed,
    false,
  );
});
