"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FiArrowLeft, FiCheck, FiX } from "react-icons/fi";
import api from "@/lib/api";

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [lineUserId, setLineUserId] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (!stored) { router.push("/login"); return; }
    const u = JSON.parse(stored);
    setUser(u);
    api.get("/auth/me").then((res) => {
      setProfile(res.data);
      if (res.data.lineUserId) setLineUserId(res.data.lineUserId);
    }).catch(() => router.push("/login"));
  }, [router]);

  const handleLink = async () => {
    if (!lineUserId.trim()) return;
    setSaving(true);
    setMessage("");
    try {
      const res = await api.post("/auth/line-link", { lineUserId: lineUserId.trim() });
      setMessage(res.data.message);
      const me = await api.get("/auth/me");
      setProfile(me.data);
      const stored = JSON.parse(localStorage.getItem("user"));
      stored.lineUserId = lineUserId.trim();
      localStorage.setItem("user", JSON.stringify(stored));
    } catch (err) {
      setMessage(err.response?.data?.message || "เกิดข้อผิดพลาด");
    } finally {
      setSaving(false);
    }
  };

  const handleUnlink = async () => {
    setSaving(true);
    setMessage("");
    try {
      const res = await api.delete("/auth/line-link");
      setMessage(res.data.message);
      setLineUserId("");
      const me = await api.get("/auth/me");
      setProfile(me.data);
      const stored = JSON.parse(localStorage.getItem("user"));
      delete stored.lineUserId;
      localStorage.setItem("user", JSON.stringify(stored));
    } catch (err) {
      setMessage(err.response?.data?.message || "เกิดข้อผิดพลาด");
    } finally {
      setSaving(false);
    }
  };

  if (!profile) return null;

  const isLinked = !!profile.lineUserId;

  return (
    <div className="container py-4" style={{ maxWidth: "600px" }}>
      <div className="d-flex align-items-center gap-3 mb-4">
        <button className="btn btn-outline-secondary btn-sm" onClick={() => router.push("/dashboard")}>
          <FiArrowLeft /> กลับ
        </button>
        <h4 className="mb-0">โปรไฟล์ของฉัน</h4>
      </div>

      {/* User Info */}
      <div className="card p-4 mb-4">
        <h5>ข้อมูลผู้ใช้</h5>
        <table className="table table-borderless mt-3" style={{ color: "#fff" }}>
          <tbody>
            <tr><td style={{ width: "140px" }}>ชื่อผู้ใช้</td><td><strong>{profile.username}</strong></td></tr>
            <tr><td>บทบาท</td><td>{profile.role === "admin" ? "ผู้ดูแลระบบ" : profile.role === "employee" ? "พนักงาน" : profile.role === "hr" ? "เจ้าหน้าที่บุคคล" : profile.role === "supervisor" ? "ผู้บังคับบัญชา" : "ผู้อนุมัติ"}</td></tr>
            <tr>
              <td>พนักงาน</td>
              <td>
                {profile.employee ? (
                  <span>{profile.employee.firstName} {profile.employee.lastName} ({profile.employee.employeeCode})</span>
                ) : (
                  <span className="text-warning">ยังไม่ได้เชื่อมต่อ</span>
                )}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* LINE Connection */}
      <div className="card p-4 mb-4">
        <h5>เชื่อมต่อ LINE</h5>
        <p className="text-muted mt-2" style={{ fontSize: "0.85rem", color: "#aaa !important" }}>
          เพิ่มเพื่อน LINE Official Account ของบริษัท → ส่งข้อความอะไรก็ได้ → Bot จะตอบ LINE User ID กลับมา → Copy มาวางด้านล่าง
        </p>

        {isLinked ? (
          <div className="d-flex align-items-center justify-content-between mt-3">
            <div>
              <span className="badge bg-success me-2"><FiCheck /> เชื่อมต่อแล้ว</span>
              <code style={{ color: "#fff" }}>{profile.lineUserId}</code>
            </div>
            <button className="btn btn-outline-danger btn-sm" onClick={handleUnlink} disabled={saving}>
              <FiX /> ยกเลิกการเชื่อมต่อ
            </button>
          </div>
        ) : (
          <div className="d-flex gap-2 mt-3">
            <input
              type="text"
              className="form-control"
              placeholder="กรอก LINE User ID"
              value={lineUserId}
              onChange={(e) => setLineUserId(e.target.value)}
            />
            <button className="btn btn-primary" onClick={handleLink} disabled={saving || !lineUserId.trim()}>
              {saving ? "กำลังบันทึก..." : "บันทึก"}
            </button>
          </div>
        )}

        {message && (
          <div className={`alert mt-3 mb-0 ${message.includes("สำเร็จ") ? "alert-success" : "alert-danger"} py-2`}>
            {message}
          </div>
        )}
      </div>
    </div>
  );
}
