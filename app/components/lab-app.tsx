"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CodeEditor } from "./code-editor";
import {
  exercises,
  getExercise,
  type ExerciseId,
} from "../lib/exercises";
import { installPreviewBehaviors } from "../lib/preview-behaviors";
import type { CheckResult } from "../lib/validators";

/** The axe API as it appears on the audit frame's window. */
type FrameAxe = { run: typeof import("axe-core").run };

type Theme = "light" | "dark";
type ToolBusy = "checks" | "reader" | "axe" | null;
type ModalKind = "solution" | "reader" | "axe" | null;

interface ProgressState {
  completed: ExerciseId[];
  skipped: ExerciseId[];
}

interface AuditNode {
  html: string;
  target: Array<string | string[]>;
  failureSummary?: string;
}

interface AuditFinding {
  id: string;
  help: string;
  helpUrl: string;
  impact?: string | null;
  nodes: AuditNode[];
}

interface AuditSummary {
  violations: AuditFinding[];
  incomplete: AuditFinding[];
}

const storagePrefix = "a11y-lab:v5";
const initialDrafts = Object.fromEntries(
  exercises.map((exercise) => [exercise.id, exercise.starterCode]),
) as Record<ExerciseId, string>;
const emptyProgress: ProgressState = { completed: [], skipped: [] };

function validExerciseIds(value: unknown): ExerciseId[] {
  if (!Array.isArray(value)) return [];
  return Array.from(
    new Set(
      value.filter(
        (candidate): candidate is ExerciseId =>
          typeof candidate === "number" &&
          exercises.some((exercise) => exercise.id === candidate),
      ),
    ),
  );
}

/**
 * Every exercise has its own crawlable URL; exercise 1 also lives at "/".
 * The trailing slash matches the exported directory layout, so static hosts
 * serve it without a redirect.
 */
function exercisePath(exerciseId: ExerciseId) {
  return `/exercise/${exerciseId}/`;
}

function isExerciseId(value: number): value is ExerciseId {
  return exercises.some((exercise) => exercise.id === value);
}

/**
 * Read the exercise from the address bar, falling back to the id the route was
 * rendered with. `#exercise=N` is the URL shape this app used before the
 * per-exercise routes existed, kept so old links keep working.
 */
function parseExerciseFromLocation(fallback: ExerciseId): ExerciseId {
  if (typeof window === "undefined") return fallback;

  const fromPath = Number(window.location.pathname.match(/\/exercise\/(\d+)/)?.[1]);
  if (isExerciseId(fromPath)) return fromPath;

  const legacy = Number(
    new URLSearchParams(window.location.hash.replace(/^#/, "")).get("exercise"),
  );
  return isExerciseId(legacy) ? legacy : fallback;
}

function pushExercisePath(exerciseId: ExerciseId) {
  window.history.pushState(null, "", exercisePath(exerciseId));
}

function previewDocument(source: string): string {
  const safeSource = source
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<base\b[^>]*>/gi, "")
    .replace(/<meta\b[^>]*http-equiv[^>]*>/gi, "")
    .replace(/\son[a-z]+\s*=\s*(?:(["'])[\s\S]*?\1|[^\s>]+)/gi, "");

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta
      http-equiv="Content-Security-Policy"
      content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <style>
      * { box-sizing: border-box; }
    </style>
  </head>
  <body>${safeSource}</body>
</html>`;
}

async function createOffscreenPreview(
  html: string,
  options: {
    allowScripts?: boolean;
    height?: number;
    title: string;
    width?: number;
  },
): Promise<{ frame: HTMLIFrameElement; document: Document }> {
  const frame = window.document.createElement("iframe");
  frame.title = options.title;
  frame.tabIndex = -1;
  frame.setAttribute("aria-hidden", "true");
  frame.setAttribute(
    "sandbox",
    options.allowScripts
      ? "allow-same-origin allow-scripts"
      : "allow-same-origin",
  );
  frame.style.cssText =
    `position:fixed;left:-10000px;top:0;width:${options.width ?? 800}px;` +
    `height:${options.height ?? 600}px;border:0;pointer-events:none;`;
  frame.srcdoc = html;

  await new Promise<void>((resolve, reject) => {
    const timeout = window.setTimeout(() => {
      frame.remove();
      reject(new Error("The validation preview did not load."));
    }, 5000);

    frame.addEventListener(
      "load",
      () => {
        window.clearTimeout(timeout);
        resolve();
      },
      { once: true },
    );
    window.document.body.append(frame);
  });

  const frameDocument = frame.contentDocument;
  if (!frameDocument) {
    frame.remove();
    throw new Error("The validation preview is unavailable.");
  }

  return { frame, document: frameDocument };
}

async function createValidationPreview(
  source: string,
  exerciseId: ExerciseId,
): Promise<{ frame: HTMLIFrameElement; document: Document }> {
  const preview = await createOffscreenPreview(previewDocument(source), {
    title: "Temporary exercise validation preview",
  });

  installPreviewBehaviors(exerciseId, preview.document);
  await new Promise<void>((resolve) => {
    window.requestAnimationFrame(() => resolve());
  });

  return preview;
}

async function createAxePreview(
  sourceDocument: Document,
  axeSource: string,
): Promise<{ frame: HTMLIFrameElement; document: Document }> {
  const root = sourceDocument.documentElement.cloneNode(true) as HTMLElement;
  root
    .querySelectorAll("script, iframe, object, embed")
    .forEach((element) => element.remove());
  root.querySelectorAll("*").forEach((element) => {
    for (const attribute of Array.from(element.attributes)) {
      if (attribute.name.toLowerCase().startsWith("on")) {
        element.removeAttribute(attribute.name);
      }
    }
  });
  const policy = root.querySelector(
    'meta[http-equiv="Content-Security-Policy"]',
  );
  policy?.setAttribute(
    "content",
    "default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:; script-src 'unsafe-inline'",
  );

  const sourceFrame = sourceDocument.defaultView?.frameElement;
  const sourceRect = sourceFrame?.getBoundingClientRect();
  const preview = await createOffscreenPreview(
    `<!doctype html>${root.outerHTML}`,
    {
      allowScripts: true,
      height: Math.max(sourceRect?.height ?? 600, 1),
      title: "Temporary axe audit preview",
      width: Math.max(sourceRect?.width ?? 800, 1),
    },
  );
  const script = preview.document.createElement("script");
  script.textContent = axeSource;
  preview.document.head.append(script);
  return preview;
}

function progressLabel(
  id: ExerciseId,
  progress: ProgressState,
): "done" | "skipped" | "open" {
  if (progress.completed.includes(id)) return "done";
  if (progress.skipped.includes(id)) return "skipped";
  return "open";
}

function impactLabel(impact?: string | null) {
  const labels: Record<string, string> = {
    critical: "critical",
    serious: "serious",
    moderate: "moderate",
    minor: "minor",
  };
  return impact ? labels[impact] ?? impact : "not rated";
}

interface LabAppProps {
  /** Exercise this route was prerendered for. */
  initialExerciseId?: ExerciseId;
}

export function LabApp({ initialExerciseId = 1 }: LabAppProps) {
  const [currentId, setCurrentId] = useState<ExerciseId>(initialExerciseId);
  const [drafts, setDrafts] =
    useState<Record<ExerciseId, string>>(initialDrafts);
  const [previewCode, setPreviewCode] = useState("");
  const [previewExerciseId, setPreviewExerciseId] =
    useState<ExerciseId>(initialExerciseId);
  const [previewReady, setPreviewReady] = useState(false);
  const [progress, setProgress] =
    useState<ProgressState>(emptyProgress);
  const [checks, setChecks] = useState<CheckResult[] | null>(null);
  const [theme, setTheme] = useState<Theme>("light");
  const [hydrated, setHydrated] = useState(false);
  const [busy, setBusy] = useState<ToolBusy>(null);
  const [modal, setModal] = useState<ModalKind>(null);
  const [readerLog, setReaderLog] = useState<string[]>([]);
  const [audit, setAudit] = useState<AuditSummary | null>(null);
  const [toolError, setToolError] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const [focusLine, setFocusLine] = useState<
    { line: number; request: number } | undefined
  >();

  const iframeRef = useRef<HTMLIFrameElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const exerciseTitleRef = useRef<HTMLHeadingElement>(null);
  const resultsHeadingRef = useRef<HTMLHeadingElement>(null);
  const pendingNavigationFocusRef = useRef(false);
  const operationVersionRef = useRef(0);
  const operationActiveRef = useRef(false);

  const exercise = getExercise(currentId);
  const code = drafts[currentId];
  const dirty = code !== exercise.starterCode;
  const completedCount = progress.completed.length;
  const checkPassed = Boolean(checks?.every((check) => check.passed));
  const previewIsCurrent =
    previewReady &&
    previewExerciseId === currentId &&
    previewCode === code;
  const previewHtml = useMemo(
    () => previewDocument(previewCode),
    [previewCode],
  );

  useEffect(() => {
    const syncFromLocation = (moveFocus = false) => {
      operationVersionRef.current += 1;
      if (moveFocus) pendingNavigationFocusRef.current = true;
      setCurrentId(parseExerciseFromLocation(initialExerciseId));
    };
    const handlePopState = () => syncFromLocation(true);
    const timeout = window.setTimeout(() => {
      const storedDrafts = { ...initialDrafts };
      for (const item of exercises) {
        const saved = localStorage.getItem(
          `${storagePrefix}:exercise:${item.id}`,
        );
        if (saved !== null) storedDrafts[item.id] = saved;
      }
      operationVersionRef.current += 1;
      setDrafts(storedDrafts);

      try {
        const savedProgress = localStorage.getItem(`${storagePrefix}:progress`);
        if (savedProgress) {
          const parsed = JSON.parse(savedProgress) as ProgressState;
          const completed = validExerciseIds(parsed.completed);
          setProgress({
            completed,
            skipped: validExerciseIds(parsed.skipped).filter(
              (id) => !completed.includes(id),
            ),
          });
        }
      } catch {
        setProgress(emptyProgress);
      }

      const savedTheme = localStorage.getItem(
        `${storagePrefix}:theme`,
      ) as Theme | null;
      if (savedTheme === "light" || savedTheme === "dark") {
        setTheme(savedTheme);
      } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
        setTheme("dark");
      }

      syncFromLocation();
      setHydrated(true);
    }, 0);

    // Send legacy "#exercise=N" links to the real URL without adding history.
    const legacy = parseExerciseFromLocation(initialExerciseId);
    if (window.location.hash.includes("exercise=")) {
      window.history.replaceState(null, "", exercisePath(legacy));
    }
    window.addEventListener("popstate", handlePopState);

    return () => {
      window.clearTimeout(timeout);
      window.removeEventListener("popstate", handlePopState);
    };
  }, [initialExerciseId]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    if (hydrated) {
      localStorage.setItem(`${storagePrefix}:theme`, theme);
    }
  }, [hydrated, theme]);

  useEffect(() => {
    if (previewCode === code && previewExerciseId === currentId) return;
    const timeout = window.setTimeout(() => {
      setPreviewReady(false);
      setPreviewCode(code);
      setPreviewExerciseId(currentId);
    }, 220);
    return () => window.clearTimeout(timeout);
  }, [code, currentId, previewCode, previewExerciseId]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setChecks(null);
      setAudit(null);
      setReaderLog([]);
      setToolError("");
      setAnnouncement("");
      setModal(null);
    }, 0);
    return () => window.clearTimeout(timeout);
  }, [currentId]);

  useEffect(() => {
    document.title = `${exercise.title} — A11y Lab`;
    const moveFocus = pendingNavigationFocusRef.current;
    pendingNavigationFocusRef.current = false;
    const animationFrame = window.requestAnimationFrame(() => {
      document
        .querySelector('.exercise-link[aria-current="step"]')
        ?.scrollIntoView({ block: "nearest", inline: "nearest" });
      if (moveFocus) exerciseTitleRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(animationFrame);
  }, [currentId, exercise.title]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (modal && !dialog.open) dialog.showModal();
    if (!modal && dialog.open) dialog.close();
  }, [modal]);

  const saveProgress = useCallback((next: ProgressState) => {
    setProgress(next);
    localStorage.setItem(`${storagePrefix}:progress`, JSON.stringify(next));
  }, []);

  const navigate = useCallback((id: ExerciseId) => {
    operationVersionRef.current += 1;
    pendingNavigationFocusRef.current = true;
    setCurrentId(id);
    pushExercisePath(id);
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  }, []);

  const handleCodeChange = useCallback(
    (value: string) => {
      operationVersionRef.current += 1;
      setDrafts((current) => ({ ...current, [currentId]: value }));
      localStorage.setItem(
        `${storagePrefix}:exercise:${currentId}`,
        value,
      );
      setChecks(null);
      setAnnouncement("");
    },
    [currentId],
  );

  const runChecks = useCallback(async () => {
    if (operationActiveRef.current) return;

    operationActiveRef.current = true;
    setBusy("checks");
    const operationVersion = operationVersionRef.current;
    let validationFrame: HTMLIFrameElement | null = null;

    try {
      const validationPreview = await createValidationPreview(code, currentId);
      validationFrame = validationPreview.frame;
      const { runExerciseChecks } = await import("../lib/validators");
      const nextChecks = await runExerciseChecks(
        currentId,
        validationPreview.document,
        code,
      );

      if (operationVersion !== operationVersionRef.current) return;

      const passed = nextChecks.every((check) => check.passed);
      setChecks(nextChecks);

      if (passed && !progress.completed.includes(currentId)) {
        saveProgress({
          completed: [...progress.completed, currentId],
          skipped: progress.skipped.filter((id) => id !== currentId),
        });
      }

      const passedCount = nextChecks.filter((check) => check.passed).length;
      setAnnouncement(
        passed
          ? `Exercise complete. Passed ${passedCount} of ${nextChecks.length} checks.`
          : `Passed ${passedCount} of ${nextChecks.length} checks.`,
      );
      window.requestAnimationFrame(() => {
        if (operationVersion === operationVersionRef.current) {
          resultsHeadingRef.current?.focus();
        }
      });
    } catch {
      if (operationVersion !== operationVersionRef.current) return;
      setChecks([
        {
          id: "checks-unavailable",
          title: "Checks unavailable",
          passed: false,
          message:
            "The checks could not inspect this preview. Try again after the preview updates.",
        },
      ]);
      setAnnouncement("The exercise checks could not run.");
    } finally {
      validationFrame?.remove();
      operationActiveRef.current = false;
      setBusy(null);
    }
  }, [
    code,
    currentId,
    progress.completed,
    progress.skipped,
    saveProgress,
  ]);

  const resetExercise = useCallback(() => {
    if (
      dirty &&
      !window.confirm(
        "Reset to the starter code? Your changes to this exercise will be lost.",
      )
    ) {
      return;
    }
    operationVersionRef.current += 1;
    setDrafts((current) => ({
      ...current,
      [currentId]: exercise.starterCode,
    }));
    localStorage.removeItem(`${storagePrefix}:exercise:${currentId}`);
    setChecks(null);
    setAnnouncement("Starter code restored.");
  }, [currentId, dirty, exercise.starterCode]);

  const skipExercise = useCallback(() => {
    const skipped = progress.skipped.includes(currentId)
      ? progress.skipped
      : [...progress.skipped, currentId];
    saveProgress({ ...progress, skipped });
    if (currentId < exercises.length) {
      navigate((currentId + 1) as ExerciseId);
    }
  }, [currentId, navigate, progress, saveProgress]);

  const runReaderSimulation = useCallback(async () => {
    const document = iframeRef.current?.contentDocument;
    const frameWindow = iframeRef.current?.contentWindow;
    if (
      !document ||
      !frameWindow ||
      !previewIsCurrent ||
      operationActiveRef.current
    ) {
      return;
    }

    operationActiveRef.current = true;
    setBusy("reader");
    setToolError("");
    const operationVersion = operationVersionRef.current;
    let started = false;

    try {
      const { virtual } = await import(
        "@guidepup/virtual-screen-reader/browser.js"
      );
      await virtual.start({
        container: document.body,
        displayCursor: false,
        window: frameWindow,
      });
      started = true;

      for (let step = 0; step < 100; step += 1) {
        await virtual.next();
        if ((await virtual.lastSpokenPhrase()) === "end of document") break;
      }

      const log = (await virtual.spokenPhraseLog()).filter(Boolean);
      if (operationVersion === operationVersionRef.current) {
        setReaderLog(log);
        setModal("reader");
      }
    } catch {
      if (operationVersion === operationVersionRef.current) {
        setReaderLog([]);
        setToolError(
          "The simulator could not read this markup. Change the code and try again.",
        );
        setModal("reader");
      }
    } finally {
      if (started) {
        try {
          const { virtual } = await import(
            "@guidepup/virtual-screen-reader/browser.js"
          );
          await virtual.stop();
        } catch {
          // The simulation result is still useful if teardown fails.
        }
      }
      operationActiveRef.current = false;
      setBusy(null);
    }
  }, [previewIsCurrent]);

  const runAxeAudit = useCallback(async () => {
    const frame = iframeRef.current;
    const frameDocument = frame?.contentDocument;
    if (
      !frame ||
      !frameDocument ||
      !previewIsCurrent ||
      operationActiveRef.current
    ) {
      return;
    }

    operationActiveRef.current = true;
    setBusy("axe");
    setToolError("");
    const operationVersion = operationVersionRef.current;
    let auditFrame: HTMLIFrameElement | null = null;

    try {
      // Not `axe.source`: that string comes from Function.prototype.toString(),
      // and the production minifier rewrites references inside axe's IIFE to
      // module-scope names, so re-evaluating the text in the audit frame throws
      // "t is not defined". Loading the shipped bundle as raw text keeps it
      // self-contained. Works in dev too, where axe is served unminified.
      const { default: axeSource } = await import("axe-core/axe.min.js?raw");
      const auditPreview = await createAxePreview(frameDocument, axeSource);
      auditFrame = auditPreview.frame;
      const frameAxe = (
        auditPreview.frame.contentWindow as
          | (Window & { axe?: FrameAxe })
          | null
      )?.axe;
      if (!frameAxe) {
        throw new Error("The audit engine did not load.");
      }

      const result = await frameAxe.run(auditPreview.document.documentElement, {
        runOnly: { type: "rule", values: exercise.axeRules },
        resultTypes: ["violations", "incomplete"],
        iframes: false,
        preload: false,
      });
      if (operationVersion === operationVersionRef.current) {
        setAudit({
          violations: result.violations as AuditFinding[],
          incomplete: result.incomplete as AuditFinding[],
        });
        setModal("axe");
      }
    } catch (error) {
      if (operationVersion === operationVersionRef.current) {
        setAudit(null);
        const detail =
          error instanceof Error && error.message ? ` ${error.message}` : "";
        setToolError(
          `axe-core could not complete the preview audit.${detail}`,
        );
        setModal("axe");
      }
    } finally {
      auditFrame?.remove();
      operationActiveRef.current = false;
      setBusy(null);
    }
  }, [exercise.axeRules, previewIsCurrent]);

  const speakReaderLog = useCallback(() => {
    if (!readerLog.length || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(readerLog.join(". "));
    utterance.lang = "en-US";
    utterance.rate = 0.95;
    window.speechSynthesis.speak(utterance);
  }, [readerLog]);

  const closeModal = useCallback(() => {
    window.speechSynthesis?.cancel();
    setModal(null);
  }, []);

  const openSolution = useCallback(() => {
    setToolError("");
    setModal("solution");
  }, []);

  const jumpToLine = useCallback((line?: number) => {
    if (!line) return;
    setFocusLine((current) => ({
      line,
      request: (current?.request ?? 0) + 1,
    }));
  }, []);

  const handlePreviewLoad = useCallback(() => {
    const document = iframeRef.current?.contentDocument;
    if (!document) return;
    installPreviewBehaviors(previewExerciseId, document);
    setPreviewReady(true);
  }, [previewExerciseId]);

  return (
    <div className="lab-shell">
      <a className="skip-link" href="#main-content">
        Skip to exercise
      </a>
      <header className="topbar">
        {/* Plain anchor on purpose: the click handler switches exercises in
            place, and next/link would remount the workspace. The href stays a
            real URL so it is crawlable and opens in a new tab as expected. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a
          className="brand"
          href="/"
          aria-label="Accessibility Exercises — go to the first exercise"
          onClick={(event) => {
            if (
              event.button !== 0 ||
              event.metaKey ||
              event.ctrlKey ||
              event.shiftKey ||
              event.altKey
            ) {
              return;
            }
            event.preventDefault();
            navigate(1);
          }}
        >
          <span className="brand-mark" aria-hidden="true">
            A
          </span>
          <span>
            <strong>A11y Lab</strong>
            <small>learn by doing</small>
          </span>
        </a>

        <div className="topbar-actions">
          <label className="mobile-exercise-picker">
            <span className="sr-only">Current exercise</span>
            <select
              value={currentId}
              onChange={(event) =>
                navigate(Number(event.target.value) as ExerciseId)
              }
            >
              {exercises.map((item) => {
                const status = progressLabel(item.id, progress);
                return (
                  <option value={item.id} key={item.id}>
                    Exercise {item.id}: {item.title}
                    {status === "done"
                      ? " — completed"
                      : status === "skipped"
                        ? " — skipped"
                        : ""}
                  </option>
                );
              })}
            </select>
          </label>

          <div
            className="progress-meter"
            role="progressbar"
            aria-label="Course progress"
            aria-valuemin={0}
            aria-valuemax={exercises.length}
            aria-valuenow={completedCount}
            aria-valuetext={`Completed ${completedCount} of ${exercises.length} exercises`}
          >
            <span>
              {completedCount}/{exercises.length}
            </span>
            <span className="progress-track" aria-hidden="true">
              <span
                style={{
                  width: `${(completedCount / exercises.length) * 100}%`,
                }}
              />
            </span>
          </div>


          <button
            className="icon-button"
            type="button"
            aria-label="Dark theme"
            aria-pressed={theme === "dark"}
            onClick={() =>
              setTheme((current) => (current === "light" ? "dark" : "light"))
            }
          >
            <span aria-hidden="true">{theme === "light" ? "◐" : "☀"}</span>
          </button>
        </div>
      </header>

      <div className="course-layout">
        <aside className="course-sidebar">
          <div className="sidebar-heading">
            <span>{exercises.length} exercises</span>
            <strong>Accessibility foundations</strong>
          </div>
          <nav aria-label="Course exercises">
            <ol className="exercise-list">
              {exercises.map((item) => {
                const status = progressLabel(item.id, progress);
                return (
                  <li key={item.id}>
                    <a
                      href={exercisePath(item.id)}
                      className={`exercise-link ${status}`}
                      aria-current={item.id === currentId ? "step" : undefined}
                      onClick={(event) => {
                        if (
                          event.button !== 0 ||
                          event.metaKey ||
                          event.ctrlKey ||
                          event.shiftKey ||
                          event.altKey
                        ) {
                          return;
                        }
                        event.preventDefault();
                        navigate(item.id);
                      }}
                    >
                      <span className="exercise-number" aria-hidden="true">
                        {status === "done"
                          ? "✓"
                          : status === "skipped"
                            ? "–"
                            : String(item.id).padStart(2, "0")}
                      </span>
                      <span>
                        <strong>{item.title}</strong>
                        <small>
                          {status === "done"
                            ? "Completed"
                            : status === "skipped"
                              ? "Skipped"
                              : item.chapter}
                        </small>
                      </span>
                    </a>
                  </li>
                );
              })}
            </ol>
          </nav>
          <div className="sidebar-note">
            <span aria-hidden="true">⌘</span>
            <p>
              <strong>Quick check</strong>
              <br />
              Ctrl/Cmd + Enter
            </p>
          </div>
        </aside>

        <main className="workspace" id="main-content" tabIndex={-1}>
          <section className="exercise-intro" aria-labelledby="exercise-title">
            <div>
              <p className="kicker">{exercise.chapter}</p>
              <h1 id="exercise-title" ref={exerciseTitleRef} tabIndex={-1}>
                {exercise.title}
              </h1>
              <p className="exercise-summary">{exercise.summary}</p>
            </div>
            <div className="task-card">
              <p className="task-label">What to do</p>
              <ol>
                {exercise.instructions.map((instruction) => (
                  <li key={instruction}>{instruction}</li>
                ))}
              </ol>
            </div>
          </section>

          <section className="workbench" aria-label="Workspace">
            <div className="panel editor-panel">
              <div className="panel-bar">
                <div className="file-tab">
                  <span className="file-icon" aria-hidden="true">
                    &lt;/&gt;
                  </span>
                  <span>/index.html</span>
                  {dirty && (
                    <>
                      <span className="dirty-dot" aria-hidden="true" />
                      <span className="sr-only">Modified</span>
                    </>
                  )}
                </div>
                <button
                  className="text-button"
                  type="button"
                  disabled={!dirty}
                  onClick={resetExercise}
                >
                  Reset code
                </button>
              </div>
              <CodeEditor
                value={code}
                label={`HTML editor, exercise ${currentId}`}
                theme={theme}
                onChange={handleCodeChange}
                onRun={runChecks}
                focusLine={focusLine}
              />
            </div>

            <div className="panel preview-panel">
              <div className="panel-bar">
                <div>
                  <span className="status-dot" aria-hidden="true" />
                  <span>Preview</span>
                </div>
                <span className="preview-status">
                  {previewIsCurrent ? "up to date" : "updating…"}
                </span>
              </div>
              <iframe
                key={previewExerciseId}
                ref={iframeRef}
                className="preview-frame"
                title={`Editable preview for exercise ${previewExerciseId}; it may contain intentional accessibility issues`}
                sandbox="allow-same-origin"
                srcDoc={previewHtml}
                onLoad={handlePreviewLoad}
              />
            </div>
          </section>

          <section className="action-strip" aria-label="Actions">
            <button
              className="button primary-button"
              type="button"
              disabled={!previewIsCurrent || busy !== null}
              onClick={runChecks}
            >
              {busy === "checks" ? "Checking…" : "Check solution"}
              <span aria-hidden="true">↵</span>
            </button>
            <button
              className="button secondary-button"
              type="button"
              disabled={!previewIsCurrent || busy !== null}
              onClick={runReaderSimulation}
            >
              {busy === "reader" ? "Reading…" : "What will a screen reader say?"}
            </button>
            <button
              className="button secondary-button"
              type="button"
              disabled={!previewIsCurrent || busy !== null}
              onClick={runAxeAudit}
            >
              {busy === "axe" ? "Checking…" : "Run axe"}
            </button>
          </section>

          <section
            className={`results-panel ${checkPassed ? "success" : ""}`}
            aria-labelledby="results-title"
            aria-busy={busy === "checks"}
          >
            <div className="results-heading">
              <div>
                <p className="kicker">Result</p>
                <h2 id="results-title" ref={resultsHeadingRef} tabIndex={-1}>
                  {checks === null
                    ? "Run the checks"
                    : checkPassed
                      ? "Exercise complete"
                      : `Passed ${checks.filter((item) => item.passed).length} of ${checks.length}`}
                </h2>
              </div>
              {checks !== null && (
                <span className="result-score">
                  {checks.filter((item) => item.passed).length}/{checks.length}
                </span>
              )}
            </div>

            <p className="sr-only" aria-live="polite">
              {announcement}
            </p>

            {checks === null ? (
              <div className="empty-result">
                <span aria-hidden="true">↳</span>
                <p>
                  Edit the HTML and select “Check solution”. The preview
                  updates automatically.
                </p>
              </div>
            ) : (
              <ul className="check-list" role="list">
                {checks.map((check) => (
                  <li
                    className={check.passed ? "check-pass" : "check-fail"}
                    key={check.id}
                  >
                    <span className="check-icon" aria-hidden="true">
                      {check.passed ? "✓" : "×"}
                    </span>
                    <div>
                      <strong>{check.title}</strong>
                      <p>{check.message}</p>
                    </div>
                    {!check.passed && check.line && (
                      <button
                        className="line-button"
                        type="button"
                        onClick={() => jumpToLine(check.line)}
                      >
                        Line {check.line}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}

            <div className="result-actions">
              {!checkPassed && currentId < exercises.length && (
                <button
                  className="text-button"
                  type="button"
                  onClick={skipExercise}
                >
                  Skip
                </button>
              )}
              {checkPassed && currentId < exercises.length && (
                <button
                  className="button primary-button compact"
                  type="button"
                  onClick={() => navigate((currentId + 1) as ExerciseId)}
                >
                  Next exercise →
                </button>
              )}
            </div>
          </section>

          <details className="stuck-panel" key={currentId}>
            <summary>If you are stuck</summary>
            <div className="stuck-content">
              <p>{exercise.hint}</p>
              <h2>Read the exact rule or pattern</h2>
              <ul>
                {exercise.resources.map((resource) => (
                  <li key={resource.url}>
                    <a href={resource.url} target="_blank" rel="noreferrer">
                      {resource.title} ↗
                    </a>
                  </li>
                ))}
              </ul>
              <button
                className="text-button"
                type="button"
                disabled={busy !== null}
                onClick={openSolution}
              >
                Show a possible solution
              </button>
            </div>
          </details>

          <footer className="workspace-footer">
            <button
              className="text-button"
              type="button"
              disabled={currentId === 1}
              onClick={() => navigate((currentId - 1) as ExerciseId)}
            >
              ← Back
            </button>
            <span>
              Exercise {currentId} of {exercises.length}
            </span>
            <button
              className="text-button"
              type="button"
              disabled={currentId === exercises.length}
              onClick={() => navigate((currentId + 1) as ExerciseId)}
            >
              Next →
            </button>
          </footer>
        </main>
      </div>

      <footer className="site-footer">
        <p>
          Twenty exercises in web accessibility — WCAG 2.1 AA, WAI-ARIA and
          semantic HTML.
        </p>
        <p>
          <a href="https://github.com/a11y-exercises/a11y-exercises.github.io">
            Source on GitHub
          </a>
          <span aria-hidden="true"> · </span>
          <a href="https://github.com/a11y-exercises/a11y-exercises.github.io/blob/main/LICENSE">
            MIT licence
          </a>
        </p>
      </footer>

      <dialog
        className="tool-dialog"
        ref={dialogRef}
        onClose={closeModal}
        aria-labelledby="dialog-title"
      >
        <div className="dialog-topbar">
          <div>
            <p className="kicker">
              {modal === "solution"
                ? "One possible answer"
                : modal === "reader"
                  ? "Guidepup"
                  : "axe-core"}
            </p>
            <h2 id="dialog-title">
              {modal === "solution"
                ? "Compare with a solution"
                : modal === "reader"
                  ? "Screen reader simulation"
                  : "Automated audit"}
            </h2>
          </div>
          <button
            className="icon-button dialog-close"
            type="button"
            aria-label="Close"
            onClick={closeModal}
            autoFocus
          >
            ×
          </button>
        </div>

        {modal === "solution" && (
          <>
            <p className="dialog-note">
              This is not the only correct answer. What matters is that the
              markup passes the checks and preserves its meaning.
            </p>
            <div className="solution-grid">
              <section>
                <h3>Your code</h3>
                <pre>
                  <code>{code}</code>
                </pre>
              </section>
              <section>
                <h3>Possible solution</h3>
                <pre>
                  <code>{exercise.solutionCode}</code>
                </pre>
              </section>
            </div>
          </>
        )}

        {modal === "reader" && (
          <>
            <p className="dialog-note">
              This is a learning simulation, not an exact VoiceOver or NVDA
              transcript. Real screen readers may sound different.
            </p>
            {toolError ? (
              <p className="tool-error" role="alert">
                {toolError}
              </p>
            ) : (
              <>
                <div className="dialog-actions">
                  <button
                    className="button secondary-button compact"
                    type="button"
                    onClick={speakReaderLog}
                  >
                    Play transcript
                  </button>
                </div>
                <ol className="reader-log">
                  {readerLog.map((phrase, index) => (
                    <li key={`${phrase}-${index}`}>{phrase}</li>
                  ))}
                </ol>
              </>
            )}
          </>
        )}

        {modal === "axe" && (
          <>
            <p className="dialog-note">
              axe complements the exercise checks, but does not determine
              completion or replace manual testing.
            </p>
            {toolError ? (
              <p className="tool-error" role="alert">
                {toolError}
              </p>
            ) : audit &&
              audit.violations.length === 0 &&
              audit.incomplete.length === 0 ? (
              <div className="audit-clear">
                <span aria-hidden="true">✓</span>
                <div>
                  <strong>No issues found by the selected rules</strong>
                  <p>This does not mean the interface is fully accessible.</p>
                </div>
              </div>
            ) : (
              <div className="audit-groups">
                {audit?.violations.map((finding) => (
                  <article className="audit-card" key={`fail-${finding.id}`}>
                    <div className="audit-meta">
                      <span>Violation</span>
                      <span>{impactLabel(finding.impact)}</span>
                    </div>
                    <h3>{finding.help}</h3>
                    <code>{finding.nodes[0]?.html}</code>
                    <a
                      href={finding.helpUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      How to fix it ↗
                    </a>
                  </article>
                ))}
                {audit?.incomplete.map((finding) => (
                  <article className="audit-card review" key={`review-${finding.id}`}>
                    <div className="audit-meta">
                      <span>Needs human review</span>
                      <span>{finding.id}</span>
                    </div>
                    <h3>{finding.help}</h3>
                    <code>{finding.nodes[0]?.html}</code>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </dialog>
    </div>
  );
}
