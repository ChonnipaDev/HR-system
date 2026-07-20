"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import SignaturePad from "@/components/SignaturePad";

export default function NewLeavePage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [myEmployee, setMyEmployee] = useState(null);
  const [searching, setSearching] = useState(false);

  const [form, setForm] = useState({
    writeAt: "", writeDate: "", subject: "", attention: "",
    employeeName: "", position: "",
    leaveType: "ลาป่วย", reason: "",
    startDate: "", endDate: "", totalDays: 0,
    previousLeaveType: "", previousStartDate: "", previousEndDate: "", previousTotalDays: null,
    contactAddress: "", phone: "",
    employeeSignature: null, employeePrintedName: "",
  });

  const [leaveId, setLeaveId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [searchName, setSearchName] = useState("");
  const [foundEmp, setFoundEmp] = useState(null);
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (!stored) return router.push("/login");
    const u = JSON.parse(stored);
    if (u.role !== "employee" && u.role !== "admin") return router.push("/dashboard");
    setUser(u);
  }, [router]);

  useEffect(() => {
    if (!user) return;
    const loadEmployee = async () => {
      try {
        const res = await api.get("/auth/me");
        const emp = res.data.employee;
        if (emp) {
          setMyEmployee(emp);
          setForm((f) => ({
            ...f,
            employeeName: `${emp.firstName} ${emp.lastName}`,
            position: emp.position,
            phone: emp.phone,
            contactAddress: emp.address,
          }));
          loadStats(`${emp.firstName} ${emp.lastName}`);
        }
      } catch {}
    };
    loadEmployee();
  }, [user]);

  const loadStats = async (empName) => {
    try {
      const statsRes = await api.get(`/leave/employee-stats?employeeName=${encodeURIComponent(empName)}`);
      const stats = statsRes.data;
      if (stats.lastLeave) {
        setForm((f) => ({
          ...f,
          previousLeaveType: stats.lastLeave.leaveType,
          previousStartDate: stats.lastLeave.startDate ? stats.lastLeave.startDate.substring(0, 10) : "",
          previousEndDate: stats.lastLeave.endDate ? stats.lastLeave.endDate.substring(0, 10) : "",
          previousTotalDays: stats.lastLeave.totalDays,
        }));
      }
    } catch {}
  };

  useEffect(() => {
    if (form.startDate && form.endDate) {
      const s = new Date(form.startDate);
      const e = new Date(form.endDate);
      const diff = Math.max(0, Math.ceil((e - s) / (1000 * 60 * 60 * 24)) + 1);
      setForm((f) => ({ ...f, totalDays: diff }));
    }
  }, [form.startDate, form.endDate]);

  const update = (field, value) => setForm((f) => ({ ...f, [field]: value }));

  const isEmployee = user?.role === "employee";

  useEffect(() => {
    if (!isEmployee || !searchName.trim()) { setFoundEmp(null); return; }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await api.get(`/employees/search?name=${encodeURIComponent(searchName)}`);
        if (res.data.length > 0) {
          const emp = res.data[0];
          setFoundEmp(emp);
          setForm((f) => ({
            ...f,
            employeeName: `${emp.firstName} ${emp.lastName}`,
            position: emp.position,
            phone: emp.phone,
            contactAddress: emp.address,
          }));
          loadStats(`${emp.firstName} ${emp.lastName}`);
        } else {
          setFoundEmp(null);
        }
      } catch {
        setFoundEmp(null);
      } finally {
        setSearching(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchName, isEmployee]);

  const saveSection = async () => {
    setSaving(true);
    setSuccessMsg("");
    try {
      const payload = {
        ...form,
        writeDate: form.writeDate ? new Date(form.writeDate).toISOString() : new Date().toISOString(),
        startDate: form.startDate ? new Date(form.startDate).toISOString() : new Date().toISOString(),
        endDate: form.endDate ? new Date(form.endDate).toISOString() : new Date().toISOString(),
        previousStartDate: form.previousStartDate ? new Date(form.previousStartDate).toISOString() : null,
        previousEndDate: form.previousEndDate ? new Date(form.previousEndDate).toISOString() : null,
      };

      let id = leaveId;
      if (!id) {
        const res = await api.post("/leave", payload);
        id = res.data.id;
        setLeaveId(id);
      } else {
        await api.put(`/leave/${id}/employee-section`, payload);
      }

      setSuccessMsg("✅ บันทึกข้อมูลผู้ขอลาเรียบร้อย! ใบลาถูกส่งไปยัง HR แล้ว");
    } catch (err) {
      alert(err.response?.data?.message || "เกิดข้อผิดพลาด");
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  return (
    <div className="container py-4" style={{ maxWidth: "900px" }}>
      <button className="btn btn-outline-secondary mb-3" onClick={() => router.push("/dashboard")}>← กลับ</button>
      <h3 className="mb-4">📋 ใบลาป่วย ลาคลอดบุตร ลากิจส่วนตัว</h3>

      {successMsg && <div className="alert alert-success">{successMsg}</div>}
      {leaveId && (
        <div className="alert alert-info d-flex justify-content-between align-items-center">
          <span>รหัสใบลา: #{leaveId} — สถานะ: รอ HR ตรวจสอบ</span>
          <button className="btn btn-sm btn-primary" onClick={() => window.open(`/leave/${leaveId}/preview`, "_blank")}>👁️ ดูตัวอย่าง PDF</button>
        </div>
      )}

      {/* Section 1: Employee info */}
      <div className="card p-4 mb-4">
        <h5 className="text-primary mb-3">📝 ส่วนที่ 1: ข้อมูลผู้ขอลา</h5>

        {/* Auto-fill search - only for admin */}
        {!isEmployee && (
          <div className="info-panel">
            <label className="form-label fw-bold">ค้นหาพนักงาน (พิมพ์ชื่อเพื่อ Auto-fill)</label>
            <input className="form-control" value={searchName} onChange={(e) => setSearchName(e.target.value)} placeholder="พิมพ์ชื่อพนักงาน..." />
            {searching && <div className="mt-1 text-info small">⏳ กำลังค้นหา...</div>}
            {foundEmp && <div className="mt-1 text-success small">✅ พบ: {foundEmp.firstName} {foundEmp.lastName} - {foundEmp.position}</div>}
            {searchName.trim() && !searching && !foundEmp && (
              <div className="mt-1 text-warning small">⚠️ ไม่พบพนักงาน กรุณากรอกข้อมูลเอง</div>
            )}
          </div>
        )}

        {isEmployee && myEmployee && (
          <div className="info-panel">
            <div className="text-success fw-bold">✅ ระบบระบุตัวตน: {myEmployee.firstName} {myEmployee.lastName} — {myEmployee.position}</div>
          </div>
        )}

        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label">เขียนที่</label>
            <input className="form-control" value={form.writeAt} onChange={(e) => update("writeAt", e.target.value)} />
          </div>
          <div className="col-md-6">
            <label className="form-label">วันที่เขียน</label>
            <input type="date" className="form-control" value={form.writeDate} onChange={(e) => update("writeDate", e.target.value)} required />
          </div>
          <div className="col-md-6">
            <label className="form-label">เรื่อง</label>
            <input className="form-control" value={form.subject} onChange={(e) => update("subject", e.target.value)} placeholder="เช่น ขอลาป่วย" />
          </div>
          <div className="col-md-6">
            <label className="form-label">เรียน</label>
            <input className="form-control" value={form.attention} onChange={(e) => update("attention", e.target.value)} placeholder="ผู้บังคับบัญชา" />
          </div>
          <div className="col-md-6">
            <label className="form-label">ข้าพเจ้า (ชื่อ-นามสกุล)</label>
            <input className="form-control" value={form.employeeName} onChange={(e) => update("employeeName", e.target.value)} required />
          </div>
          <div className="col-md-6">
            <label className="form-label">ตำแหน่ง</label>
            <input className="form-control" value={form.position} onChange={(e) => update("position", e.target.value)} />
          </div>
        </div>

        <hr className="my-3" />
        <h6 className="fw-bold">ประเภทการลา</h6>
        <div className="d-flex gap-4 mb-3">
          {["ลาป่วย", "ลากิจส่วนตัว", "ลาคลอดบุตร"].map((t) => (
            <label key={t} className="d-flex align-items-center gap-1" style={{ cursor: "pointer" }}>
              <input type="radio" name="leaveType" checked={form.leaveType === t} onChange={() => update("leaveType", t)} />
              {t}
            </label>
          ))}
        </div>

        <div className="mb-3">
          <label className="form-label">เนื่องจาก (เหตุผล)</label>
          <textarea className="form-control" rows="2" value={form.reason} onChange={(e) => update("reason", e.target.value)} />
        </div>

        <div className="row g-3 mb-3">
          <div className="col-md-4">
            <label className="form-label">ตั้งแต่วันที่</label>
            <input type="date" className="form-control" value={form.startDate} onChange={(e) => update("startDate", e.target.value)} required />
          </div>
          <div className="col-md-4">
            <label className="form-label">ถึงวันที่</label>
            <input type="date" className="form-control" value={form.endDate} onChange={(e) => update("endDate", e.target.value)} required />
          </div>
          <div className="col-md-4">
            <label className="form-label">มีกำหนด (วัน)</label>
            <input className="form-control" value={form.totalDays} readOnly style={{ fontWeight: "bold" }} />
          </div>
        </div>

        <hr className="my-3" />
        <h6 className="fw-bold">ประวัติการลาครั้งสุดท้าย (Auto-fill จากระบบ)</h6>
        <div className="row g-3 mb-3">
          <div className="col-md-3">
            <label className="form-label">ประเภท</label>
            <select className="form-select" value={form.previousLeaveType} onChange={(e) => update("previousLeaveType", e.target.value)}>
              <option value="">- ไม่มี -</option>
              <option>ป่วย</option>
              <option>กิจส่วนตัว</option>
              <option>คลอดบุตร</option>
            </select>
          </div>
          <div className="col-md-3">
            <label className="form-label">ตั้งแต่วันที่</label>
            <input type="date" className="form-control" value={form.previousStartDate} onChange={(e) => update("previousStartDate", e.target.value)} />
          </div>
          <div className="col-md-3">
            <label className="form-label">ถึงวันที่</label>
            <input type="date" className="form-control" value={form.previousEndDate} onChange={(e) => update("previousEndDate", e.target.value)} />
          </div>
          <div className="col-md-3">
            <label className="form-label">จำนวนวัน</label>
            <input type="number" className="form-control" value={form.previousTotalDays ?? ""} onChange={(e) => update("previousTotalDays", e.target.value ? parseInt(e.target.value) : null)} />
          </div>
        </div>

        <hr className="my-3" />
        <h6 className="fw-bold">ข้อมูลติดต่อ</h6>
        <div className="row g-3 mb-3">
          <div className="col-md-8">
            <label className="form-label">ในระหว่างลาจะติดต่อข้าพเจ้าได้ที่</label>
            <textarea className="form-control" rows="2" value={form.contactAddress} onChange={(e) => update("contactAddress", e.target.value)} />
          </div>
          <div className="col-md-4">
            <label className="form-label">หมายเลขโทรศัพท์</label>
            <input className="form-control" value={form.phone} onChange={(e) => update("phone", e.target.value)} />
          </div>
        </div>

        <hr className="my-3" />
        <h6 className="fw-bold">ลายเซ็นพนักงาน</h6>
        <div className="row g-3">
          <div className="col-md-7">
            <SignaturePad label="" value={form.employeeSignature} onChange={(v) => update("employeeSignature", v)} />
          </div>
          <div className="col-md-5">
            <label className="form-label">ชื่อตัวบรรจง</label>
            <input className="form-control" value={form.employeePrintedName} onChange={(e) => update("employeePrintedName", e.target.value)} placeholder="ชื่อ-นามสกุล" />
          </div>
        </div>

        <button className="btn btn-primary w-100 mt-3" onClick={saveSection} disabled={saving}>
          {saving ? "กำลังบันทึก..." : leaveId ? "💾 อัปเดตข้อมูล" : "💾 ส่งใบลาไปยัง HR"}
        </button>
      </div>

      {leaveId && (
        <div className="text-center mb-4">
          <button className="btn btn-lg btn-outline-primary" onClick={() => window.open(`/leave/${leaveId}/preview`, "_blank")}>
            🖨️ ดูตัวอย่าง PDF พร้อม Print
          </button>
        </div>
      )}
    </div>
  );
}
