const express = require("express");
const path = require("path");
const { createSession, getSession, deleteSession, getAllStatus } = require("./wa-manager");
const { startAutoChat, stopAutoChat, isAutoChatRunning } = require("./auto-chat");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ─── Status ─────────────────────────────────────────────────────────────────
app.get("/api/status", (req, res) => {
  const status = getAllStatus();
  res.json({ sessions: status, autoChat: isAutoChatRunning() });
});

// ─── Login (create session & get QR) ────────────────────────────────────────
app.post("/api/login/:id", async (req, res) => {
  const id = req.params.id;
  if (!["1", "2"].includes(id)) return res.status(400).json({ error: "id must be 1 or 2" });
  try {
    await createSession(id);
    res.json({ success: true, message: `Session ${id} initializing...` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── QR Code endpoint ───────────────────────────────────────────────────────
app.get("/api/qr/:id", (req, res) => {
  const id = req.params.id;
  const session = getSession(id);
  if (!session) return res.json({ qr: null, status: "disconnected" });
  res.json({ qr: session.qr || null, status: session.status });
});

// ─── Logout ─────────────────────────────────────────────────────────────────
app.post("/api/logout/:id", async (req, res) => {
  const id = req.params.id;
  try {
    await deleteSession(id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── Start Auto Chat ────────────────────────────────────────────────────────
app.post("/api/auto-chat/start", (req, res) => {
  const { minDelay, maxDelay } = req.body || {};
  try {
    startAutoChat({ minDelay: minDelay || 5000, maxDelay: maxDelay || 30000 });
    res.json({ success: true, message: "Auto-chat started" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ─── Stop Auto Chat ─────────────────────────────────────────────────────────
app.post("/api/auto-chat/stop", (req, res) => {
  stopAutoChat();
  res.json({ success: true, message: "Auto-chat stopped" });
});

// ─── Start Server ───────────────────────────────────────────────────────────
app.listen(PORT, "0.0.0.0", () => {
  console.log(`\n🚀 WA-Dual running at http://localhost:${PORT}\n`);
});
