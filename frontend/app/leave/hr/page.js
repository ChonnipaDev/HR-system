"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import SignaturePad from "@/components/SignaturePad";

export default function HrLeavePage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [leaves, setLeaves] = useState([]);
  const [selected, setSelected] = useState(null);
  const [stats, setStats] = useState(null);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [editForm, setEditForm] = useState({
    sickLeaveUsed: 0, sickLeaveCurrent: 0, sickLeaveTotal: 0,
    personalLeaveUsed: 0, personalLeaveCurrent: 0, personalLeaveTotal: 0,
    maternityLeaveUsed: 0, maternityLeaveCurrent: 0, maternityLeaveTotal: 0,
    checkerSignature: null, checkerName: "", checkerPosition: "", checkDate: "",
  });

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (!stored) return router.push("/login");
    const u = JSON.parse(stored);
    if (u.role !== "hr" && u.role !== "admin") return router.push("/dashboard");
    setUser(u);
  }, [router]);

  const fetchLeaves = async () => {
    try {
      const res = await api.get("/leave?status=pending");
      setLeaves(res.data);
    } catch {}
  };

  useEffect(() => { if (user) fetchLeaves(); }, [user]);

  const selectLeave = async (leave) => {
    setSelected(leave);
    setSuccessMsg("");
    try {
      const statsRes = await api.get(`/leave/employee-stats?employeeName=${encodeURIComponent(leave.employeeName)}`);
      const s = statsRes.data;
      setStats(s);
      const currentDays = leave.leaveType === "ลาป่วย" ? leave.totalDays : 0;
      const personalCurrent = leave.leaveType === "ลากิจส่วนตัว" ? leave.totalDays : 0;
      const maternityCurrent = leave.leaveType === "ลาคลอดบุตร" ? leave.totalDays : 0;
      setEditForm({
        sickLeaveUsed: s.sickLeaveUsed,
        sickLeaveCurrent: currentDays,
        sickLeaveTotal: s.sickLeaveUsed + currentDays,
        personalLeaveUsed: s.personalLeaveUsed,
        personalLeaveCurrent: personalCurrent,
        personalLeaveTotal: s.personalLeaveUsed + personalCurrent,
        maternityLeaveUsed: s.maternityLeaveUsed,
        maternityLeaveCurrent: maternityCurrent,
        maternityLeaveTotal: s.maternityLeaveUsed + maternityCurrent,
        checkerSignature: null,
        checkerName: "",
        checkerPosition: "",
        checkDate: new Date().toISOString().split("T")[0],
      });
    } catch {}
  };

  const update = (field, value) => setEditForm((f) => ({ ...f, [field]: value }));

  const saveHr = async () => {
    setSaving(true);
    setSuccessMsg("");
    try {
      const payload = {
        ...editForm,
        checkDate: editForm.checkDate ? new Date(editForm.checkDate).toISOString() : null,
      };
      await api.put(`/leave/${selected.id}/hr`, payload);
      setSuccessMsg("✅ บันทึกข้อมูล HR เรียบร้อย! ส่งต่อไปยังผู้บังคับบัญชา");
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
      <h3 className="mb-4">📊 HR — ตรวจสอบใบลา</h3>

      {successMsg && <div className="alert alert-success">{successMsg}</div>}

      {/* Leave list */}
      <div className="card p-3 mb-4">
        <h5 className="mb-3">รายการใบลาที่รอตรวจสอบ ({leaves.length})</h5>
        {leaves.length === 0 ? (
          <p className="text-muted">ไม่มีรายการรอตรวจสอบ</p>
        ) : (
          <table className="table table-hover">
            <thead>
              <tr>
                <th>#</th>
                <th>ชื่อ</th>
                <th>ประเภท</th>
                <th>วันที่</th>
                <th>จำนวนวัน</th>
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
                  <td className="d-flex gap-1">
                    <button className="btn btn-sm btn-outline-primary" onClick={() => window.open(`/leave/${l.id}/preview`, "_blank")} title="ดูเอกสาร PDF">📄</button>
                    <button className="btn btn-sm btn-success" onClick={() => selectLeave(l)}>ตรวจสอบ</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Section 2: HR check */}
      {selected && (
        <div className="card p-4 mb-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="text-success mb-0">📊 ตรวจสอบ: {selected.employeeName}</h5>
            <button className="btn btn-sm btn-outline-primary" onClick={() => window.open(`/leave/${selected.id}/preview`, "_blank")}>📄 ดูเอกสาร PDF</button>
          </div>
          <div className="info-panel">
            <p className="mb-1"><strong>เรื่อง:</strong> {selected.subject} | <strong>เรียน:</strong> {selected.attention}</p>
            <p className="mb-1"><strong>ประเภท:</strong> {selected.leaveType} | <strong>วันที่:</strong> {selected.startDate?.substring(0,10)} ถึง {selected.endDate?.substring(0,10)} ({selected.totalDays} วัน)</p>
            <p className="mb-0"><strong>เหตุผล:</strong> {selected.reason}</p>
          </div>

          <h6 className="fw-bold">สถิติการลาในปีงบประมาณนี้ (Auto-fill จากฐานข้อมูล)</h6>
          <div className="table-responsive mb-3">
            <table className="table table-bordered text-center">
              <thead className="table-light">
                <tr>
                  <th>ประเภทลา</th>
                  <th>ลามาแล้ว</th>
                  <th>ลาครั้งนี้</th>
                  <th>รวมเป็น</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { label: "ป่วย", used: "sickLeaveUsed", current: "sickLeaveCurrent", total: "sickLeaveTotal" },
                  { label: "กิจส่วนตัว", used: "personalLeaveUsed", current: "personalLeaveCurrent", total: "personalLeaveTotal" },
                  { label: "คลอดบุตร", used: "maternityLeaveUsed", current: "maternityLeaveCurrent", total: "maternityLeaveTotal" },
                ].map((row) => (
                  <tr key={row.label}>
                    <td className="fw-bold">{row.label}</td>
                    <td><input type="number" className="form-control form-control-sm text-center" value={editForm[row.used]} onChange={(e) => { const v = parseInt(e.target.value) || 0; setEditForm((f) => ({ ...f, [row.used]: v, [row.total]: v + f[row.current] })); }} /></td>
                    <td><span className="fw-bold">{editForm[row.current]}</span></td>
                    <td><span className="fw-bold">{editForm[row.total]}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <hr />
          <h6 className="fw-bold">ผู้ตรวจสอบ</h6>
          <div className="row g-3">
            <div className="col-md-7">
              <SignaturePad label="ลายเซ็นผู้ตรวจสอบ" value={editForm.checkerSignature} onChange={(v) => update("checkerSignature", v)} />
            </div>
            <div className="col-md-5">
              <label className="form-label">ชื่อตัวบรรจง</label>
              <input className="form-control mb-2" value={editForm.checkerName} onChange={(e) => update("checkerName", e.target.value)} />
              <label className="form-label">ตำแหน่ง</label>
              <input className="form-control mb-2" value={editForm.checkerPosition} onChange={(e) => update("checkerPosition", e.target.value)} />
              <label className="form-label">วันที่</label>
              <input type="date" className="form-control" value={editForm.checkDate} onChange={(e) => update("checkDate", e.target.value)} />
            </div>
          </div>

          <button className="btn btn-success w-100 mt-3" onClick={saveHr} disabled={saving}>
            {saving ? "กำลังบันทึก..." : "💾 ตรวจสอบและส่งต่อให้ผู้บังคับบัญชา"}
          </button>
        </div>
      )}
    </div>
  );
}
