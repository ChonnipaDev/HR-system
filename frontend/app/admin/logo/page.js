"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";

export default function AdminLogoPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [logoUrl, setLogoUrl] = useState(null);
  const [file, setFile] = useState(null);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (!stored) return router.push("/login");
    const u = JSON.parse(stored);
    if (u.role !== "admin") return router.push("/dashboard");
    setUser(u);
    checkLogo();
  }, [router]);

  const checkLogo = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/logo");
      if (res.ok) setLogoUrl("http://localhost:5000/api/logo?" + Date.now());
    } catch {}
  };

  const handleUpload = async () => {
    if (!file) return;
    setMsg("");
    const formData = new FormData();
    formData.append("file", file);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/logo", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      if (res.ok) {
        setMsg("อัปโหลดโลโก้สำเร็จ");
        checkLogo();
      } else {
        setMsg("เกิดข้อผิดพลาด");
      }
    } catch {
      setMsg("เกิดข้อผิดพลาด");
    }
  };

  const handleDelete = async () => {
    setMsg("");
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/logo", {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setMsg("ลบโลโก้สำเร็จ");
        setLogoUrl(null);
      }
    } catch {}
  };

  if (!user) return null;

  return (
    <div className="container py-4" style={{ maxWidth: "600px" }}>
      <button className="btn btn-outline-secondary mb-3" onClick={() => router.push("/dashboard")}>← กลับ</button>
      <div className="card p-4">
        <h4 className="mb-4">🖼️ ตั้งค่าโลโก้บริษัท</h4>
        {msg && <div className={`alert ${msg.includes("สำเร็จ") ? "alert-success" : "alert-danger"}`}>{msg}</div>}

        {logoUrl && (
          <div className="text-center info-panel">
            <p className="text-muted small mb-2">โลโก้ปัจจุบัน:</p>
            <img src={logoUrl} alt="logo" style={{ maxHeight: 80, maxWidth: "100%" }} />
          </div>
        )}

        <div className="mb-3">
          <label className="form-label">เลือกรูปภาพโลโก้</label>
          <input type="file" className="form-control" accept="image/*" onChange={(e) => setFile(e.target.files[0])} />
        </div>
        <button className="btn btn-primary w-100 mb-2" onClick={handleUpload} disabled={!file}>อัปโหลดโลโก้</button>
        {logoUrl && <button className="btn btn-outline-danger w-100" onClick={handleDelete}>ลบโลโก้</button>}
      </div>
    </div>
  );
}
