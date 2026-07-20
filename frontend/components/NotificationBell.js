"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";

export default function NotificationBell() {
  const router = useRouter();
  const [unread, setUnread] = useState(0);
  const [notifs, setNotifs] = useState([]);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const fetchUnread = async () => {
    try {
      const res = await api.get("/notifications/unread-count");
      setUnread(res.data.count);
    } catch {}
  };

  const fetchAll = async () => {
    try {
      const res = await api.get("/notifications");
      setNotifs(res.data);
    } catch {}
  };

  useEffect(() => {
    fetchUnread();
    const interval = setInterval(fetchUnread, 15000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const toggle = async () => {
    if (!open) await fetchAll();
    setOpen(!open);
  };

  const markRead = async (id, link) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifs((prev) => prev.map((n) => n.id === id ? { ...n, isRead: true } : n));
      setUnread((prev) => Math.max(0, prev - 1));
    } catch {}
    router.push(link);
    setOpen(false);
  };

  const markAllRead = async () => {
    try {
      await api.put("/notifications/read-all");
      setNotifs((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnread(0);
    } catch {}
  };

  return (
    <div ref={ref} style={{ position: "relative", display: "inline-block" }}>
      <button
        className="btn position-relative"
        style={{ borderRadius: "50%", width: 44, height: 44, padding: 0, color: "rgba(255,255,255,0.85)", border: "1px solid rgba(255,255,255,0.25)", background: "transparent" }}
        onClick={toggle}
        title="การแจ้งเตือน"
      >
        🔔
        {unread > 0 && (
          <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style={{ fontSize: 11 }}>
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div
          style={{
            position: "absolute", top: 50, right: 0, width: 360,
            background: "#fff", border: "1px solid #ddd", borderRadius: 8,
            boxShadow: "0 8px 24px rgba(0,0,0,0.15)", zIndex: 1000,
            maxHeight: 400, overflowY: "auto", color: "#000",
          }}
        >
          <div className="d-flex justify-content-between align-items-center p-2 border-bottom">
            <strong>การแจ้งเตือน</strong>
            {unread > 0 && (
              <button className="btn btn-sm btn-link" onClick={markAllRead}>อ่านทั้งหมด</button>
            )}
          </div>
          {notifs.length === 0 ? (
            <div className="p-3 text-center text-muted">ไม่มีการแจ้งเตือน</div>
          ) : (
            notifs.slice(0, 20).map((n) => (
              <div
                key={n.id}
                onClick={() => markRead(n.id, n.link)}
                style={{
                  padding: "10px 14px",
                  cursor: "pointer",
                  borderBottom: "1px solid #f0f0f0",
                  background: n.isRead ? "#fff" : "#f0f7ff",
                  fontWeight: n.isRead ? "normal" : "bold",
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = "#f5f5f5"}
                onMouseLeave={(e) => e.currentTarget.style.background = n.isRead ? "#fff" : "#f0f7ff"}
              >
                <div style={{ fontSize: 14 }}>{n.message}</div>
                <div style={{ fontSize: 11, color: "#999", marginTop: 2 }}>
                  {new Date(n.createdAt).toLocaleString("th-TH")}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
