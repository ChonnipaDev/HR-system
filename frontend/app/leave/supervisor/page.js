"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import SignaturePad from "@/components/SignaturePad";

export default function SupervisorLeavePage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [leaves, setLeaves] = useState([]);
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [form, setForm] = useState({
    supervisorOpinion: "", supervisorSignature: null,
    supervisorName: "", supervisorPosition: "", supervisorDate: "",
  });

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (!stored) return router.push("/login");
    const u = JSON.parse(stored);
    if (u.role !== "supervisor" && u.role !== "admin") return router.push("/dashboard");
    setUser(u);
  }, [router]);

  const fetchLeaves = async () => {
    try {
      const res = await api.get("/leave?status=checked");
      setLeaves(res.data);
    } catch {}
  };

  useEffect(() => { if (user) fetchLeaves(); }, [user]);

  const selectLeave = (leave) => {
    setSelected(leave);
    setSuccessMsg("");
    setForm({
      supervisorOpinion: leave.supervisorOpinion || "",
      supervisorSignature: null,
      supervisorName: leave.supervisorName || "",
      supervisorPosition: leave.supervisorPosition || "",
      supervisorDate: new Date().toISOString().split("T")[0],
    });
  };

  const update = (field, value) => setForm((f) => ({ ...f, [field]: value }));

  const saveSup = async () => {
    setSaving(true);
    setSuccessMsg("");
    try {
      const payload = {
        ...form,
        supervisorDate: form.supervisorDate ? new Date(form.supervisorDate).toISOString() : null,
      };
      await api.put(`/leave/${selected.id}/supervisor`, payload);
      setSuccessMsg("✅ บันทึกความเห็นเรียบร้อย! ส่งต่อไปยังผู้อนุมัติ");
      setSelected(null);
      fetchLeaves();
    } catch {
      alert("เกิดข้อผิดพลาด");
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  return (
    <div className="container py-4" style={{ maxWidth: "1000px" }}>
      <button className="btn btn-outline-secondary mb-3" onClick={() => router.push("/dashboard")}>← กลับ</button>
      <h3 className="mb-4">💬 ผู้บังคับบัญชา — พิจารณาใบลา</h3>

      {successMsg && <div className="alert alert-success">{successMsg}</div>}

      <div className="card p-3 mb-4">
        <h5 className="mb-3">รายการใบลาที่รอพิจารณา ({leaves.length})</h5>
        {leaves.length === 0 ? (
          <p className="text-muted">ไม่มีรายการรอพิจารณา</p>
        ) : (
          <table className="table table-hover">
            <thead>
              <tr>
                <th>#</th>
                <th>ชื่อ</th>
                <th>ประเภท</th>
                <th>วันที่</th>
                <th>จำนวนวัน</th>
                <th>ผู้ตรวจสอบ</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {leaves.map((l) => (
                <tr key={l.id} className={selected?.id === l.id ? "table-active" : ""}>
                  <td>{l.id}</td>
                  <td>{l.employeeName}</td>
                  <td>{l.leaveType}</td>
                  <td>{l.startDate ? new Date(l.startDate).toLocaleDateString("th-TH") : "-"}</td>
                  <td>{l.totalDays}</td>
                  <td>{l.checkerName || "-"}</td>
                  <td className="d-flex gap-1">
                    <button className="btn btn-sm btn-outline-primary" onClick={() => window.open(`/leave/${l.id}/preview`, "_blank")} title="ดูเอกสาร PDF">📄</button>
                    <button className="btn btn-sm btn-warning" onClick={() => selectLeave(l)}>พิจารณา</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {selected && (
        <div className="card p-4 mb-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="text-warning mb-0">💬 พิจารณา: {selected.employeeName}</h5>
            <button className="btn btn-sm btn-outline-primary" onClick={() => window.open(`/leave/${selected.id}/preview`, "_blank")}>📄 ดูเอกสาร PDF</button>
          </div>
          <div className="info-panel">
            <p className="mb-1"><strong>เรื่อง:</strong> {selected.subject} | <strong>ประเภท:</strong> {selected.leaveType}</p>
            <p className="mb-1"><strong>วันที่:</strong> {selected.startDate?.substring(0,10)} ถึง {selected.endDate?.substring(0,10)} ({selected.totalDays} วัน)</p>
            <p className="mb-0"><strong>เหตุผล:</strong> {selected.reason}</p>
            <hr />
            <p className="mb-0"><strong>ผู้ตรวจสอบ:</strong> {selected.checkerName} ({selected.checkerPosition})</p>
          </div>

          <div className="mb-3">
            <label className="form-label fw-bold">ความเห็นของผู้บังคับบัญชา</label>
            <textarea className="form-control" rows="4" value={form.supervisorOpinion} onChange={(e) => update("supervisorOpinion", e.target.value)} />
          </div>

          <hr />
          <div className="row g-3">
            <div className="col-md-7">
              <SignaturePad label="ลายเซ็นหัวหน้างาน" value={form.supervisorSignature} onChange={(v) => update("supervisorSignature", v)} />
            </div>
            <div className="col-md-5">
              <label className="form-label">ชื่อตัวบรรจง</label>
              <input className="form-control mb-2" value={form.supervisorName} onChange={(e) => update("supervisorName", e.target.value)} />
              <label className="form-label">ตำแหน่ง</label>
              <input className="form-control mb-2" value={form.supervisorPosition} onChange={(e) => update("supervisorPosition", e.target.value)} />
              <label className="form-label">วันที่</label>
              <input type="date" className="form-control" value={form.supervisorDate} onChange={(e) => update("supervisorDate", e.target.value)} />
            </div>
          </div>

          <button className="btn btn-warning w-100 mt-3" onClick={saveSup} disabled={saving}>
            {saving ? "กำลังบันทึก..." : "💾 บันทึกและส่งต่อไปยังผู้อนุมัติ"}
          </button>
        </div>
      )}
    </div>
  );
}
