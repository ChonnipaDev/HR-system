"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";

export default function MyLeavesPage() {
  const router = useRouter();
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (!stored) return router.push("/login");
    const user = JSON.parse(stored);
    if (user.role !== "employee") return router.push("/dashboard");

    const fetch = async () => {
      try {
        const res = await api.get("/leave/my");
        setLeaves(res.data);
      } catch {
        setLeaves([]);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [router]);

  const statusBadge = (status) => {
    const map = {
      pending: "bg-warning", checked: "bg-info", reviewed: "bg-secondary",
      approved: "bg-success", denied: "bg-danger", draft: "bg-dark text-light",
    };
    const label = {
      pending: "รอตรวจสอบ", checked: "รอหัวหน้า", reviewed: "รออนุมัติ",
      approved: "อนุมัติ", denied: "ไม่อนุมัติ", draft: "ร่าง",
    };
    return <span className={`badge ${map[status] || "bg-dark text-light"}`}>{label[status] || status}</span>;
  };

  return (
    <div className="container py-4">
      <button className="btn btn-outline-secondary mb-3" onClick={() => router.push("/dashboard")}>← กลับ</button>
      <h3 className="mb-4">📋 ใบลาของฉัน</h3>

      {loading ? (
        <p className="text-muted">กำลังโหลด...</p>
      ) : leaves.length === 0 ? (
        <p className="text-muted">ยังไม่มีรายการใบลา</p>
      ) : (
        <table className="table table-hover">
          <thead>
            <tr>
              <th>#</th>
              <th>ประเภท</th>
              <th>วันที่เริ่ม</th>
              <th>วันที่สิ้นสุด</th>
              <th>จำนวนวัน</th>
              <th>สถานะ</th>
              <th className="text-center">เอกสาร</th>
            </tr>
          </thead>
          <tbody>
            {leaves.map((l) => (
              <tr key={l.id}>
                <td>{l.id}</td>
                <td>{l.leaveType}</td>
                <td>{l.startDate ? new Date(l.startDate).toLocaleDateString("th-TH") : "-"}</td>
                <td>{l.endDate ? new Date(l.endDate).toLocaleDateString("th-TH") : "-"}</td>
                <td>{l.totalDays}</td>
                <td>{statusBadge(l.status)}</td>
                <td className="text-center">
                  <button className="btn btn-sm btn-outline-primary" onClick={() => window.open(`/leave/${l.id}/preview`, "_blank")}>
                    📄 PDF
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
