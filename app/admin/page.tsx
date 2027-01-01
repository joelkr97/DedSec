"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CATEGORIES, DEPARTMENTS, STATUS_FLOW } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/StatusBadge";

type Tab = "overview" | "users" | "complaints" | "media" | "settings" | "system" | "messages";

export default function AdminPage() {
  const [me, setMe] = useState<any>(null);
  const [tab, setTab] = useState<Tab>("overview");
  const [overview, setOverview] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [complaints, setComplaints] = useState<any[]>([]);
  const [media, setMedia] = useState<any[]>([]);
  const [settings, setSettings] = useState<any>(null);
  const [health, setHealth] = useState<any>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // user form
  const [newName, setNewName] = useState(""); const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState(""); const [newRole, setNewRole] = useState("citizen");
  const [newDept, setNewDept] = useState(DEPARTMENTS[0]);
  // complaint moderation
  const [selComplaint, setSelComplaint] = useState<any>(null);
  const [modStatus, setModStatus] = useState(""); const [modDept, setModDept] = useState("");
  const [modAssign, setModAssign] = useState(""); const [modRemark, setModRemark] = useState("");
  // media form
  const [mediaName, setMediaName] = useState(""); const [mediaUrl, setMediaUrl] = useState("");

  async function loadAll() {
    const meRes = await fetch("/api/auth/me").then((r) => r.json());
    if (!meRes.user) { router.push("/auth/login"); return; }
    if (!["admin", "super_admin"].includes(meRes.user.role)) { router.push("/dashboard"); return; }
    setMe(meRes.user);
    const [ov, us, co, me2, se, he, lo, ms] = await Promise.all([
      fetch("/api/admin/overview").then((r) => r.json()),
      fetch("/api/admin/users").then((r) => r.json()),
      fetch("/api/complaints").then((r) => r.json()),
      fetch("/api/media").then((r) => r.json()),
      fetch("/api/settings").then((r) => r.json()),
      fetch("/api/health").then((r) => r.json()),
      fetch("/api/admin/logs").then((r) => r.json()),
      fetch("/api/contact").then((r) => r.json()),
    ]);
    setOverview(ov); setUsers(us.users || []); setSessions(us.sessions || []);
    setComplaints(co.complaints || []); setMedia(me2.media || []); setSettings(se.settings);
    setHealth(he); setLogs(lo.logs || []); setMessages(ms.messages || []);
    setLoading(false);
  }
  useEffect(() => { loadAll(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  async function api(path: string, method: string, body?: unknown) {
    setError(""); setMsg("");
    const r = await fetch(path, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) { setError(d.error || "Action failed."); return null; }
    return d;
  }
  async function createUser(e: React.FormEvent) {
    e.preventDefault();
    const d = await api("/api/admin/users", "POST", { name: newName, email: newEmail, password: newPassword, role: newRole, department: newRole === "department_staff" ? newDept : undefined });
    if (d) { setMsg(`User ${d.user.email} created as ${d.user.role}.`); setNewName(""); setNewEmail(""); setNewPassword(""); loadAll(); }
  }
  async function updateUser(id: string, patch: Record<string, unknown>) {
    const d = await api(`/api/admin/users/${id}`, "PATCH", patch);
    if (d) { setMsg("User updated."); loadAll(); }
  }
  async function deleteUser(id: string, email: string) {
    if (!confirm(`Delete user ${email}? This cannot be undone.`)) return;
    const r = await fetch(`/api/admin/users/${id}`, { method: "DELETE" });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) { setError(d.error || "Delete failed."); return; }
    setMsg("User deleted."); loadAll();
  }
  async function moderate(e: React.FormEvent) {
    e.preventDefault();
    if (!selComplaint) return;
    const d = await api(`/api/complaints/${selComplaint.id}`, "PATCH", { status: modStatus || undefined, department: modDept || undefined, assignedTo: modAssign || undefined, remark: modRemark || undefined });
    if (d) { setMsg(`${selComplaint.id} updated to ${d.complaint.status}.`); setSelComplaint(null); loadAll(); }
  }
  async function addMedia(e: React.FormEvent) {
    e.preventDefault();
    const d = await api("/api/media", "POST", { name: mediaName, url: mediaUrl, kind: "image" });
    if (d) { setMsg("Media added."); setMediaName(""); setMediaUrl(""); loadAll(); }
  }
  async function deleteMedia(id: string) {
    const r = await fetch(`/api/media?id=${id}`, { method: "DELETE" });
    if (r.ok) { setMsg("Media deleted."); loadAll(); }
  }
  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    const d = await api("/api/settings", "PATCH", settings);
    if (d) setMsg("Settings saved.");
  }
  function onMediaFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; if (!f) return;
    if (f.size > 500000) { setError("Image is too large in demo mode (max ~500 KB)."); return; }
    const reader = new FileReader();
    reader.onload = () => { setMediaUrl(String(reader.result)); setMediaName(f.name); };
    reader.readAsDataURL(f);
  }

  if (loading) return <p className="max-w-7xl mx-auto px-4 py-12">Loading admin dashboard…</p>;
  const st = overview?.stats;
  const tabs: { id: Tab; label: string }[] = [
    { id: "overview", label: "Overview" }, { id: "complaints", label: "Complaints" }, { id: "users", label: "Users" },
    { id: "media", label: "Content & Media" }, { id: "settings", label: "Settings" }, { id: "system", label: "System & Logs" }, { id: "messages", label: "Contact Messages" },
  ];
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-extrabold tracking-tight text-civic-text">{me?.role === "super_admin" ? "Super Admin Dashboard" : "Administrator Dashboard"}</h1>
      <p className="text-civic-dim">Signed in as {me?.name} ({me?.role === "super_admin" ? "Super Admin — sole owner" : "Administrator"}). {me?.role === "super_admin" ? "You have complete control. Your account is protected from demotion, suspension and deletion." : "Some actions (for example granting Super Admin) are reserved for the Super Admin."}</p>
      {error && <p className="bg-red-500/10 text-red-300 p-3 rounded text-sm mt-4">{error}</p>}
      {msg && <p className="bg-green-50 text-green-800 p-3 rounded text-sm mt-4">{msg}</p>}
      <div className="flex gap-2 mt-6 flex-wrap">
        {tabs.map((t) => <button key={t.id} onClick={() => setTab(t.id)} className={`px-4 py-2 rounded ${tab === t.id ? "bg-civic-navy text-white" : "bg-transparent border"}`}>{t.label}</button>)}
      </div>

      {tab === "overview" && st && (
        <div className="mt-6 space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[["Total complaints", st.total], ["Resolved", st.resolved], ["In progress", st.inProgress], ["Resolution rate", `${st.resolutionRate}%`]].map(([l, v]) => (
              <div key={l as string} className="bg-civic-card rounded-xl border p-5 text-center"><p className="text-2xl font-extrabold">{v}</p><p className="text-sm text-civic-dim">{l}</p></div>
            ))}
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-civic-card rounded-xl border p-5"><h3 className="font-bold">Complaints by category</h3><ul className="mt-3 space-y-1 text-sm">{st.byCategory.map((x: any) => <li key={x.category} className="flex justify-between"><span>{x.category}</span><strong>{x.count}</strong></li>)}</ul></div>
            <div className="bg-civic-card rounded-xl border p-5"><h3 className="font-bold">Complaints by status</h3><ul className="mt-3 space-y-1 text-sm">{st.byStatus.map((x: any) => <li key={x.status} className="flex justify-between"><span>{x.status}</span><strong>{x.count}</strong></li>)}</ul></div>
            <div className="bg-civic-card rounded-xl border p-5"><h3 className="font-bold">Department performance</h3><ul className="mt-3 space-y-1 text-sm">{st.byDepartment.map((x: any) => <li key={x.department} className="flex justify-between"><span>{x.department}</span><strong>{x.resolved}/{x.total} resolved</strong></li>)}</ul></div>
            <div className="bg-civic-card rounded-xl border p-5"><h3 className="font-bold">Recent complaints</h3><ul className="mt-3 space-y-1 text-sm">{overview.recent.map((c: any) => <li key={c.id}><Link href={`/track/${c.id}`} className="text-civic-blue">{c.id}</Link> — {c.title} (<StatusBadge status={c.status} />)</li>)}</ul></div>
          </div>
        </div>
      )}

      {tab === "users" && (
        <div className="mt-6 space-y-6">
          <form onSubmit={createUser} className="bg-civic-card rounded-xl border p-5 space-y-3">
            <h3 className="font-bold">Add a user</h3>
            <div className="grid md:grid-cols-3 gap-3">
              <input required value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Full name" className="border rounded px-3 py-2" />
              <input required type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} placeholder="Email" className="border rounded px-3 py-2" />
              <input required type="password" minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Password (min 8 chars)" className="border rounded px-3 py-2" />
              <select value={newRole} onChange={(e) => setNewRole(e.target.value)} className="border rounded px-3 py-2 bg-civic-input">
                <option value="citizen">Citizen</option><option value="department_staff">Department Staff</option><option value="admin">Administrator</option>
                {me?.role === "super_admin" && <option value="super_admin">Super Admin (owner email only)</option>}
              </select>
              {newRole === "department_staff" && <select value={newDept} onChange={(e) => setNewDept(e.target.value)} className="border rounded px-3 py-2 bg-civic-input">{DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}</select>}
            </div>
            <button className="bg-civic-navy text-white px-4 py-2 rounded">Create user</button>
          </form>
          <div className="bg-civic-card rounded-xl border overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left border-b"><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Role</th><th className="p-3">Department</th><th className="p-3">Status</th><th className="p-3">Actions</th></tr></thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b">
                    <td className="p-3">{u.name}{u.role === "super_admin" && " ★"}</td>
                    <td className="p-3">{u.email}</td>
                    <td className="p-3">
                      <select value={u.role} disabled={u.role === "super_admin"} onChange={(e) => updateUser(u.id, { role: e.target.value })} className="border rounded px-2 py-1 bg-civic-input">
                        <option value="citizen">citizen</option><option value="department_staff">department_staff</option><option value="admin">admin</option><option value="super_admin">super_admin</option>
                      </select>
                    </td>
                    <td className="p-3">{u.department || "—"}</td>
                    <td className="p-3">{u.suspended ? "Suspended" : "Active"} · {sessions.filter((s: any) => s.userId === u.id).length} session(s)</td>
                    <td className="p-3 space-x-2">
                      <button disabled={u.role === "super_admin"} onClick={() => updateUser(u.id, { suspended: !u.suspended })} className="text-amber-600 underline disabled:opacity-40">{u.suspended ? "Unsuspend" : "Suspend"}</button>
                      <button disabled={u.role === "super_admin"} onClick={() => updateUser(u.id, { revokeSessions: true })} className="text-civic-blue underline disabled:opacity-40">Revoke sessions</button>
                      <button disabled={u.role === "super_admin"} onClick={() => deleteUser(u.id, u.email)} className="text-red-400 underline disabled:opacity-40">Delete</button>
                    </td>
                  </tr>
                ))}
                {users.length === 0 && <tr><td className="p-3" colSpan={6}>No registered users yet. Citizens register themselves; you can add staff and admins here.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "complaints" && (
        <div className="mt-6 space-y-4">
          <div className="bg-civic-card rounded-xl border overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left border-b"><th className="p-3">ID</th><th className="p-3">Title</th><th className="p-3">Category</th><th className="p-3">Status</th><th className="p-3">Department</th><th className="p-3">Moderate</th></tr></thead>
              <tbody>{complaints.map((c) => (
                <tr key={c.id} className="border-b"><td className="p-3 font-mono text-xs">{c.id}</td><td className="p-3"><Link href={`/track/${c.id}`} className="text-civic-blue">{c.title}</Link></td><td className="p-3">{c.category}</td><td className="p-3"><StatusBadge status={c.status} /></td><td className="p-3">{c.department || "—"}</td>
                  <td className="p-3"><button onClick={() => { setSelComplaint(c); setModStatus(c.status); setModDept(c.department || ""); setModAssign(c.assignedTo || ""); setModRemark(""); }} className="text-civic-blue underline">Manage</button></td></tr>
              ))}</tbody>
            </table>
          </div>
          {selComplaint && (
            <form onSubmit={moderate} className="bg-civic-card rounded-xl border p-5 space-y-3">
              <h3 className="font-bold">Moderate {selComplaint.id} — {selComplaint.title}</h3>
              <div className="grid md:grid-cols-3 gap-3">
                <div><label className="text-sm">Status</label><select value={modStatus} onChange={(e) => setModStatus(e.target.value)} className="w-full border rounded px-3 py-2 bg-civic-input">{[...STATUS_FLOW, "Rejected", "Reopened"].map((s) => <option key={s}>{s}</option>)}</select></div>
                <div><label className="text-sm">Department</label><select value={modDept} onChange={(e) => setModDept(e.target.value)} className="w-full border rounded px-3 py-2 bg-civic-input"><option value="">—</option>{DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}</select></div>
                <div><label className="text-sm">Assign to (staff name)</label><input value={modAssign} onChange={(e) => setModAssign(e.target.value)} className="w-full border rounded px-3 py-2" /></div>
              </div>
              <div><label className="text-sm">Remark to citizen</label><input value={modRemark} onChange={(e) => setModRemark(e.target.value)} className="w-full border rounded px-3 py-2" placeholder="e.g. Verified. Assigned to Roads team." /></div>
              <div className="flex gap-2"><button className="bg-civic-navy text-white px-4 py-2 rounded">Save changes</button><button type="button" onClick={() => setSelComplaint(null)} className="bg-transparent border px-4 py-2 rounded">Cancel</button></div>
            </form>
          )}
        </div>
      )}

      {tab === "media" && (
        <div className="mt-6 space-y-6">
          <form onSubmit={addMedia} className="bg-civic-card rounded-xl border p-5 space-y-3">
            <h3 className="font-bold">Add media</h3>
            <div className="grid md:grid-cols-2 gap-3">
              <input required value={mediaName} onChange={(e) => setMediaName(e.target.value)} placeholder="Name" className="border rounded px-3 py-2" />
              <input required value={mediaUrl} onChange={(e) => setMediaUrl(e.target.value)} placeholder="Image URL or uploaded data URL" className="border rounded px-3 py-2" />
            </div>
            <div><label className="text-sm">Or upload a small image (demo mode, max ~500 KB)</label><input type="file" accept="image/*" onChange={onMediaFile} className="w-full border rounded px-3 py-2 mt-1" /></div>
            <button className="bg-civic-navy text-white px-4 py-2 rounded">Add to media library</button>
          </form>
          <div className="grid md:grid-cols-3 gap-4">
            {media.map((m) => (
              <div key={m.id} className="bg-civic-card rounded-xl border p-3">
                <img src={m.url} alt={m.name} className="rounded max-h-40 w-full object-cover" />
                <p className="font-medium mt-2 text-sm">{m.name}</p><p className="text-xs text-civic-dim">by {m.uploadedBy} · {formatDate(m.createdAt)}</p>
                <button onClick={() => deleteMedia(m.id)} className="text-red-400 underline text-sm mt-1">Delete</button>
              </div>
            ))}
            {media.length === 0 && <p className="bg-civic-card rounded-xl border p-6 text-sm">No media yet. Add an image above — it will appear in the public media list.</p>}
          </div>
        </div>
      )}

      {tab === "settings" && settings && (
        <form onSubmit={saveSettings} className="bg-civic-card rounded-xl border p-5 mt-6 space-y-4 max-w-2xl">
          <h3 className="font-bold">Website settings</h3>
          <div><label className="text-sm">Site name</label><input value={settings.siteName} onChange={(e) => setSettings({ ...settings, siteName: e.target.value })} className="w-full border rounded px-3 py-2 mt-1" /></div>
          <div><label className="text-sm">Tagline</label><input value={settings.tagline} onChange={(e) => setSettings({ ...settings, tagline: e.target.value })} className="w-full border rounded px-3 py-2 mt-1" /></div>
          <div><label className="text-sm">Announcement banner (leave blank for none)</label><input value={settings.announcement} onChange={(e) => setSettings({ ...settings, announcement: e.target.value })} className="w-full border rounded px-3 py-2 mt-1" /></div>
          <div><label className="text-sm">Contact email</label><input value={settings.contactEmail} onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })} className="w-full border rounded px-3 py-2 mt-1" /></div>
          <div><label className="text-sm">Contact phone</label><input value={settings.contactPhone} onChange={(e) => setSettings({ ...settings, contactPhone: e.target.value })} className="w-full border rounded px-3 py-2 mt-1" /></div>
          <label className="flex gap-2 items-center text-sm"><input type="checkbox" checked={settings.maintenanceMode} onChange={(e) => setSettings({ ...settings, maintenanceMode: e.target.checked })} /> Maintenance mode</label>
          <button className="bg-civic-navy text-white px-4 py-2 rounded">Save settings</button>
        </form>
      )}

      {tab === "system" && (
        <div className="mt-6 space-y-6">
          <div className="bg-civic-card rounded-xl border p-5">
            <h3 className="font-bold">System health</h3>
            {health && <ul className="mt-2 text-sm space-y-1"><li>Status: {health.status}</li><li>Mode: {health.mode}</li><li>Uptime: {health.uptimeSeconds}s</li><li>Memory: {health.memoryMB ?? "—"} MB</li><li>Active sessions: {health.sessions ?? "—"}</li><li>Complaints: {health.complaints} · Users: {health.users}</li></ul>}
          </div>
          <div className="bg-civic-card rounded-xl border p-5">
            <h3 className="font-bold">Audit & error log</h3>
            <ul className="mt-3 space-y-2 text-sm max-h-96 overflow-y-auto">
              {logs.map((l) => <li key={l.id} className="border-l-2 pl-3" style={{ borderColor: l.level === "error" ? "#dc2626" : l.level === "warn" ? "#d97706" : "#0ea5e9" }}><p><strong>{l.action}</strong> — {l.detail}</p><p className="text-xs text-civic-dim">{l.actor} · {formatDate(l.at)} · {l.level}</p></li>)}
              {logs.length === 0 && <li>No log entries yet.</li>}
            </ul>
          </div>
        </div>
      )}

      {tab === "messages" && (
        <div className="mt-6 space-y-3">
          {messages.map((m) => <div key={m.id} className="bg-civic-card rounded-xl border p-4"><p className="font-semibold">{m.name} ({m.email})</p><p className="text-sm mt-1">{m.message}</p><p className="text-xs text-civic-dim mt-1">{formatDate(m.createdAt)}</p></div>)}
          {messages.length === 0 && <div className="bg-civic-card rounded-xl border p-6">No contact messages yet.</div>}
        </div>
      )}
    </div>
  );
}
