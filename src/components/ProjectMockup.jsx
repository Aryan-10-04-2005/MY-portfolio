import React from "react";
import { Bell, CheckCircle2, Circle, Sparkles } from "lucide-react";

const WORD_ROWS = [
  [
    { ch: "R", state: "hit" },
    { ch: "E", state: "near" },
    { ch: "A", state: "miss" },
    { ch: "C", state: "hit" },
    { ch: "T", state: "hit" },
  ],
  [
    { ch: "S", state: "miss" },
    { ch: "T", state: "near" },
    { ch: "A", state: "hit" },
    { ch: "T", state: "hit" },
    { ch: "E", state: "hit" },
  ],
];

const EXTENSION_TASKS = [
  { text: "Build Express REST API", time: "Done", done: true },
  { text: "OpenAI Function Calling", time: "2:30 PM", done: false },
  { text: "Deploy Vite React App", time: "5:00 PM", done: false },
];

export default function ProjectMockup({ type }) {
  if (type === "codeguess") {
    return (
      <div className="mockup-stage mockup-codeguess" aria-hidden="true">
        <div className="mockup-topbar">
          <span>CODEGUESS</span>
          <span className="mockup-chip">6 / 8 ATTEMPTS</span>
        </div>
        <div className="word-grid">
          {WORD_ROWS.map((row, rIdx) => (
            <div className="word-row" key={rIdx}>
              {row.map((cell, cIdx) => (
                <span key={cIdx} className={`letter-tile tile-${cell.state}`}>
                  {cell.ch}
                </span>
              ))}
            </div>
          ))}
        </div>
        <div className="mini-kbd-row">
          {"QWERTYU".split("").map((k) => (
            <span key={k}>{k}</span>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mockup-stage mockup-extension" aria-hidden="true">
      <div className="mockup-topbar">
        <span className="ext-brand">
          <Sparkles size={12} /> TaskFlow Extension
        </span>
        <span className="mockup-chip">
          <Bell size={10} /> 2 DUE
        </span>
      </div>
      <div className="ext-list">
        {EXTENSION_TASKS.map((task) => (
          <div className={`ext-item ${task.done ? "is-done" : ""}`} key={task.text}>
            {task.done ? <CheckCircle2 size={13} /> : <Circle size={13} />}
            <span>{task.text}</span>
            <small>{task.time}</small>
          </div>
        ))}
      </div>
    </div>
  );
}
