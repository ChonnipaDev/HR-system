"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";

export default function ResignPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [myEmployee, setMyEmployee] = useState(null);
  const [searchName, setSearchName] = useState("");
  const [foundEmployee, setFoundEmployee] = useState(null);
  const [searching, setSearching] = useState(false);
  const [form, setForm] = useState({
    employeeId: 0,
    employeeName: "",
    title: "",
    employeeCode: "",
    position: "",
    department: "",
    startWorkDate: "",
    writeAt: "",
    resignationDate: "",
    lastWorkingDate: "",
    reason: ""
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (!stored) return router.push("/login");
    setUser(JSON.parse(stored));
  }, [router]);

  useEffect(() => {
    if (!user) return;
    const loadEmployee = async () => {
      try {
        const res = await api.get("/auth/me");
        const emp = res.data.employee;
        if (emp) {
          setMyEmployee(emp);
          setForm((prev) => ({
            ...prev,
            employeeId: emp.id,
            employeeName: `${emp.firstName} ${emp.lastName}`,
            position: emp.position,
          }));
        }
      } catch {}
    };
    loadEmployee();
  }, [user]);

  const isEmployee = user?.role === "employee";

  useEffect(() => {
    if (!isEmployee || !searchName.trim()) { setFoundEmployee(null); return; }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await api.get(`/employees/search?name=${encodeURIComponent(searchName)}`);
        if (res.data.length > 0) {
          const emp = res.data[0];
          setFoundEmployee(emp);
          setForm((prev) => ({
            ...prev,
            employeeId: emp.id,
            employeeName: `${emp.firstName} ${emp.lastName}`,
            position: emp.position || "",
          }));
        } else {
          setFoundEmployee(null);
        }
      } catch {
        setFoundEmployee(null);
      } finally {
        setSearching(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchName, isEmployee]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        startWorkDate: form.startWorkDate ? new Date(form.startWorkDate).toISOString() : null,
        resignationDate: form.resignationDate ? new Date(form.resignationDate).toISOString() : new Date().toISOString(),
        lastWorkingDate: form.lastWorkingDate ? new Date(form.lastWorkingDate).toISOString() : new Date().toISOString(),
      };
      if (!foundEmployee && !myEmployee) delete payload.employeeId;
      await api.post("/resignations", payload);
      alert("ส่งใบลาออกเรียบร้อย!");
      router.push("/dashboard");
    } catch (err) {
      alert(err.response?.data?.message || "เกิดข้อผิดพลาด กรุณาลองใหม่");
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) return null;

  return (
    <div className="container py-5" style={{ maxWidth: "800px" }}>
      <button className="btn btn-outline-secondary mb-3" onClick={() => router.push("/dashboard")}>← กลับ</button>
      <div className="card p-4">
        <h4 className="mb-4">🚪 หนังสือแจ้งความประสงค์ลาออก</h4>

        {!isEmployee && (
          <div className="info-panel">
            <label className="form-label">ค้นหาพนักงาน (พิมพ์ชื่อ)</label>
            <input className="form-control" value={searchName} onChange={(e) => setSearchName(e.target.value)} placeholder="พิมพ์ชื่อพนักงาน..." />
            {searching && <div className="mt-1 text-info small">⏳ กำลังค้นหา...</div>}
            {foundEmployee && (
              <div className="mt-1 text-success">
                ✅ พบ: {foundEmployee.firstName} {foundEmployee.lastName} - {foundEmployee.position}
              </div>
            )}
            {searchName.trim() && !searching && !foundEmployee && (
              <div className="mt-1 text-warning small">⚠️ ไม่พบพนักงาน กรุณากรอกข้อมูลเอง</div>
            )}
          </div>
        )}

        {isEmployee && myEmployee && (
          <div className="info-panel">
            <div className="text-success fw-bold">✅ ระบบระบุตัวตน: {myEmployee.firstName} {myEmployee.lastName} — {myEmployee.position}</div>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="row g-3 mb-3">
            <div className="col-md-4">
              <label className="form-label">คำนำหน้า</label>
              <select className="form-select" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}>
                <option value="">- เลือก -</option>
                <option value="นาย">นาย</option>
                <option value="นาง">นาง</option>
                <option value="นางสาว">นางสาว</option>
              </select>
            </div>
            <div className="col-md-8">
              <label className="form-label">ชื่อ-นามสกุล</label>
              <input className="form-control" value={form.employeeName} onChange={(e) => setForm({ ...form, employeeName: e.target.value })} required />
            </div>
          </div>

          <div className="row g-3 mb-3">
            <div className="col-md-4">
              <label className="form-label">รหัสพนักงาน</label>
              <input className="form-control" value={form.employeeCode} onChange={(e) => setForm({ ...form, employeeCode: e.target.value })} />
            </div>
            <div className="col-md-4">
              <label className="form-label">ตำแหน่ง</label>
              <input className="form-control" value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} />
            </div>
            <div className="col-md-4">
              <label className="form-label">ฝ่าย/แผนก</label>
              <input className="form-control" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
            </div>
          </div>

          <div className="row g-3 mb-3">
            <div className="col-md-6">
              <label className="form-label">วันที่เริ่มเข้าทำงาน</label>
              <input type="date" className="form-control" value={form.startWorkDate} onChange={(e) => setForm({ ...form, startWorkDate: e.target.value })} />
            </div>
            <div className="col-md-6">
              <label className="form-label">เขียนที่</label>
              <input className="form-control" value={form.writeAt} onChange={(e) => setForm({ ...form, writeAt: e.target.value })} placeholder="สถานที่" />
            </div>
          </div>

          <hr className="my-3" />

          <div className="row g-3 mb-3">
            <div className="col-md-6">
              <label className="form-label">วันที่ลาออก</label>
              <input type="date" className="form-control" value={form.resignationDate} onChange={(e) => setForm({ ...form, resignationDate: e.target.value })} required />
            </div>
            <div className="col-md-6">
              <label className="form-label">วันสุดท้ายของการทำงาน</label>
              <input type="date" className="form-control" value={form.lastWorkingDate} onChange={(e) => setForm({ ...form, lastWorkingDate: e.target.value })} required />
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label">เหตุผลในการลาออก</label>
            <textarea className="form-control" rows="3" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} required />
          </div>

          <button type="submit" className="btn btn-danger w-100" disabled={submitting}>
            {submitting ? "กำลังส่ง..." : "ส่งใบลาออก"}
          </button>
        </form>
      </div>
    </div>
  );
}
