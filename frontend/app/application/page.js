"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";

export default function ApplicationPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    firstName: "", lastName: "", phone: "", address: "",
    positionApplied: "", education: "", experience: ""
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post("/applications", form);
      alert("ส่งใบสมัครเรียบร้อย!");
      router.push("/dashboard");
    } catch {
      alert("เกิดข้อผิดพลาด กรุณาลองใหม่");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-5" style={{ maxWidth: "700px" }}>
      <button className="btn btn-outline-secondary mb-3" onClick={() => router.push("/dashboard")}>← กลับ</button>
      <div className="card p-4">
        <h4 className="mb-4">📝 ใบสมัครงาน</h4>
        <form onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label">ชื่อ</label>
              <input className="form-control" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} required />
            </div>
            <div className="col-md-6">
              <label className="form-label">นามสกุล</label>
              <input className="form-control" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} required />
            </div>
            <div className="col-md-6">
              <label className="form-label">เบอร์โทรศัพท์</label>
              <input className="form-control" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
            </div>
            <div className="col-md-6">
              <label className="form-label">ตำแหน่งที่สมัคร</label>
              <input className="form-control" value={form.positionApplied} onChange={(e) => setForm({ ...form, positionApplied: e.target.value })} required />
            </div>
            <div className="col-12">
              <label className="form-label">ที่อยู่</label>
              <textarea className="form-control" rows="2" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} required />
            </div>
            <div className="col-md-6">
              <label className="form-label">การศึกษา</label>
              <input className="form-control" value={form.education} onChange={(e) => setForm({ ...form, education: e.target.value })} />
            </div>
            <div className="col-md-6">
              <label className="form-label">ประสบการณ์</label>
              <input className="form-control" value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} />
            </div>
          </div>
          <button type="submit" className="btn btn-primary w-100 mt-4" disabled={submitting}>
            {submitting ? "กำลังส่ง..." : "ส่งใบสมัคร"}
          </button>
        </form>
      </div>
    </div>
  );
}
