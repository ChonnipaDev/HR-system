"use client";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import api from "@/lib/api";
import { downloadPdf } from "@/lib/generatePdf";

export default function LeavePreviewPage() {
  const { id } = useParams();
  const router = useRouter();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [logoUrl, setLogoUrl] = useState(null);
  const docRef = useRef(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get(`/leave/${id}`);
        setData(res.data);
      } catch {
        alert("ไม่พบข้อมูลใบลานี้");
        router.push("/dashboard");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, router]);

  useEffect(() => {
    const base = process.env.NEXT_PUBLIC_API_URL || "";
    fetch(base + "/api/logo").then((r) => {
      if (r.ok) setLogoUrl(base + "/api/logo?" + Date.now());
    }).catch(() => {});
  }, []);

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
      await downloadPdf(docRef.current, `ใบลา-${data?.employeeName || id}.pdf`);
    } catch (err) {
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
        {/* Logo */}
        {logoUrl && (
          <div style={{ textAlign: "center", marginBottom: 12 }}>
            <img src={logoUrl} alt="logo" style={{ maxHeight: 80, maxWidth: 200 }} />
          </div>
        )}
        {/* Title */}
        <h1 style={{ textAlign: "center", fontSize: 22, fontWeight: "bold", margin: "0 0 2px 0", letterSpacing: 1 }}>ใบ{d.leaveType}</h1>
        <p style={{ textAlign: "center", fontSize: 12, color: "#666", margin: "0 0 16px 0" }}>({d.leaveType === "ลาป่วย" ? "Sick Leave" : d.leaveType === "ลาคลอดบุตร" ? "Maternity Leave" : "Personal Leave"} Form)</p>

        {/* Upper section */}
        <div style={{ display: "flex", justifyContent: "space-between", gap: 20, marginBottom: 8 }}>
          <div>
            <Line label="เรื่อง" value={d.subject} />
            <Line label="เรียน" value={d.attention} />
          </div>
          <div style={{ textAlign: "right", whiteSpace: "nowrap" }}>
            <Line label="เขียนที่" value={d.writeAt} />
            <Line label="วันที่" value={fmtDate(d.writeDate)} />
          </div>
        </div>

        {/* Employee info */}
        <Line label="ข้าพเจ้า" value={d.employeeName} suffix={`ตำแหน่ง ${fmt(d.position)}`} />

        <div style={{ height: 8 }} />

        {/* Leave type */}
        <div style={{ marginBottom: 8 }}>
          {["ลาป่วย", "ลากิจส่วนตัว", "ลาคลอดบุตร"].map((t) => (
            <span key={t} style={{ marginRight: 16 }}>[{d.leaveType === t ? "✓" : " "}] {t}</span>
          ))}
        </div>
        <Line pre="ขอลา" preVal={fmt(d.leaveType)} suffix={`เนื่องจาก ${fmt(d.reason)}`} />

        <div style={{ height: 4 }} />
        <p style={{ margin: 0 }}>
          ตั้งแต่วันที่ <span style={u}>{fmtShortDate(d.startDate)}</span> ถึงวันที่ <span style={u}>{fmtShortDate(d.endDate)}</span> มีกำหนด <span style={u}>{d.totalDays}</span> วัน
        </p>

        <div style={{ height: 8 }} />
        <p style={{ margin: 0 }}>
          ข้าพเจ้าได้ลา <span style={u}>{fmt(d.previousLeaveType)}</span> ครั้งสุดท้ายตั้งแต่วันที่ <span style={u}>{fmtShortDate(d.previousStartDate)}</span> ถึงวันที่ <span style={u}>{fmtShortDate(d.previousEndDate)}</span> มีกำหนด <span style={u}>{d.previousTotalDays ?? "..."}</span> วัน
        </p>

        <div style={{ height: 8 }} />
        <Line label="ในระหว่างลาจะติดต่อข้าพเจ้าได้ที่" value={d.contactAddress} />
        <Line label="หมายเลขโทรศัพท์" value={d.phone} />

        {/* Employee signature */}
        <div style={{ height: 12 }} />
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <span>ลงชื่อ</span>
            {d.employeeSignature ? (
              <img src={d.employeeSignature} alt="signature" style={{ height: 50, display: "inline-block" }} />
            ) : (
              <span style={{ ...u, minWidth: 200 }}>&nbsp;</span>
            )}
          </div>
          <div style={{ marginTop: 2 }}>({fmt(d.employeePrintedName)})</div>
        </div>

        <div style={{ height: 16 }} />
        <hr style={{ border: "none", borderTop: "1px dashed #999" }} />

        {/* Bottom two columns */}
        <div style={{ display: "flex", gap: 30, marginTop: 8 }}>
          {/* Left: Statistics + Checker */}
          <div style={{ flex: 1 }}>
            <h3 style={{ fontSize: 16, fontWeight: "bold", textAlign: "center", margin: "0 0 8px 0" }}>สถิติการลาในปีงบประมาณนี้</h3>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14, marginBottom: 12 }}>
              <thead>
                <tr>
                  <th style={th}>ประเภทลา</th>
                  <th style={th}>ลามาแล้ว</th>
                  <th style={th}>ลาครั้งนี้</th>
                  <th style={th}>รวมเป็น</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { label: "ป่วย", used: d.sickLeaveUsed, curr: d.sickLeaveCurrent, total: d.sickLeaveTotal },
                  { label: "กิจส่วนตัว", used: d.personalLeaveUsed, curr: d.personalLeaveCurrent, total: d.personalLeaveTotal },
                  { label: "คลอดบุตร", used: d.maternityLeaveUsed, curr: d.maternityLeaveCurrent, total: d.maternityLeaveTotal },
                ].map((r) => (
                  <tr key={r.label}>
                    <td style={td}>{r.label}</td>
                    <td style={td}>{r.used}</td>
                    <td style={td}>{r.curr}</td>
                    <td style={td}>{r.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <span>(ลงชื่อ)</span>
                {d.checkerSignature ? <img src={d.checkerSignature} alt="checker sig" style={{ height: 45 }} /> : <span style={{ ...u, minWidth: 150 }}>&nbsp;</span>}
              </div>
              <div style={{ marginTop: 2 }}>({fmt(d.checkerName)})</div>
            </div>
            <p style={{ margin: "2px 0" }}>ผู้ตรวจสอบ ตำแหน่ง {fmt(d.checkerPosition)}</p>
            <p style={{ margin: 0, fontSize: 14 }}>วันที่ {fmtShortDate(d.checkDate)}</p>
          </div>

          {/* Right: Supervisor + Approver */}
          <div style={{ flex: 1 }}>
            <h3 style={{ fontSize: 16, fontWeight: "bold", textAlign: "center", margin: "0 0 8px 0" }}>ความเห็นของผู้บังคับบัญชา</h3>
            <p style={{ whiteSpace: "pre-wrap", margin: "0 0 8px 0", minHeight: 40, borderBottom: "1px solid #999" }}>{d.supervisorOpinion || "..."}</p>

            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <span>ลงชื่อ</span>
                {d.supervisorSignature ? <img src={d.supervisorSignature} alt="sup sig" style={{ height: 45 }} /> : <span style={{ ...u, minWidth: 150 }}>&nbsp;</span>}
              </div>
              <div style={{ marginTop: 2 }}>({fmt(d.supervisorName)})</div>
            </div>
            <p style={{ margin: "2px 0" }}>ตำแหน่ง {fmt(d.supervisorPosition)}</p>
            <p style={{ margin: "0 0 12px 0", fontSize: 14 }}>วันที่ {fmtShortDate(d.supervisorDate)}</p>

            {/* Command box */}
            <div style={{ border: "2px solid #000", padding: 14, borderRadius: 2 }}>
              <h4 style={{ fontSize: 15, fontWeight: "bold", textAlign: "center", margin: "0 0 4px 0" }}>คำสั่ง</h4>
              <p style={{ margin: "0 0 4px 0" }}>
                [{d.status === "approved" ? "✓" : " "}] อนุญาต [{d.status === "denied" ? "✓" : " "}] ไม่อนุญาต
              </p>
              <p style={{ whiteSpace: "pre-wrap", minHeight: 30, borderBottom: "1px solid #999", marginBottom: 8 }}>{d.approvalNotes || ""}</p>

              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <span>ลงชื่อ</span>
                  {d.approverSignature ? <img src={d.approverSignature} alt="approver sig" style={{ height: 45 }} /> : <span style={{ ...u, minWidth: 150 }}>&nbsp;</span>}
                </div>
                <div style={{ marginTop: 2 }}>({fmt(d.approverName)})</div>
              </div>
              <p style={{ margin: "2px 0" }}>ตำแหน่ง {fmt(d.approverPosition)}</p>
              <p style={{ margin: 0, fontSize: 14 }}>วันที่ {fmtShortDate(d.approvalDate)}</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

const u = { display: "inline-block", minWidth: 120, borderBottom: "1px dotted #999", padding: "0 4px" };
const th = { border: "1px solid #000", padding: "6px 8px", textAlign: "center", fontWeight: "bold", fontSize: 14 };
const td = { border: "1px solid #000", padding: 8, height: 30 };

function Line({ label, value, pre, preVal, suffix }) {
  return (
    <div style={{ marginBottom: 6, display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: 2 }}>
      {pre && <span>{pre}</span>}
      {preVal && <span style={u}>{preVal}</span>}
      {label && <span style={{ whiteSpace: "nowrap" }}>{label}</span>}
      {value && <span style={u}>{value}</span>}
      {suffix && <span>{suffix}</span>}
    </div>
  );
}
