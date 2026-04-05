import fs from "fs";
import path from "path";

const MEMORY_FILE = path.resolve(
  "D:/Project/voice_agent_thappar/code/main_fullstack/backend/memory/previous.json"
);

// 🔹 Read JSON memory
export function readChatHistory() {
  try {
    if (!fs.existsSync(MEMORY_FILE)) return [];
    const data = fs.readFileSync(MEMORY_FILE, "utf-8");
    return JSON.parse(data);
  } catch {
    return [];
  }
}

// 🔹 Write JSON memory
export function writeChatHistory(data) {
  fs.writeFileSync(MEMORY_FILE, JSON.stringify(data, null, 2));
}

// 🔹 Append message
export function appendMessage(messageObj) {
  const history = readChatHistory();
  history.push(messageObj);

  // optional limit (prevents huge file)
  if (history.length > 100) {
    history.splice(0, history.length - 100);
  }

  writeChatHistory(history);
}