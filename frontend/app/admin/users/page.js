"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";

export default function AdminUsersPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [unlinkedEmployees, setUnlinkedEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("create-user");

  // Create user form
  const [form, setForm] = useState({ username: "", password: "", role: "employee", employeeId: "" });
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  // Create employee+user form
  const [empForm, setEmpForm] = useState({
    employeeCode: "", firstName: "", lastName: "", phone: "", address: "", position: "",
    username: "", password: "", role: "employee",
  });
  const [empMsg, setEmpMsg] = useState("");
  const [empError, setEmpError] = useState("");

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (!stored) return router.push("/login");
    const u = JSON.parse(stored);
    if (u.role !== "admin") return router.push("/dashboard");
    setUser(u);
  }, [router]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [usersRes, empRes] = await Promise.all([
        api.get("/auth/users"),
        api.get("/auth/unlinked-employees"),
      ]);
      setUsers(usersRes.data);
      setUnlinkedEmployees(empRes.data);
    } catch {
      setUsers([]);
      setUnlinkedEmployees([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) loadData();
  }, [user]);

  useEffect(() => {
    if (!user || tab !== "create-employee-user") return;
    const fetchNextCode = async () => {
      try {
        const res = await api.get("/employees/next-code");
        setEmpForm((prev) => ({ ...prev, employeeCode: res.data.nextCode }));
      } catch {}
    };
    fetchNextCode();
  }, [tab, user]);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setMsg("");
    setError("");
    try {
      const payload = {
        username: form.username,
        password: form.password,
        role: form.role,
        employeeId: form.employeeId ? parseInt(form.employeeId) : null,
      };
      const res = await api.post("/auth/admin-create", payload);
      setMsg(`สร้างผู้ใช้ "${res.data.username}" สำเร็จ`);
      setForm({ username: "", password: "", role: "employee", employeeId: "" });
      await loadData();
    } catch {
      setError("ชื่อผู้ใช้นี้มีอยู่แล้ว");
    }
  };

  const handleCreateEmployeeUser = async (e) => {
    e.preventDefault();
    setEmpMsg("");
    setEmpError("");
    try {
      const res = await api.post("/auth/admin-create-employee-user", empForm);
      setEmpMsg(`✅ ${res.data.message}: ${res.data.employeeName} (${res.data.employeeCode}) → username: ${res.data.username}`);
      setEmpForm({
        employeeCode: "", firstName: "", lastName: "", phone: "", address: "", position: "",
        username: "", password: "", role: "employee",
      });
      await loadData();
      // Get next code
      try {
        const codeRes = await api.get("/employees/next-code");
        setEmpForm((prev) => ({ ...prev, employeeCode: codeRes.data.nextCode }));
      } catch {}
    } catch (err) {
      setEmpError(err.response?.data?.message || "เกิดข้อผิดพลาด");
    }
  };

  const handleLink = async (userId) => {
    const empId = prompt("กรุณากรอกรหัสพนักงาน (Employee ID):");
    if (!empId) return;
    try {
      await api.post("/auth/link", { userId, employeeId: parseInt(empId) });
      await loadData();
    } catch {
      alert("เกิดข้อผิดพลาด");
    }
  };

  const handleUnlink = async (userId) => {
    if (!confirm("ยกเลิกการเชื่อมต่อผู้ใช้นี้?")) return;
    try {
      await api.post("/auth/unlink", { userId });
      await loadData();
    } catch {
      alert("เกิดข้อผิดพลาด");
    }
  };

  const handleSelectLink = async (userId, empId) => {
    try {
      await api.post("/auth/link", { userId, employeeId: parseInt(empId) });
      await loadData();
    } catch {
      alert("เกิดข้อผิดพลาด");
    }
  };

  if (!user) return null;

  return (
    <div className="container py-4" style={{ maxWidth: "1000px" }}>
      <button className="btn btn-outline-secondary mb-3" onClick={() => router.push("/dashboard")}>← กลับ</button>
      <h3 className="mb-4">👥 จัดการผู้ใช้และพนักงาน</h3>

      {/* Tab switcher */}
      <ul className="nav nav-tabs mb-4">
        <li className="nav-item">
          <button className={`nav-link ${tab === "create-user" ? "active" : ""}`} onClick={() => setTab("create-user")}>
            ➕ สร้างผู้ใช้ (ลิงก์พนักงานที่มีอยู่)
          </button>
        </li>
        <li className="nav-item">
          <button className={`nav-link ${tab === "create-employee-user" ? "active" : ""}`} onClick={() => setTab("create-employee-user")}>
            🆕 สร้างพนักงานใหม่ + ผู้ใช้
          </button>
        </li>
      </ul>

      {tab === "create-user" && (
        <>
          {msg && <div className="alert alert-success">{msg}</div>}
          {error && <div className="alert alert-danger">{error}</div>}

          <div className="card p-4 mb-4">
            <h5 className="mb-3">สร้างผู้ใช้ใหม่ (เชื่อมกับพนักงานที่มีอยู่แล้ว)</h5>
            <form onSubmit={handleCreateUser}>
              <div className="row g-3">
                <div className="col-md-3">
                  <label className="form-label">ชื่อผู้ใช้</label>
                  <input className="form-control" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required />
                </div>
                <div className="col-md-3">
                  <label className="form-label">รหัสผ่าน</label>
                  <input type="password" className="form-control" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
                </div>
                <div className="col-md-3">
                  <label className="form-label">ประเภทผู้ใช้</label>
                  <select className="form-select" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                    <option value="employee">พนักงาน (Employee)</option>
                    <option value="hr">เจ้าหน้าที่บุคคล (HR)</option>
                    <option value="supervisor">ผู้บังคับบัญชา (Supervisor)</option>
                    <option value="approver">ผู้อนุมัติ (Approver)</option>
                    <option value="admin">ผู้ดูแลระบบ (Admin)</option>
                  </select>
                </div>
                <div className="col-md-3">
                  <label className="form-label">เชื่อมต่อพนักงาน</label>
                  <select className="form-select" value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })}>
                    <option value="">- ไม่ต้องเชื่อม -</option>
                    {unlinkedEmployees.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.firstName} {emp.lastName} — {emp.position}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <button type="submit" className="btn btn-primary mt-3 w-100">สร้างผู้ใช้</button>
            </form>
          </div>
        </>
      )}

      {tab === "create-employee-user" && (
        <>
          {empMsg && <div className="alert alert-success">{empMsg}</div>}
          {empError && <div className="alert alert-danger">{empError}</div>}

          <div className="card p-4 mb-4">
            <h5 className="mb-3">สร้างพนักงานใหม่และผู้ใช้ (ในขั้นตอนเดียว)</h5>
            <form onSubmit={handleCreateEmployeeUser}>
              <h6 className="text-primary mb-2">📋 ข้อมูลพนักงาน</h6>
              <div className="row g-3 mb-3">
                <div className="col-md-4">
                  <label className="form-label">รหัสพนักงาน <span className="text-danger">*</span></label>
                  <div className="input-group">
                    <input className="form-control" value={empForm.employeeCode} readOnly style={{ fontWeight: "bold", background: "#2a2a3a", color: "#4fc3f7" }} />
                    <button type="button" className="btn btn-outline-secondary" onClick={async () => {
                      try {
                        const res = await api.get("/employees/next-code");
                        setEmpForm((prev) => ({ ...prev, employeeCode: res.data.nextCode }));
                      } catch {}
                    }}>🔄</button>
                  </div>
                  <div className="form-text text-muted">ระบบสร้างให้อัตโนมัติ</div>
                </div>
                <div className="col-md-4">
                  <label className="form-label">ชื่อ <span className="text-danger">*</span></label>
                  <input className="form-control" value={empForm.firstName} onChange={(e) => setEmpForm({ ...empForm, firstName: e.target.value })} required />
                </div>
                <div className="col-md-4">
                  <label className="form-label">นามสกุล <span className="text-danger">*</span></label>
                  <input className="form-control" value={empForm.lastName} onChange={(e) => setEmpForm({ ...empForm, lastName: e.target.value })} required />
                </div>
                <div className="col-md-4">
                  <label className="form-label">ตำแหน่ง</label>
                  <input className="form-control" value={empForm.position} onChange={(e) => setEmpForm({ ...empForm, position: e.target.value })} />
                </div>
                <div className="col-md-4">
                  <label className="form-label">เบอร์โทรศัพท์</label>
                  <input className="form-control" value={empForm.phone} onChange={(e) => setEmpForm({ ...empForm, phone: e.target.value })} />
                </div>
                <div className="col-md-4">
                  <label className="form-label">ที่อยู่</label>
                  <input className="form-control" value={empForm.address} onChange={(e) => setEmpForm({ ...empForm, address: e.target.value })} />
                </div>
              </div>

              <hr className="my-3" />
              <h6 className="text-primary mb-2">🔐 ข้อมูลผู้ใช้</h6>
              <div className="row g-3 mb-3">
                <div className="col-md-4">
                  <label className="form-label">ชื่อผู้ใช้ <span className="text-danger">*</span></label>
                  <input className="form-control" value={empForm.username} onChange={(e) => setEmpForm({ ...empForm, username: e.target.value })} required />
                </div>
                <div className="col-md-4">
                  <label className="form-label">รหัสผ่าน <span className="text-danger">*</span></label>
                  <input type="password" className="form-control" value={empForm.password} onChange={(e) => setEmpForm({ ...empForm, password: e.target.value })} required />
                </div>
                <div className="col-md-4">
                  <label className="form-label">ประเภทผู้ใช้</label>
                  <select className="form-select" value={empForm.role} onChange={(e) => setEmpForm({ ...empForm, role: e.target.value })}>
                    <option value="employee">พนักงาน (Employee)</option>
                    <option value="hr">เจ้าหน้าที่บุคคล (HR)</option>
                    <option value="supervisor">ผู้บังคับบัญชา (Supervisor)</option>
                    <option value="approver">ผู้อนุมัติ (Approver)</option>
                    <option value="admin">ผู้ดูแลระบบ (Admin)</option>
                  </select>
                </div>
              </div>

              <button type="submit" className="btn btn-success w-100">สร้างพนักงานและผู้ใช้</button>
            </form>
          </div>
        </>
      )}

      {/* Users table */}
      <div className="card p-4">
        <h5 className="mb-3">📋 รายชื่อผู้ใช้ทั้งหมด</h5>
        {loading ? (
          <p className="text-muted">กำลังโหลด...</p>
        ) : users.length === 0 ? (
          <p className="text-muted">ไม่มีผู้ใช้</p>
        ) : (
          <table className="table table-hover">
            <thead>
              <tr>
                <th>ID</th>
                <th>Username</th>
                <th>บทบาท</th>
                <th>พนักงานที่เชื่อมต่อ</th>
                <th className="text-center">จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>{u.username}</td>
                  <td>
                    <span className="badge bg-secondary">
                      {u.role === "admin" ? "Admin" : u.role === "hr" ? "HR" : u.role === "supervisor" ? "หัวหน้า" : u.role === "approver" ? "ผู้อนุมัติ" : "พนักงาน"}
                    </span>
                  </td>
                  <td>
                    {u.employee ? (
                      <span>{u.employee.firstName} {u.employee.lastName} ({u.employee.position})</span>
                    ) : (
                      <span className="text-muted">- ไม่ได้เชื่อมต่อ -</span>
                    )}
                  </td>
                  <td className="text-center">
                    {u.employee ? (
                      <button className="btn btn-sm btn-outline-danger" onClick={() => handleUnlink(u.id)}>ยกเลิกเชื่อม</button>
                    ) : (
                      <div className="d-inline-flex gap-1">
                        {unlinkedEmployees.length > 0 ? (
                          <select
                            className="form-select form-select-sm d-inline"
                            style={{ width: "auto" }}
                            onChange={(e) => e.target.value && handleSelectLink(u.id, e.target.value)}
                            defaultValue=""
                          >
                            <option value="">เชื่อมต่อ...</option>
                            {unlinkedEmployees.map((emp) => (
                              <option key={emp.id} value={emp.id}>
                                {emp.firstName} {emp.lastName} — {emp.position}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <button className="btn btn-sm btn-outline-secondary" onClick={() => handleLink(u.id)}>เชื่อมต่อ</button>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
