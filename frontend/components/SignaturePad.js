"use client";
import { useRef, useState, useEffect } from "react";

export default function SignaturePad({ value, onChange, label }) {
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [mode, setMode] = useState("draw");
  const [hasSignature, setHasSignature] = useState(false);

  useEffect(() => {
    if (value && value.startsWith("data:image")) {
      setHasSignature(true);
      const img = new Image();
      img.onload = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      };
      img.src = value;
    }
  }, [value]);

  const getPos = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: (clientX - rect.left) * (canvas.width / rect.width),
      y: (clientY - rect.top) * (canvas.height / rect.height),
    };
  };

  const startDraw = (e) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const pos = getPos(e);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    setIsDrawing(true);
    setHasSignature(true);
  };

  const draw = (e) => {
    e.preventDefault();
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const pos = getPos(e);
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#000";
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  };

  const stopDraw = () => {
    setIsDrawing(false);
    if (canvasRef.current && hasSignature) {
      onChange(canvasRef.current.toDataURL("image/png"));
    }
  };

  const clear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasSignature(false);
    onChange(null);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target.result;
      const img = new Image();
      img.onload = () => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setHasSignature(true);
        onChange(canvas.toDataURL("image/png"));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  return (
    <div style={{ marginBottom: "12px" }}>
      {label && <label style={{ fontWeight: 600, display: "block", marginBottom: 4 }}>{label}</label>}
      <div style={{ display: "flex", gap: 8, marginBottom: 6 }}>
        <button type="button" className={`btn btn-sm ${mode === "draw" ? "btn-primary" : "btn-outline-secondary"}`} onClick={() => setMode("draw")}>✏️ วาดลายเซ็น</button>
        <button type="button" className={`btn btn-sm ${mode === "upload" ? "btn-primary" : "btn-outline-secondary"}`} onClick={() => { setMode("upload"); fileInputRef.current?.click(); }}>📁 อัปโหลดรูป</button>
        <button type="button" className="btn btn-sm btn-outline-danger" onClick={clear}>🗑️ ล้าง</button>
      </div>
      {mode === "upload" && (
        <input ref={fileInputRef} type="file" accept="image/png,image/jpeg" onChange={handleFileUpload} style={{ display: "none" }} />
      )}
      <div style={{ border: "2px dashed #aaa", borderRadius: 8, display: "inline-block", background: "#fff" }}>
        <canvas
          ref={canvasRef}
          width={300}
          height={100}
          style={{ cursor: "crosshair", borderRadius: 6 }}
          onMouseDown={startDraw}
          onMouseMove={draw}
          onMouseUp={stopDraw}
          onMouseLeave={stopDraw}
          onTouchStart={startDraw}
          onTouchMove={draw}
          onTouchEnd={stopDraw}
        />
      </div>
      {!hasSignature && <p style={{ fontSize: 12, color: "#999", marginTop: 2 }}>คลิกแล้ววาดลายเซ็น หรืออัปโหลดรูป</p>}
    </div>
  );
}
