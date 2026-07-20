"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FiFileText, FiCalendar, FiLogOut, FiUserPlus, FiPrinter, FiCheckCircle, FiMessageSquare, FiShield, FiUser, FiBarChart2 } from "react-icons/fi";
import NotificationBell from "@/components/NotificationBell";
import ThemeToggle from "@/components/ThemeToggle";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (!stored) {
      router.push("/login");
      return;
    }
    setUser(JSON.parse(stored));
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  };

  if (!user) return null;

  const role = user.role;

  const iconClass = (color) => `mb-3 ${color}`;

  return (
    <div className="container py-4">
      {/* Header */}
      <div className="dash-header d-flex justify-content-between align-items-center">
        <div>
          <h2>ระบบ HR Forms</h2>
          <span className="badge">{role === "admin" ? "ผู้ดูแลระบบ" : role === "employee" ? "พนักงาน" : role === "hr" ? "เจ้าหน้าที่บุคคล" : role === "supervisor" ? "ผู้บังคับบัญชา" : "ผู้อนุมัติ"}</span>
        </div>
        <div className="d-flex align-items-center gap-3">
          <div className="user-info d-flex align-items-center gap-2" style={{ cursor: "pointer" }} onClick={() => router.push("/profile")} title="โปรไฟล์ของฉัน">
            <FiUser size={16} />
            <span>{user.username}</span>
            <span style={{ opacity: 0.6, fontSize: "0.75rem" }}>({role})</span>
          </div>
          <ThemeToggle />
          <NotificationBell />
          <button className="btn btn-outline-danger btn-sm" onClick={handleLogout}>
            <FiLogOut /> ออกจากระบบ
          </button>
        </div>
      </div>

      {/* Menu cards */}
      <div className="row g-4 mb-5">
        {(role === "employee" || role === "admin") && (
          <div className="col-md-4">
            <div className="card card-menu text-center p-4 h-100" onClick={() => router.push("/leave/new")}>
              <div className="card-body">
                <FiCalendar size={44} className={iconClass("text-primary")} />
                <h5>ยื่นใบลางาน</h5>
                <p className="text-muted" style={{ fontSize: "0.85rem" }}>กรอกข้อมูลผู้ขอลาและส่งให้ HR ตรวจสอบ</p>
              </div>
            </div>
          </div>
        )}
        {(role === "hr" || role === "admin") && (
          <div className="col-md-4">
            <div className="card card-menu text-center p-4 h-100" onClick={() => router.push("/leave/hr")}>
              <div className="card-body">
                <FiCheckCircle size={44} className={iconClass("text-primary")} />
                <h5>ตรวจสอบใบลา (HR)</h5>
                <p className="text-muted" style={{ fontSize: "0.85rem" }}>ตรวจสอบและส่งต่อให้ผู้บังคับบัญชา</p>
              </div>
            </div>
          </div>
        )}
        {(role === "supervisor" || role === "admin") && (
          <div className="col-md-4">
            <div className="card card-menu text-center p-4 h-100" onClick={() => router.push("/leave/supervisor")}>
              <div className="card-body">
                <FiMessageSquare size={44} className={iconClass("text-primary")} />
                <h5>พิจารณาใบลา</h5>
                <p className="text-muted" style={{ fontSize: "0.85rem" }}>ให้ความเห็นและส่งต่อให้ผู้อนุมัติ</p>
              </div>
            </div>
          </div>
        )}
        {(role === "approver" || role === "admin") && (
          <div className="col-md-4">
            <div className="card card-menu text-center p-4 h-100" onClick={() => router.push("/leave/approve")}>
              <div className="card-body">
                <FiShield size={44} className={iconClass("text-primary")} />
                <h5>อนุมัติใบลา</h5>
                <p className="text-muted" style={{ fontSize: "0.85rem" }}>อนุมัติหรือไม่อนุมัติใบลาที่ส่งมา</p>
              </div>
            </div>
          </div>
        )}
        {role === "admin" && (
          <div className="col-md-4">
            <div className="card card-menu text-center p-4 h-100" onClick={() => router.push("/application")}>
              <div className="card-body">
                <FiFileText size={44} className={iconClass("text-primary")} />
                <h5>ใบสมัครงาน</h5>
                <p className="text-muted" style={{ fontSize: "0.85rem" }}>กรอกใบสมัครงานสำหรับผู้สมัครใหม่</p>
              </div>
            </div>
          </div>
        )}
        {(role === "employee" || role === "admin") && (
          <div className="col-md-4">
            <div className="card card-menu text-center p-4 h-100" onClick={() => router.push("/resign")}>
              <div className="card-body">
                <FiUserPlus size={44} className={iconClass("text-danger")} />
                <h5>ใบลาออก</h5>
                <p className="text-muted" style={{ fontSize: "0.85rem" }}>กรอกใบลาออกสำหรับพนักงาน</p>
              </div>
            </div>
          </div>
        )}
        {/* Employee-only: My records */}
        {role === "employee" && (
          <>
            <div className="col-md-4">
              <div className="card card-menu text-center p-4 h-100" onClick={() => router.push("/my/leaves")}>
                <div className="card-body">
                  <FiCalendar size={44} className={iconClass("text-info")} />
                  <h5>📋 ใบลาของฉัน</h5>
                  <p className="text-muted" style={{ fontSize: "0.85rem" }}>ดูประวัติใบลาทั้งหมดของฉัน</p>
                </div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card card-menu text-center p-4 h-100" onClick={() => router.push("/my/resignations")}>
                <div className="card-body">
                  <FiUserPlus size={44} className={iconClass("text-info")} />
                  <h5>🚪 ใบลาออกของฉัน</h5>
                  <p className="text-muted" style={{ fontSize: "0.85rem" }}>ดูประวัติใบลาออกของฉัน</p>
                </div>
              </div>
            </div>
          </>
        )}
        {role === "admin" && (
          <>
            <div className="col-md-4">
              <div className="card card-menu text-center p-4 h-100" onClick={() => router.push("/admin/users")}>
                <div className="card-body">
                  <FiUserPlus size={44} className={iconClass("text-primary")} />
                  <h5>จัดการผู้ใช้</h5>
                  <p className="text-muted" style={{ fontSize: "0.85rem" }}>สร้างบัญชี HR, หัวหน้า, ผู้อนุมัติ</p>
                </div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card card-menu text-center p-4 h-100" onClick={() => router.push("/admin/logo")}>
                <div className="card-body">
                  <FiPrinter size={44} className={iconClass("text-primary")} />
                  <h5>ตั้งค่าโลโก้</h5>
                  <p className="text-muted" style={{ fontSize: "0.85rem" }}>อัปโหลดโลโก้บริษัทสำหรับเอกสาร PDF</p>
                </div>
              </div>
            </div>
          </>
        )}
        {(role === "admin" || role === "hr") && (
          <div className="col-md-4">
            <div className="card card-menu text-center p-4 h-100" onClick={() => window.open("/printable/leave-form", "_blank")}>
              <div className="card-body">
                <FiPrinter size={44} className={iconClass("text-primary")} />
                <h5>พิมพ์แบบฟอร์มใบลา</h5>
                <p className="text-muted" style={{ fontSize: "0.85rem" }}>แบบฟอร์มใบลาสำหรับพิมพ์ (PDF)</p>
              </div>
            </div>
          </div>
        )}
        {role !== "employee" && (
          <div className="col-md-4">
            <div className="card card-menu text-center p-4 h-100" onClick={() => router.push("/dashboard/reports")}>
              <div className="card-body">
                <FiBarChart2 size={44} className={iconClass("text-primary")} />
                <h5>รายงานสถิติ</h5>
                <p className="text-muted" style={{ fontSize: "0.85rem" }}>ดูสถิติการลาและการลาออกแยกตามช่วงเวลา</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* History */}
      <div className="card card-history p-4" style={{ background: "#fff", border: "1px solid #e5e7eb" }}>
        <h5 className="mb-3" style={{ color: "var(--dark-blue)" }}>ประวัติการทำรายการล่าสุด</h5>
        <HistoryTables role={role} />
      </div>
    </div>
  );
}

function HistoryTables({ role }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const api = (await import("@/lib/api")).default;
        const role = localStorage.getItem("user") ? JSON.parse(localStorage.getItem("user")).role : "";
        const isEmployee = role === "employee";

        const [apps, leaves, resigns] = await Promise.all([
          api.get("/applications"),
          api.get(isEmployee ? "/leave/my" : "/leave"),
          api.get(isEmployee ? "/resignations/my" : "/resignations"),
        ]);

        const items = [
          ...apps.data.map((a) => ({ ...a, type: "ใบสมัครงาน" })),
          ...leaves.data.map((l) => ({ ...l, type: "ใบลางาน" })),
          ...resigns.data.map((r) => ({ ...r, type: "ใบลาออก" })),
        ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 10);

        setData(items);
      } catch {
        setData([]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <p className="text-muted">กำลังโหลด...</p>;
  if (data.length === 0) return <p className="text-muted">ยังไม่มีรายการ</p>;

  const getPreviewLink = (item) => {
    if (item.type === "ใบลางาน" && item.id) return `/leave/${item.id}/preview`;
    if (item.type === "ใบสมัครงาน" && item.id) return `/application/${item.id}`;
    if (item.type === "ใบลาออก" && item.id) return `/resign/${item.id}`;
    return null;
  };

  return (
    <table className="table table-hover">
      <thead>
        <tr>
          <th>ประเภท</th>
          <th>ชื่อ</th>
          <th>วันที่</th>
          <th>สถานะ</th>
          <th className="text-center">เอกสาร</th>
        </tr>
      </thead>
      <tbody>
        {data.map((item, i) => {
          const link = getPreviewLink(item);
          return (
            <tr key={i}>
              <td>{item.type}</td>
              <td>{item.firstName || item.employeeName || `${item.firstName} ${item.lastName}`}</td>
              <td>{new Date(item.createdAt).toLocaleDateString("th-TH")}</td>
              <td>
                <span className={`badge ${
                  item.status === "pending" ? "bg-warning" :
                  item.status === "approved" ? "bg-success" :
                  item.status === "denied" ? "bg-danger" :
                  item.status === "checked" ? "bg-info" :
                  item.status === "reviewed" ? "bg-secondary" :
                  "bg-dark text-light"
                }`}>
                  {item.status === "pending" ? "รอตรวจสอบ" :
                   item.status === "checked" ? "รอหัวหน้า" :
                   item.status === "reviewed" ? "รออนุมัติ" :
                   item.status === "approved" ? "อนุมัติ" :
                   item.status === "denied" ? "ไม่อนุมัติ" : item.status}
                </span>
              </td>
              <td className="text-center">
                {link ? (
                  <button className="btn btn-sm btn-outline-primary" onClick={() => window.open(link, "_blank")}>
                    📄 PDF
                  </button>
                ) : (
                  <span className="text-muted">-</span>
                )}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
