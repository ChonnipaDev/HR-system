"use client";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import api from "@/lib/api";
import { downloadPdf } from "@/lib/generatePdf";

export default function ResignPreviewPage() {
  const { id } = useParams();
  const router = useRouter();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pdfLoading, setPdfLoading] = useState(false);
  const docRef = useRef(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get(`/resignations/${id}`);
        setData(res.data);
      } catch {
        alert("ไม่พบข้อมูลใบลาออกนี้");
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
      await downloadPdf(docRef.current, `ใบลาออก-${data?.employeeName || id}.pdf`);
    } catch {
      alert("เกิดข้อผิดพลาดในการสร้าง PDF");
    } finally {
      setPdfLoading(false);
    }
  };

  if (loading) return <div className="text-center py-5">กำลังโหลด...</div>;
  if (!data) return null;

  const d = data;
  const fmt = (val) => val || "";
  const fmtDate = (val) => val ? new Date(val).toLocaleDateString("th-TH", { day: "numeric", month: "long", year: "numeric" }) : "";
  const fmtShortDate = (val) => val ? new Date(val).toLocaleDateString("th-TH", { day: "numeric", month: "numeric", year: "numeric" }) : "";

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
        {/* Title */}
        <h1 style={{ textAlign: "center", fontSize: 22, fontWeight: "bold", margin: "0 0 20px 0", letterSpacing: 1 }}>
          หนังสือแจ้งความประสงค์ลาออก
        </h1>

        {/* Upper section: writeAt left, date right */}
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
          <div>
            <Line label="เขียนที่" value={fmt(d.writeAt)} extraLines />
          </div>
          <div style={{ textAlign: "right", whiteSpace: "nowrap" }}>
            <span>วันที่ </span><span style={u}>{fmtDate(d.resignationDate)}</span>
          </div>
        </div>

        {/* To */}
        <p style={{ margin: "0 0 16px 0" }}>
          เรียน ผู้จัดการฝ่ายทรัพยากรบุคคล / กรรมการผู้จัดการ
        </p>

        {/* Body */}
        <p style={{ margin: "0 0 4px 0", textIndent: 40 }}>
          ข้าพเจ้า ({fmt(d.title)}) <span style={u}>{fmt(d.employeeName)}</span>
          {" "}รหัสพนักงาน <span style={u}>{fmt(d.employeeCode)}</span>
          {" "}ตำแหน่ง <span style={u}>{fmt(d.position)}</span>
          {" "}ฝ่าย/แผนก <span style={u}>{fmt(d.department)}</span>
        </p>
        <p style={{ margin: "0 0 16px 0", textIndent: 40 }}>
          วันที่เริ่มเข้าทำงาน <span style={u}>{fmtDate(d.startWorkDate)}</span>
        </p>

        <p style={{ margin: "0 0 16px 0", textIndent: 40 }}>
          มีความประสงค์ขอลาออกจากการเป็นพนักงานของบริษัท เนื่องจาก <span style={{ ...u, minWidth: 400 }}>{fmt(d.reason)}</span>
        </p>

        <p style={{ margin: "0 0 24px 0", textIndent: 40 }}>
          โดยขอให้การลาออกนี้มีผลตั้งแต่วันที่ <span style={u}>{fmtShortDate(d.resignationDate)}</span> เป็นต้นไป
        </p>

        <p style={{ margin: "0 0 32px 0", textIndent: 40 }}>
          {d.lastWorkingDate ? (
            <>วันสุดท้ายของการทำงานคือวันที่ <span style={u}>{fmtShortDate(d.lastWorkingDate)}</span></>
          ) : null}
        </p>

        <p style={{ margin: "0 0 4px 0", textAlign: "right" }}>
          จึงเรียนมาเพื่อทราบ
        </p>

        {/* Spacer */}
        <div style={{ height: 16 }} />

        {/* Signatures — right aligned */}
        <div style={{ textAlign: "right", marginTop: 8 }}>
          <p style={{ margin: "0 0 16px 0" }}>ขอแสดงความนับถือ</p>

          {/* Employee signature */}
          <SignatureBlock name={fmt(d.employeeName)} role="พนักงาน" />

          <div style={{ height: 24 }} />

          {/* Director signature */}
          <SignatureBlock name="" role="กรรมการผู้จัดการ" />

          <div style={{ height: 24 }} />

          {/* HR signature */}
          <SignatureBlock name="" role="ฝ่ายทรัพยากรบุคคล" />
        </div>
      </div>
    </div>
  );
}

const u = { display: "inline-block", minWidth: 130, borderBottom: "1px dotted #999", padding: "0 4px" };

function Line({ label, value, extraLines }) {
  return (
    <div style={{ marginBottom: 4, display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: 2 }}>
      <span style={{ whiteSpace: "nowrap" }}>{label}</span>
      <span style={u}>{value}</span>
      {extraLines && (
        <div style={{ width: "100%", height: 8 }} />
      )}
    </div>
  );
}

function SignatureBlock({ name, role }) {
  return (
    <div style={{ display: "inline-block", textAlign: "center", minWidth: 250 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 4, justifyContent: "flex-end" }}>
        <span>(ลงชื่อ)</span>
        <span style={{ ...u, minWidth: 180 }}>{name}</span>
      </div>
      <div style={{ marginTop: 2 }}>({name || "________________________"})</div>
      <div style={{ fontSize: 14 }}>{role}</div>
    </div>
  );
}
