"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import SignaturePad from "@/components/SignaturePad";

export default function ApproveLeavePage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [leaves, setLeaves] = useState([]);
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [form, setForm] = useState({
    approvalStatus: "approved", approvalNotes: "",
    approverSignature: null, approverName: "", approverPosition: "", approvalDate: "",
  });

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (!stored) return router.push("/login");
    const u = JSON.parse(stored);
    if (u.role !== "approver" && u.role !== "admin") return router.push("/dashboard");
    setUser(u);
  }, [router]);

  const fetchLeaves = async () => {
    try {
      const res = await api.get("/leave?status=reviewed");
      setLeaves(res.data);
    } catch {}
  };

  useEffect(() => { if (user) fetchLeaves(); }, [user]);

  const selectLeave = (leave) => {
    setSelected(leave);
    setSuccessMsg("");
    setForm({
      approvalStatus: "approved", approvalNotes: "",
      approverSignature: null,
      approverName: leave.approverName || "",
      approverPosition: leave.approverPosition || "",
      approvalDate: new Date().toISOString().split("T")[0],
    });
  };

  const update = (field, value) => setForm((f) => ({ ...f, [field]: value }));

  const saveApprove = async () => {
    setSaving(true);
    setSuccessMsg("");
    try {
      const payload = {
        ...form,
        approvalDate: form.approvalDate ? new Date(form.approvalDate).toISOString() : null,
        status: form.approvalStatus,
      };
      await api.put(`/leave/${selected.id}/approve`, payload);
      const result = form.approvalStatus === "approved" ? "อนุมัติ" : "ไม่อนุมัติ";
      setSuccessMsg(`✅ บันทึกคำสั่ง${result}เรียบร้อย!`);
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
      <h3 className="mb-4">✅ ผู้อนุมัติ — อนุมัติใบลา</h3>

      {successMsg && <div className="alert alert-success">{successMsg}</div>}

      <div className="card p-3 mb-4">
        <h5 className="mb-3">รายการใบลาที่รออนุมัติ ({leaves.length})</h5>
        {leaves.length === 0 ? (
          <p className="text-muted">ไม่มีรายการรออนุมัติ</p>
        ) : (
          <table className="table table-hover">
            <thead>
              <tr>
                <th>#</th>
                <th>ชื่อ</th>
                <th>ประเภท</th>
                <th>วันที่</th>
                <th>จำนวนวัน</th>
                <th>หัวหน้า</th>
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
                  <td>{l.supervisorName || "-"}</td>
                  <td className="d-flex gap-1">
                    <button className="btn btn-sm btn-outline-primary" onClick={() => window.open(`/leave/${l.id}/preview`, "_blank")} title="ดูเอกสาร PDF">📄</button>
                    <button className="btn btn-sm btn-danger" onClick={() => selectLeave(l)}>อนุมัติ</button>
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
            <h5 className="text-danger mb-0">✅ อนุมัติ: {selected.employeeName}</h5>
            <button className="btn btn-sm btn-outline-primary" onClick={() => window.open(`/leave/${selected.id}/preview`, "_blank")}>📄 ดูเอกสาร PDF</button>
          </div>
          <div className="info-panel">
            <p className="mb-1"><strong>เรื่อง:</strong> {selected.subject} | <strong>ประเภท:</strong> {selected.leaveType}</p>
            <p className="mb-1"><strong>วันที่:</strong> {selected.startDate?.substring(0,10)} ถึง {selected.endDate?.substring(0,10)} ({selected.totalDays} วัน)</p>
            <p className="mb-0"><strong>เหตุผล:</strong> {selected.reason}</p>
            <hr />
            <p className="mb-1"><strong>ผู้ตรวจสอบ:</strong> {selected.checkerName} ({selected.checkerPosition})</p>
            <p className="mb-0"><strong>หัวหน้า:</strong> {selected.supervisorName} — "{selected.supervisorOpinion}"</p>
          </div>

          <div className="border p-3 rounded mb-3 info-panel-approve">
            <h6 className="fw-bold text-center mb-3">คำสั่ง</h6>
            <div className="d-flex justify-content-center gap-4 mb-3">
              <label className="d-flex align-items-center gap-1" style={{ cursor: "pointer" }}>
                <input type="radio" name="approval" checked={form.approvalStatus === "approved"} onChange={() => update("approvalStatus", "approved")} />
                อนุญาต
              </label>
              <label className="d-flex align-items-center gap-1" style={{ cursor: "pointer" }}>
                <input type="radio" name="approval" checked={form.approvalStatus === "denied"} onChange={() => update("approvalStatus", "denied")} />
                ไม่อนุญาต
              </label>
            </div>
            <div className="mb-2">
              <label className="form-label">ข้อความเพิ่มเติม</label>
              <textarea className="form-control" rows="2" value={form.approvalNotes} onChange={(e) => update("approvalNotes", e.target.value)} />
            </div>
          </div>

          <hr />
          <div className="row g-3">
            <div className="col-md-7">
              <SignaturePad label="ลายเซ็นผู้อนุมัติ" value={form.approverSignature} onChange={(v) => update("approverSignature", v)} />
            </div>
            <div className="col-md-5">
              <label className="form-label">ชื่อตัวบรรจง</label>
              <input className="form-control mb-2" value={form.approverName} onChange={(e) => update("approverName", e.target.value)} />
              <label className="form-label">ตำแหน่ง</label>
              <input className="form-control mb-2" value={form.approverPosition} onChange={(e) => update("approverPosition", e.target.value)} />
              <label className="form-label">วันที่</label>
              <input type="date" className="form-control" value={form.approvalDate} onChange={(e) => update("approvalDate", e.target.value)} />
            </div>
          </div>

          <button className={`btn w-100 mt-3 ${form.approvalStatus === "approved" ? "btn-success" : "btn-danger"}`} onClick={saveApprove} disabled={saving}>
            {saving ? "กำลังบันทึก..." : form.approvalStatus === "approved" ? "✅ อนุมัติใบลา" : "❌ ไม่อนุมัติ"}
          </button>
        </div>
      )}
    </div>
  );
}
