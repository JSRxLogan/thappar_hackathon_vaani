
import fs from "fs";
import path from "path";

const MEMORY_DIR = path.join("/backend/utils", "../memory");

// ensure folder exists
if (!fs.existsSync(MEMORY_DIR)) {
  fs.mkdirSync(MEMORY_DIR, { recursive: true });
}

// get file path
function getFile(userId) {
  return path.join(MEMORY_DIR, `${userId}.json`);
}

// read memory
function readMemory(userId) {
  try {
    const data = fs.readFileSync(getFile(userId), "utf-8");
    return JSON.parse(data);
  } catch {
    return {};
  }
}

// write memory
function writeMemory(userId, data) {
  fs.writeFileSync(getFile(userId), JSON.stringify(data, null, 2));
}

// extract + store memory
function updateMemory(userId, text) {
  let memory = readMemory(userId);

  // name
  if (/my name is (.+)/i.test(text) || /i am (.+)/i.test(text)) {
    const name = text.match(/(my name is|i am) (.+)/i)[2];
    memory.name = name;
  }

  // likes
  if (/i like (.+)/i.test(text)) {
    const like = text.match(/i like (.+)/i)[1];
    memory.likes = memory.likes || [];

    if (!memory.likes.includes(like)) {
      memory.likes.push(like);
    }
  }

  writeMemory(userId, memory);
}

// retrieve memory
function getAnswer(userId, query) {
  const memory = readMemory(userId);

  if (query.toLowerCase().includes("who am i")) {
    return memory.name
      ? `You are ${memory.name}`
      : "I don't know your name yet.";
  }

  return null;
}

export { updateMemory, getAnswer, readMemory };