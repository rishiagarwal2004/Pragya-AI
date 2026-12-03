import React, { useState } from "react";
import Editor from "@monaco-editor/react";
import "./PracticeArea.css";

const PracticeArea = () => {
  const [language, setLanguage] = useState("cpp");
  const [isRunning, setIsRunning] = useState(false);
  const [output, setOutput] = useState("");
  const [input, setInput] = useState("");

  const codeTemplates = {
    cpp: `#include <iostream>
using namespace std;

int main() {
    cout << "Hello World!\\\\n";
    return 0;
}`,

    java: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        System.out.println("Hello World!");
    }
}`,

    python: `# Write your Python code here

print("Hello World!")`,

    c: `#include <stdio.h>

int main() {
    printf("Hello World!\\\\n");
    return 0;
}`
  };

  const [code, setCode] = useState(codeTemplates.cpp);

  const changeLanguage = (e) => {
    const newLanguage = e.target.value;
    setLanguage(newLanguage);
    setCode(codeTemplates[newLanguage]);
    setOutput("");
  };
//
    const handleRun = async () => {
    setIsRunning(true);
    setOutput("Running your code...");

    try {
      // LocalStorage se login token nikalein (jis naam se aapne save kiya ho, aksar 'token' hota hai)
      const token = localStorage.getItem("token");

      const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";
      const response = await fetch(`${API_BASE}/api/coding/run`, {

        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify({
          code: code,
          language: language,
          input: input,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setOutput(`Error: ${data.message || "Code execution failed"}`);
        return;
      }

      // Agar code me compilation ya runtime error aaya ho toh wo dikhayein, warna output dikhayein
      if (data.error) {
        setOutput(`❌ Error:\n${data.error}`);
      } else {
        setOutput(data.output || "✓ Code executed successfully (No output)");
      }
    } catch (error) {
      setOutput(`Server Error: ${error.message}`);
    } finally {
      setIsRunning(false);
    }
  };
//

  const handleClear = () => {
    setCode("");
    setOutput("");
  };

  const handleSave = () => {
    alert("Code saved locally.");
  };

  return (
    <div className="practice-page">

      {/* ================= TOP BAR ================= */}
      <div className="practice-toolbar">

        {/* Run Button */}
        <button
          className="run-button"
          onClick={handleRun}
          disabled={isRunning}
        >
          <span className="play-icon">▶</span>
          {isRunning ? "Running..." : "Run Code"}
        </button>

        {/* File Name */}
        <div className="file-name">
          <span>Untitled</span>
          <span className="edit-icon">✎</span>
        </div>

        <div className="toolbar-spacer"></div>

        {/* Save */}
        <button className="toolbar-button" onClick={handleSave}>
          <span>☁</span>
          Save
        </button>

        {/* Language */}
        <div className="language-wrapper">
          <select
            value={language}
            onChange={changeLanguage}
            className="language-select"
          >
            <option value="cpp">C++</option>
            <option value="java">Java</option>
            <option value="python">Python</option>
            <option value="c">C</option>
          </select>
        </div>

        {/* Settings */}
        <button className="settings-button">
          ⚙
        </button>

      </div>

      {/* ================= MAIN AREA ================= */}
      <div className="practice-main">

        {/* ================= EDITOR ================= */}
        <div className="editor-section">

          <Editor
            height="100%"
            width="100%"
            language={language}
            theme="vs-light"
            value={code}
            onChange={(value) => setCode(value || "")}
            options={{
              fontSize: 16,
              minimap: {
                enabled: false
              },
              automaticLayout: true,
              scrollBeyondLastLine: false,
              lineNumbers: "on",
              roundedSelection: false,
              padding: {
                top: 8
              },
              wordWrap: "off",
              renderLineHighlight: "line",
              cursorBlinking: "smooth",
              smoothScrolling: true
            }}
          />

          {/* ================= BOTTOM EDITOR BAR ================= */}
          <div className="editor-bottom">

            <button className="bottom-button">
              ↗ Share
            </button>

            <button className="live-button">
              ● Live
            </button>

            <div className="bottom-spacer"></div>

            <button className="snippet-button">
              ⊕ &nbsp; Add Snippet
            </button>

          </div>

        </div>

        {/* ================= OUTPUT ================= */}
        <div className="output-section">

          <div className="output-header">
            <span>Output:</span>
          </div>

          <div className="output-content">

            {output ? (
              <pre>{output}</pre>
            ) : (
              <div className="empty-output">
                Run your code to see the output here.
              </div>
            )}

          </div>

          {/* stdin bar */}
          <div className="stdin-wrapper">

            <div className="stdin-label">
              stdin
              <span>⌃</span>
            </div>

            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder=""
              className="stdin-input"
            />

          </div>

        </div>

      </div>

    </div>
  );
};

export default PracticeArea;