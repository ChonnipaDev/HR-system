"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";

const periods = ["week", "month", "year"];
const periodLabels = { week: "1 สัปดาห์", month: "1 เดือน", year: "1 ปี" };
const leaveTypeLabels = { "ลาป่วย": "ลาป่วย", "ลากิจส่วนตัว": "ลากิจส่วนตัว", "ลาคลอดบุตร": "ลาคลอดบุตร" };
const statusLabels = {
  pending: "รอตรวจสอบ", checked: "รอหัวหน้า", reviewed: "รออนุมัติ",
  approved: "อนุมัติ", denied: "ไม่อนุมัติ", draft: "ร่าง",
};

export default function ReportsPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [activePeriod, setActivePeriod] = useState("year");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (!stored) return router.push("/login");
    const u = JSON.parse(stored);
    if (u.role === "employee") return router.push("/dashboard");
    setUser(u);
  }, [router]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get("/dashboard/stats");
        setStats(res.data);
      } catch {
        setStats(null);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (!user) return null;

  const period = stats?.[activePeriod];
  const leaves = period?.leaves;
  const resigns = period?.resignations;

  return (
    <div className="container py-4">
      <button className="btn btn-outline-secondary mb-3" onClick={() => router.push("/dashboard")}>← กลับ</button>
      <h3 className="mb-4" style={{ color: "var(--light-blue)" }}>📊 รายงานสถิติ</h3>

      {/* Period tabs */}
      <div className="d-flex gap-2 mb-4">
        {periods.map((p) => (
          <button
            key={p}
            className={`btn ${activePeriod === p ? "btn-primary" : "btn-outline-primary"}`}
            onClick={() => setActivePeriod(p)}
          >
            {periodLabels[p]}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-muted">กำลังโหลด...</p>
      ) : !stats ? (
        <p className="text-muted">ไม่สามารถโหลดข้อมูลสถิติได้</p>
      ) : (
        <>
          {/* Summary cards */}
          <div className="row g-3 mb-4">
            <SummaryCard label="ยื่นใบลาทั้งหมด" value={leaves?.total ?? 0} color="#1565C0" />
            <SummaryCard label="อนุมัติ" value={leaves?.byStatus?.approved ?? 0} color="#28a745" />
            <SummaryCard label="ไม่อนุมัติ" value={leaves?.byStatus?.denied ?? 0} color="#dc3545" />
            <SummaryCard label="รอดำเนินการ" value={(leaves?.byStatus?.pending ?? 0) + (leaves?.byStatus?.checked ?? 0) + (leaves?.byStatus?.reviewed ?? 0)} color="#ffc107" />
          </div>

          {/* Leave by type */}
          <div className="card p-4 mb-4">
            <h5 className="mb-3" style={{ color: "var(--light-blue)" }}>📅 การลาแยกตามประเภท</h5>
            {leaves?.byType && Object.keys(leaves.byType).length > 0 ? (
              <div className="row g-3">
                {Object.entries(leaves.byType).map(([type, count]) => (
                  <div key={type} className="col-md-4">
                    <div className="d-flex justify-content-between align-items-center leave-type-item">
                      <span>{leaveTypeLabels[type] || type}</span>
                      <span className="badge bg-primary" style={{ fontSize: 16 }}>{count}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted">ไม่มีข้อมูล</p>
            )}
          </div>

          {/* Leave by status */}
          <div className="card p-4 mb-4">
            <h5 className="mb-3" style={{ color: "var(--light-blue)" }}>📋 สถานะใบลาทั้งหมด</h5>
            {leaves?.byStatus && Object.keys(leaves.byStatus).length > 0 ? (
              <table className="table table-hover">
                <thead>
                  <tr>
                    <th>สถานะ</th>
                    <th>จำนวน</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(leaves.byStatus).map(([status, count]) => (
                    <tr key={status}>
                      <td>{statusLabels[status] || status}</td>
                      <td><span className="badge bg-secondary">{count}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="text-muted">ไม่มีข้อมูล</p>
            )}
          </div>

          {/* Resignations */}
          <div className="card p-4 mb-4">
            <h5 className="mb-3" style={{ color: "var(--light-blue)" }}>🚪 ใบลาออก</h5>
            <div className="row g-3 mb-3">
              <SummaryCard label="ยื่นลาออกทั้งหมด" value={resigns?.total ?? 0} color="#6f42c1" />
              <SummaryCard label="อนุมัติ" value={resigns?.byStatus?.approved ?? 0} color="#28a745" />
              <SummaryCard label="ไม่อนุมัติ" value={resigns?.byStatus?.denied ?? 0} color="#dc3545" />
              <SummaryCard label="รอพิจารณา" value={resigns?.byStatus?.pending ?? 0} color="#ffc107" />
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function SummaryCard({ label, value, color }) {
  return (
    <div className="col-md-3">
      <div className="card p-3 text-center">
        <div style={{ fontSize: 28, fontWeight: "bold", color }}>{value}</div>
        <div className="text-muted" style={{ fontSize: "0.85rem" }}>{label}</div>
      </div>
    </div>
  );
}
