const API_BASE = "/api";

let documents = [];
let activeDocId = null;
let chatHistory = [];

const dropZone = document.getElementById("dropZone");
const fileInput = document.getElementById("fileInput");
const browseBtn = document.getElementById("browseBtn");
const pasteText = document.getElementById("pasteText");
const pasteUploadBtn = document.getElementById("pasteUploadBtn");
const docListEl = document.getElementById("docList");
const messagesEl = document.getElementById("messages");
const composer = document.getElementById("composer");
const questionInput = document.getElementById("questionInput");
const sendBtn = document.getElementById("sendBtn");
const activeDocName = document.getElementById("activeDocName");

browseBtn.addEventListener("click", () => fileInput.click());
dropZone.addEventListener("click", () => fileInput.click());
fileInput.addEventListener("change", (e) => {
  if (e.target.files[0]) uploadFile(e.target.files[0]);
});

dropZone.addEventListener("dragover", (e) => {
  e.preventDefault();
  dropZone.style.borderColor = "#4dd6c4";
});
dropZone.addEventListener("dragleave", () => {
  dropZone.style.borderColor = "";
});
dropZone.addEventListener("drop", (e) => {
  e.preventDefault();
  dropZone.style.borderColor = "";
  if (e.dataTransfer.files[0]) uploadFile(e.dataTransfer.files[0]);
});

pasteUploadBtn.addEventListener("click", () => {
  const text = pasteText.value.trim();
  if (!text) return;
  uploadText(text);
  pasteText.value = "";
});

async function uploadFile(file) {
  const formData = new FormData();
  formData.append("file", file);
  await doUpload(formData);
}

async function uploadText(text) {
  const formData = new FormData();
  formData.append("text", text);
  formData.append("name", "Pasted text — " + new Date().toLocaleTimeString());
  await doUpload(formData);
}

async function doUpload(formData) {
  setLoadingState("Processing document...");
  try {
    const res = await fetch(`${API_BASE}/documents/upload`, {
      method: "POST",
      body: formData,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Upload failed");

    documents.push(data);
    renderDocList();
    selectDoc(data.id);
  } catch (err) {
    alert("Upload error: " + err.message);
  } finally {
    clearLoadingState();
  }
}

function renderDocList() {
  docListEl.innerHTML = "";
  documents.forEach((doc) => {
    const li = document.createElement("li");
    li.className = doc.id === activeDocId ? "active" : "";
    li.innerHTML = `<span>${escapeHtml(doc.name)}</span><span class="chunk-count">${doc.chunkCount}c</span>`;
    li.addEventListener("click", () => selectDoc(doc.id));
    docListEl.appendChild(li);
  });
}

function selectDoc(docId) {
  activeDocId = docId;
  chatHistory = [];
  const doc = documents.find((d) => d.id === docId);
  activeDocName.textContent = doc ? doc.name : "No document selected";
  renderDocList();
  messagesEl.innerHTML = `<div class="empty-state">Ask a question about "${escapeHtml(doc.name)}"</div>`;
}

composer.addEventListener("submit", async (e) => {
  e.preventDefault();
  const question = questionInput.value.trim();
  if (!question || !activeDocId) {
    if (!activeDocId) alert("Upload or select a document first.");
    return;
  }

  addMessage("user", question);
  questionInput.value = "";
  sendBtn.disabled = true;

  const thinkingId = addMessage("ai", "Thinking...");

  try {
    const res = await fetch(`${API_BASE}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ docId: activeDocId, question, history: chatHistory }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Chat failed");

    updateMessage(thinkingId, data.answer, data.sources);

    chatHistory.push({ role: "user", content: question });
    chatHistory.push({ role: "assistant", content: data.answer });
  } catch (err) {
    updateMessage(thinkingId, "Error: " + err.message, []);
  } finally {
    sendBtn.disabled = false;
  }
});

let msgCounter = 0;
function addMessage(role, text) {
  if (messagesEl.querySelector(".empty-state")) messagesEl.innerHTML = "";
  const id = "msg-" + msgCounter++;
  const div = document.createElement("div");
  div.className = `msg ${role}`;
  div.id = id;
  div.textContent = text;
  messagesEl.appendChild(div);
  messagesEl.scrollTop = messagesEl.scrollHeight;
  return id;
}

function updateMessage(id, text, sources) {
  const div = document.getElementById(id);
  div.textContent = text;
  if (sources && sources.length) {
    const srcDiv = document.createElement("div");
    srcDiv.className = "sources";
    srcDiv.innerHTML = sources
      .map((s) => `<div>[${s.id}] <span class="score">score: ${s.score}</span> — ${escapeHtml(s.preview)}</div>`)
      .join("");
    div.appendChild(srcDiv);
  }
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function setLoadingState(msg) {
  dropZone.querySelector("p").innerHTML = `<strong>${msg}</strong>`;
}
function clearLoadingState() {
  dropZone.querySelector("p").innerHTML = `<strong>Drop a PDF/TXT</strong> or click to upload`;
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

// initial load
(async function init() {
  try {
    const res = await fetch(`${API_BASE}/documents`);
    documents = await res.json();
    renderDocList();
  } catch (e) {
    // backend not reachable yet
  }
})();
