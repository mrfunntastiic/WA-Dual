const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, makeCacheableSignalKeyStore } = require("@whiskeysockets/baileys");
const pino = require("pino");
const path = require("path");
const fs = require("fs");
const QRCode = require("qrcode");

const logger = pino({ level: "silent" });
const SESSIONS_DIR = path.join(__dirname, "sessions");

// Store active sessions
const sessions = new Map();

async function createSession(id) {
  if (sessions.has(id) && sessions.get(id).status === "connected") {
    return sessions.get(id);
  }

  const sessionDir = path.join(SESSIONS_DIR, `session-${id}`);
  if (!fs.existsSync(sessionDir)) fs.mkdirSync(sessionDir, { recursive: true });

  const { state, saveCreds } = await useMultiFileAuthState(sessionDir);

  const sessionData = { sock: null, status: "connecting", qr: null, jid: null };
  sessions.set(id, sessionData);

  const sock = makeWASocket({
    auth: { creds: state.creds, keys: makeCacheableSignalKeyStore(state.keys, logger) },
    logger,
    printQRInTerminal: false,
    browser: ["WA-Dual", "Chrome", "1.0.0"],
  });

  sessionData.sock = sock;

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", async (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      sessionData.qr = await QRCode.toDataURL(qr);
      sessionData.status = "qr";
      console.log(`[Session ${id}] QR code generated`);
    }

    if (connection === "open") {
      sessionData.status = "connected";
      sessionData.qr = null;
      sessionData.jid = sock.user?.id;
      console.log(`[Session ${id}] Connected as ${sock.user?.id}`);
    }

    if (connection === "close") {
      const statusCode = lastDisconnect?.error?.output?.statusCode;
      const shouldReconnect = statusCode !== DisconnectReason.loggedOut;

      console.log(`[Session ${id}] Disconnected. Code: ${statusCode}. Reconnect: ${shouldReconnect}`);

      if (shouldReconnect) {
        sessionData.status = "reconnecting";
        setTimeout(() => createSession(id), 3000);
      } else {
        sessionData.status = "disconnected";
        sessionData.qr = null;
        sessionData.jid = null;
        sessions.delete(id);
      }
    }
  });

  return sessionData;
}

function getSession(id) {
  return sessions.get(id) || null;
}

async function deleteSession(id) {
  const session = sessions.get(id);
  if (session?.sock) {
    await session.sock.logout().catch(() => {});
    session.sock.end();
  }
  sessions.delete(id);

  const sessionDir = path.join(SESSIONS_DIR, `session-${id}`);
  if (fs.existsSync(sessionDir)) {
    fs.rmSync(sessionDir, { recursive: true, force: true });
  }
}

function getAllStatus() {
  return {
    "1": sessions.has("1") ? { status: sessions.get("1").status, jid: sessions.get("1").jid } : { status: "disconnected", jid: null },
    "2": sessions.has("2") ? { status: sessions.get("2").status, jid: sessions.get("2").jid } : { status: "disconnected", jid: null },
  };
}

async function sendMessage(fromId, toJid, text) {
  const session = sessions.get(fromId);
  if (!session || session.status !== "connected") {
    throw new Error(`Session ${fromId} not connected`);
  }
  await session.sock.sendMessage(toJid, { text });
}

module.exports = { createSession, getSession, deleteSession, getAllStatus, sendMessage };
