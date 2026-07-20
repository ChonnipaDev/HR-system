"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";

export default function MyResignationsPage() {
  const router = useRouter();
  const [resigns, setResigns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (!stored) return router.push("/login");
    const user = JSON.parse(stored);
    if (user.role !== "employee") return router.push("/dashboard");

    const fetch = async () => {
      try {
        const res = await api.get("/resignations/my");
        setResigns(res.data);
      } catch {
        setResigns([]);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [router]);

  const statusBadge = (status) => {
    const map = {
      pending: "bg-warning", approved: "bg-success", denied: "bg-danger",
    };
    const label = {
      pending: "รอตรวจสอบ", approved: "อนุมัติ", denied: "ไม่อนุมัติ",
    };
    return <span className={`badge ${map[status] || "bg-dark text-light"}`}>{label[status] || status}</span>;
  };

  return (
    <div className="container py-4">
      <button className="btn btn-outline-secondary mb-3" onClick={() => router.push("/dashboard")}>← กลับ</button>
      <h3 className="mb-4">🚪 ใบลาออกของฉัน</h3>

      {loading ? (
        <p className="text-muted">กำลังโหลด...</p>
      ) : resigns.length === 0 ? (
        <p className="text-muted">ยังไม่มีรายการใบลาออก</p>
      ) : (
        <table className="table table-hover">
          <thead>
            <tr>
              <th>#</th>
              <th>ชื่อ</th>
              <th>วันที่ลาออก</th>
              <th>วันสุดท้าย</th>
              <th>สถานะ</th>
              <th className="text-center">เอกสาร</th>
            </tr>
          </thead>
          <tbody>
            {resigns.map((r) => (
              <tr key={r.id}>
                <td>{r.id}</td>
                <td>{r.employeeName}</td>
                <td>{r.resignationDate ? new Date(r.resignationDate).toLocaleDateString("th-TH") : "-"}</td>
                <td>{r.lastWorkingDate ? new Date(r.lastWorkingDate).toLocaleDateString("th-TH") : "-"}</td>
                <td>{statusBadge(r.status)}</td>
                <td className="text-center">
                  <button className="btn btn-sm btn-outline-primary" onClick={() => window.open(`/resign/${r.id}`, "_blank")}>
                    📄 เอกสาร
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
