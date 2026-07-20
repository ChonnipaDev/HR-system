"use client";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import api from "@/lib/api";
import { downloadPdf } from "@/lib/generatePdf";

export default function ApplicationPreviewPage() {
  const { id } = useParams();
  const router = useRouter();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pdfLoading, setPdfLoading] = useState(false);
  const docRef = useRef(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get(`/applications/${id}`);
        setData(res.data);
      } catch {
        alert("ไม่พบข้อมูลใบสมัครนี้");
        router.push("/dashboard");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, router]);

  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=Sarabun:ital,wght@0,400;0,700;1,400&display=swap');
      @media print {
        body { margin: 0; padding: 0; background: #fff; }
        @page { margin: 0.4in; }
        * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        .no-print { display: none !important; }
      }
      * { font-family: 'Sarabun', 'TH Sarabun New', Tahoma, sans-serif !important; }
    `;
    document.head.appendChild(style);
  }, []);

  const handleDownloadPdf = async () => {
    setPdfLoading(true);
    try {
      await downloadPdf(docRef.current, `ใบสมัครงาน-${data?.firstName || id}.pdf`);
    } catch {
      alert("เกิดข้อผิดพลาดในการสร้าง PDF");
    } finally {
      setPdfLoading(false);
    }
  };

  if (loading) return <div className="text-center py-5">กำลังโหลด...</div>;
  if (!data) return null;

  const d = data;
  const fmt = (val) => val || "________________________";
  const fmtDate = (val) => val ? new Date(val).toLocaleDateString("th-TH", { day: "numeric", month: "long", year: "numeric" }) : "____";

  return (
    <div style={{ background: "#0a0a0a", minHeight: "100vh", padding: 20, color: "#e0e0e0" }}>
      <div className="no-print" style={{ textAlign: "center", marginBottom: 16 }}>
        <button className="btn btn-primary me-2" onClick={() => window.print()}>🖨️ พิมพ์</button>
        <button className="btn btn-success me-2" onClick={handleDownloadPdf} disabled={pdfLoading}>
          {pdfLoading ? "⏳ กำลังสร้าง PDF..." : "📥 ดาวน์โหลด PDF"}
        </button>
        <button className="btn btn-outline-secondary" onClick={() => router.back()}>← กลับ</button>
      </div>

      <div ref={docRef} style={{ maxWidth: 820, margin: "0 auto", background: "#fff", padding: "40px 50px", boxShadow: "0 4px 20px rgba(0,0,0,0.15)", borderRadius: 4, fontSize: 15, lineHeight: 1.8, color: "#000" }}>
        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 12 }}>
          <div style={{ fontSize: 13, color: "#888", border: "1px solid #ccc", padding: "4px 10px", borderRadius: 4, background: "#fafafa" }}>HumanSoft</div>
        </div>

        <h1 style={{ textAlign: "center", fontSize: 22, fontWeight: "bold", margin: "0 0 4px 0", letterSpacing: 1 }}>ใบสมัครงาน</h1>
        <p style={{ textAlign: "center", fontSize: 12, color: "#666", margin: "0 0 20px 0" }}>(Job Application Form)</p>

        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 15 }}>
          <tbody>
            <tr><td style={{ ...td, width: "30%", fontWeight: "bold", background: "#f5f5f5" }}>ชื่อ</td><td style={td}>{fmt(d.firstName)}</td></tr>
            <tr><td style={{ ...td, fontWeight: "bold", background: "#f5f5f5" }}>นามสกุล</td><td style={td}>{fmt(d.lastName)}</td></tr>
            <tr><td style={{ ...td, fontWeight: "bold", background: "#f5f5f5" }}>เบอร์โทรศัพท์</td><td style={td}>{fmt(d.phone)}</td></tr>
            <tr><td style={{ ...td, fontWeight: "bold", background: "#f5f5f5" }}>ที่อยู่</td><td style={td}>{fmt(d.address)}</td></tr>
            <tr><td style={{ ...td, fontWeight: "bold", background: "#f5f5f5" }}>ตำแหน่งที่สมัคร</td><td style={td}>{fmt(d.positionApplied)}</td></tr>
            <tr><td style={{ ...td, fontWeight: "bold", background: "#f5f5f5" }}>การศึกษา</td><td style={td}>{fmt(d.education)}</td></tr>
            <tr><td style={{ ...td, fontWeight: "bold", background: "#f5f5f5" }}>ประสบการณ์</td><td style={td}>{fmt(d.experience)}</td></tr>
            <tr><td style={{ ...td, fontWeight: "bold", background: "#f5f5f5" }}>วันที่สมัคร</td><td style={td}>{fmtDate(d.appliedDate)}</td></tr>
            <tr><td style={{ ...td, fontWeight: "bold", background: "#f5f5f5" }}>สถานะ</td>
              <td style={td}>
                <span style={{
                  padding: "2px 12px", borderRadius: 4, color: "#fff", fontWeight: "bold", fontSize: 14,
                  background: d.status === "pending" ? "#ffc107" : d.status === "approved" ? "#28a745" : d.status === "denied" ? "#dc3545" : "#6c757d"
                }}>
                  {d.status === "pending" ? "รอพิจารณา" : d.status === "approved" ? "อนุมัติ" : d.status === "denied" ? "ไม่อนุมัติ" : d.status}
                </span>
              </td>
            </tr>
          </tbody>
        </table>

        <div style={{ textAlign: "right", marginTop: 24 }}>
          <p style={{ margin: 0 }}>ลงชื่อผู้สมัคร</p>
          <p style={{ margin: "4px 0", fontSize: 14, color: "#666" }}>({fmt(`${d.firstName} ${d.lastName}`)})</p>
        </div>

        <div style={{ background: "#0056b3", color: "#fff", textAlign: "center", padding: "14px 0", fontSize: 20, fontWeight: "bold", letterSpacing: 2, marginTop: 24, marginBottom: -40, marginLeft: -50, marginRight: -50, width: "calc(100% + 100px)", borderRadius: "0 0 4px 4px" }}>
          แบบฟอร์มใบสมัครงาน
        </div>
      </div>
    </div>
  );
}

const td = { border: "1px solid #000", padding: "10px 12px", verticalAlign: "top" };
