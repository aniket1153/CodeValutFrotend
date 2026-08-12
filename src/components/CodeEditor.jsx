import Editor from "@monaco-editor/react";
import { useEffect, useState } from "react";

function CodeEditor({ value, onChange, language = "javascript", height }) {
  const [editorHeight, setEditorHeight] = useState(height || "260px");

  useEffect(() => {
    if (height) {
      setEditorHeight(height);
      return;
    }
    const update = () => {
      setEditorHeight(window.innerWidth < 640 ? "200px" : "260px");
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [height]);

  return (
    <div className="overflow-hidden rounded-xl border border-[var(--color-line)] animate-fade-in">
      <div className="flex items-center justify-between border-b border-[var(--color-line)] bg-[#0a1324] px-3 py-2 text-xs text-[var(--color-muted)]">
        <span className="font-mono tracking-wide">editor</span>
        <span className="capitalize text-[var(--color-accent)]">{language}</span>
      </div>
      <Editor
        height={editorHeight}
        language={language === "cpp" ? "cpp" : language}
        value={value}
        onChange={(val) => onChange?.(val || "")}
        theme="vs-dark"
        options={{
          fontSize: 13,
          fontFamily: "JetBrains Mono, monospace",
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          padding: { top: 12 },
          automaticLayout: true,
          wordWrap: "on",
        }}
      />
    </div>
  );
}

export default CodeEditor;
