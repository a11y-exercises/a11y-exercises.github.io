"use client";

import { html } from "@codemirror/lang-html";
import { Compartment, EditorState } from "@codemirror/state";
import { EditorView, keymap } from "@codemirror/view";
import { basicSetup } from "codemirror";
import { useEffect, useRef } from "react";

interface CodeEditorProps {
  value: string;
  label: string;
  theme: "light" | "dark";
  onChange(value: string): void;
  onRun(): void;
  focusLine?: { line: number; request: number };
}

function editorTheme(mode: "light" | "dark") {
  const dark = mode === "dark";
  return EditorView.theme(
    {
      "&": {
        height: "100%",
        backgroundColor: dark ? "#101918" : "#fffdf8",
        color: dark ? "#eaf4f1" : "#172121",
      },
      ".cm-scroller": {
        fontFamily:
          "var(--font-geist-mono), ui-monospace, SFMono-Regular, monospace",
        lineHeight: "1.65",
      },
      ".cm-content": {
        caretColor: dark ? "#d8ff72" : "#155f58",
        padding: "18px 0 26px",
      },
      ".cm-line": {
        padding: "0 16px 0 8px",
      },
      ".cm-gutters": {
        backgroundColor: dark ? "#0c1413" : "#f2eee5",
        color: dark ? "#82918d" : "#56615e",
        border: "0",
      },
      // The selection layer sits at z-index -1, below the content, so an opaque
      // active-line background would paint over it. Keep these translucent.
      ".cm-activeLine": {
        backgroundColor: dark ? "#17242299" : "#f0f7da99",
      },
      ".cm-activeLineGutter": {
        backgroundColor: dark ? "#172422" : "#f0f7da",
      },
      // Native ::selection is force-hidden by CodeMirror, so only the drawn
      // layer matters; the focused rule needs !important to beat the base theme.
      "&.cm-focused .cm-selectionBackground, .cm-selectionBackground": {
        backgroundColor: dark ? "#3f6a60 !important" : "#a8dcca !important",
      },
      "&.cm-focused": {
        outline: "3px solid var(--focus)",
        outlineOffset: "-3px",
      },
      ".cm-tooltip": {
        backgroundColor: dark ? "#172422" : "#fffdf8",
        color: dark ? "#eaf4f1" : "#172121",
        border: "1px solid var(--line)",
      },
    },
    { dark },
  );
}

export function CodeEditor({
  value,
  label,
  theme,
  onChange,
  onRun,
  focusLine,
}: CodeEditorProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  const onRunRef = useRef(onRun);
  const themeCompartment = useRef(new Compartment());
  const attributesCompartment = useRef(new Compartment());

  useEffect(() => {
    onChangeRef.current = onChange;
    onRunRef.current = onRun;
  }, [onChange, onRun]);

  useEffect(() => {
    if (!hostRef.current) return;

    const state = EditorState.create({
      doc: value,
      extensions: [
        basicSetup,
        html(),
        EditorState.tabSize.of(2),
        EditorView.lineWrapping,
        attributesCompartment.current.of(
          EditorView.contentAttributes.of({
            "aria-label": label,
            spellcheck: "false",
          }),
        ),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            onChangeRef.current(update.state.doc.toString());
          }
        }),
        keymap.of([
          {
            key: "Mod-Enter",
            run: () => {
              onRunRef.current();
              return true;
            },
          },
        ]),
        themeCompartment.current.of(editorTheme(theme)),
      ],
    });

    const view = new EditorView({ state, parent: hostRef.current });
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // The editor is intentionally created once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const view = viewRef.current;
    if (!view || view.state.doc.toString() === value) return;
    view.dispatch({
      changes: { from: 0, to: view.state.doc.length, insert: value },
    });
  }, [value]);

  useEffect(() => {
    viewRef.current?.dispatch({
      effects: themeCompartment.current.reconfigure(editorTheme(theme)),
    });
  }, [theme]);

  useEffect(() => {
    viewRef.current?.dispatch({
      effects: attributesCompartment.current.reconfigure(
        EditorView.contentAttributes.of({
          "aria-label": label,
          spellcheck: "false",
        }),
      ),
    });
  }, [label]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view || !focusLine) return;
    const lineNumber = Math.min(
      Math.max(focusLine.line, 1),
      view.state.doc.lines,
    );
    const line = view.state.doc.line(lineNumber);
    view.dispatch({
      selection: { anchor: line.from },
      effects: EditorView.scrollIntoView(line.from, { y: "center" }),
    });
    view.focus();
  }, [focusLine]);

  return <div className="code-editor" ref={hostRef} />;
}
