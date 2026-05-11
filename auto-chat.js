const { getSession, sendMessage } = require("./wa-manager");
const { generateMessage } = require("./ai-messages");

let chatInterval = null;
let running = false;
let turn = 1;
let conversationContext = [];

function isAutoChatRunning() {
  return running;
}

function startAutoChat(options = {}) {
  const { minDelay = 5000, maxDelay = 30000 } = options;

  const session1 = getSession("1");
  const session2 = getSession("2");

  if (!session1 || session1.status !== "connected") {
    throw new Error("Session 1 not connected. Login first.");
  }
  if (!session2 || session2.status !== "connected") {
    throw new Error("Session 2 not connected. Login first.");
  }
  if (running) {
    throw new Error("Auto-chat already running");
  }

  running = true;
  turn = 1;
  conversationContext = [];

  console.log("[Auto-Chat] Started");
  scheduleNextMessage(minDelay, maxDelay);
}

function stopAutoChat() {
  running = false;
  if (chatInterval) {
    clearTimeout(chatInterval);
    chatInterval = null;
  }
  conversationContext = [];
  console.log("[Auto-Chat] Stopped");
}

function scheduleNextMessage(minDelay, maxDelay) {
  if (!running) return;

  const delay = Math.floor(Math.random() * (maxDelay - minDelay)) + minDelay;

  chatInterval = setTimeout(async () => {
    if (!running) return;

    try {
      const fromId = String(turn);
      const toId = turn === 1 ? "2" : "1";
      const toSession = getSession(toId);

      if (!toSession || !toSession.jid) {
        console.log("[Auto-Chat] Target session not ready, skipping");
        turn = turn === 1 ? 2 : 1;
        scheduleNextMessage(minDelay, maxDelay);
        return;
      }

      const message = generateMessage(conversationContext, turn);
      conversationContext.push({ from: turn, text: message });

      if (conversationContext.length > 20) {
        conversationContext = conversationContext.slice(-20);
      }

      const toJid = toSession.jid;
      await sendMessage(fromId, toJid, message);
      console.log(`[Auto-Chat] Session ${fromId} → Session ${toId}: "${message}"`);

      turn = turn === 1 ? 2 : 1;
    } catch (err) {
      console.error("[Auto-Chat] Error:", err.message);
    }

    scheduleNextMessage(minDelay, maxDelay);
  }, delay);
}

module.exports = { startAutoChat, stopAutoChat, isAutoChatRunning };
