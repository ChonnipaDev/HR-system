"use client";

import { useEffect, useState, useRef } from "react";

export default function LeaveFormPrint() {
  const printRef = useRef(null);
  const [logoUrl, setLogoUrl] = useState(null);

  useEffect(() => {
    fetch("http://localhost:5000/api/logo").then((r) => {
      if (r.ok) setLogoUrl("http://localhost:5000/api/logo?" + Date.now());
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

  return (
    <div style={{ background: "#0a0a0a", minHeight: "100vh", padding: 20, color: "#e0e0e0" }}>
      <div className="no-print" style={{ textAlign: "center", marginBottom: 16 }}>
        <button className="btn btn-primary" onClick={() => window.print()}>🖨️ พิมพ์ฟอร์ม</button>
      </div>

      <div ref={printRef} style={{ maxWidth: 820, margin: "0 auto", background: "#fff", padding: "40px 50px", boxShadow: "0 4px 20px rgba(0,0,0,0.15)", borderRadius: 4, fontSize: 15, lineHeight: 1.8, color: "#000" }}>
        {/* Logo */}
        {logoUrl && (
          <div style={{ textAlign: "center", marginBottom: 12 }}>
            <img src={logoUrl} alt="logo" style={{ maxHeight: 80, maxWidth: 200 }} />
          </div>
        )}

        {/* Title */}
        <h1 style={{ textAlign: "center", fontSize: 22, fontWeight: "bold", margin: "0 0 2px 0", letterSpacing: 1 }}>
          ใบลา (ลาป่วย ลากิจส่วนตัว ลาคลอดบุตร)
        </h1>
        <p style={{ textAlign: "center", fontSize: 12, color: "#666", margin: "0 0 16px 0" }}>
          (Sick Leave / Personal Leave / Maternity Leave Form)
        </p>

        {/* Upper section */}
        <div style={{ display: "flex", justifyContent: "space-between", gap: 20, marginBottom: 8 }}>
          <div>
            <Line label="เรื่อง" value="................" />
            <Line label="เรียน" value="................" />
          </div>
          <div style={{ textAlign: "right", whiteSpace: "nowrap" }}>
            <Line label="เขียนที่" value="........" />
            <Line label="วันที่" value="........" />
          </div>
        </div>

        {/* Employee info */}
        <Line label="ข้าพเจ้า" value="................" suffix="ตำแหน่ง ................" />

        <div style={{ height: 8 }} />

        {/* Leave type checkboxes */}
        <div style={{ marginBottom: 8 }}>
          <span style={{ marginRight: 16 }}>[ ] ลาป่วย</span>
          <span style={{ marginRight: 16 }}>[ ] ลากิจส่วนตัว</span>
          <span style={{ marginRight: 16 }}>[ ] ลาคลอดบุตร</span>
        </div>
        <Line pre="ขอลา" preVal="........" suffix="เนื่องจาก ................................................" />

        <div style={{ height: 4 }} />
        <p style={{ margin: 0 }}>
          ตั้งแต่วันที่ <span style={u}>........</span> ถึงวันที่ <span style={u}>........</span> มีกำหนด <span style={u}>....</span> วัน
        </p>

        <div style={{ height: 8 }} />
        <p style={{ margin: 0 }}>
          ข้าพเจ้าได้ลา <span style={u}>........</span> ครั้งสุดท้ายตั้งแต่วันที่ <span style={u}>........</span>
          {" "}ถึงวันที่ <span style={u}>........</span> มีกำหนด <span style={u}>....</span> วัน
        </p>

        <div style={{ height: 8 }} />
        <Line label="ในระหว่างลาจะติดต่อข้าพเจ้าได้ที่" value="........................................" />
        <Line label="หมายเลขโทรศัพท์" value="................" />

        {/* Employee signature */}
        <div style={{ height: 12 }} />
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <span>ลงชื่อ</span>
            <span style={{ ...u, minWidth: 160 }}>........</span>
          </div>
          <div style={{ marginTop: 2 }}>(................)</div>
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
                <tr><td style={td}>ป่วย</td><td style={td}></td><td style={td}></td><td style={td}></td></tr>
                <tr><td style={td}>กิจส่วนตัว</td><td style={td}></td><td style={td}></td><td style={td}></td></tr>
                <tr><td style={td}>คลอดบุตร</td><td style={td}></td><td style={td}></td><td style={td}></td></tr>
              </tbody>
            </table>

            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <span>(ลงชื่อ)</span>
                <span style={{ ...u, minWidth: 120 }}>......</span>
              </div>
              <div style={{ marginTop: 2 }}>(................)</div>
            </div>
            <p style={{ margin: "2px 0" }}>ผู้ตรวจสอบ ตำแหน่ง ................</p>
            <p style={{ margin: 0, fontSize: 14 }}>วันที่ ........</p>
          </div>

          {/* Right: Supervisor + Approver */}
          <div style={{ flex: 1 }}>
            <h3 style={{ fontSize: 16, fontWeight: "bold", textAlign: "center", margin: "0 0 8px 0" }}>ความเห็นของผู้บังคับบัญชา</h3>
            <p style={{ whiteSpace: "pre-wrap", margin: "0 0 8px 0", minHeight: 40, borderBottom: "1px solid #999" }}>&nbsp;</p>

            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <span>ลงชื่อ</span>
                <span style={{ ...u, minWidth: 120 }}>......</span>
              </div>
              <div style={{ marginTop: 2 }}>(................)</div>
            </div>
            <p style={{ margin: "2px 0" }}>ตำแหน่ง ................</p>
            <p style={{ margin: "0 0 12px 0", fontSize: 14 }}>วันที่ ........</p>

            {/* Command box */}
            <div style={{ border: "2px solid #000", padding: 14, borderRadius: 2 }}>
              <h4 style={{ fontSize: 15, fontWeight: "bold", textAlign: "center", margin: "0 0 4px 0" }}>คำสั่ง</h4>
              <p style={{ margin: "0 0 4px 0" }}>
                [ ] อนุญาต [ ] ไม่อนุญาต
              </p>
              <p style={{ whiteSpace: "pre-wrap", minHeight: 30, borderBottom: "1px solid #999", marginBottom: 8 }}></p>

              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <span>ลงชื่อ</span>
                  <span style={{ ...u, minWidth: 120 }}>......</span>
                </div>
                <div style={{ marginTop: 2 }}>(................)</div>
              </div>
              <p style={{ margin: "2px 0" }}>ตำแหน่ง ................</p>
              <p style={{ margin: 0, fontSize: 14 }}>วันที่ ........</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const u = { display: "inline-block", minWidth: 60, padding: "0 4px" };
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
