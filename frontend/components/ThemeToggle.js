"use client";
import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const [bright, setBright] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("theme");
    if (saved === "bright") {
      setBright(true);
      document.documentElement.classList.add("bright-mode");
    }
  }, []);

  const toggle = () => {
    const next = !bright;
    setBright(next);
    document.documentElement.classList.toggle("bright-mode", next);
    localStorage.setItem("theme", next ? "bright" : "dark");
  };

  return (
    <button
      className="btn position-relative"
      onClick={toggle}
      title={bright ? "สลับเป็นโหมดมืด" : "สลับเป็นโหมดสว่าง"}
      style={{
        borderRadius: "50%", width: 44, height: 44, padding: 0,
        color: "rgba(255,255,255,0.85)",
        border: "1px solid rgba(255,255,255,0.25)",
        background: "transparent",
        fontSize: 20, lineHeight: 1,
      }}
    >
      {bright ? "🌙" : "☀️"}
    </button>
  );
}
