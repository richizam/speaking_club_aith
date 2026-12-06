import { api, askPasscode, passcode, esc } from "/js/app.js";
import { parseTranscript } from "/js/parse-transcript.js";
import { voiceMap, avatar } from "/js/voices.js";
import { needsExtraction, extractAudio } from "/js/extract-audio.js";

const $ = (id) => document.getElementById(id);
const state = { meta: null, turns: [], file: null, source: "audio" };

// ---------- Access ----------
async function ensureHost() {
  if (passcode.get()) {
    try { await api("check", { method: "POST", body: {} }); return true; } catch { passcode.clear(); }
  }
  return askPasscode();
}
async function start() {
  const ok = await ensureHost();
  $("locked").hidden = ok;
  $("step1").hidden = !ok;
  if (ok && !$("date").value) $("date").value = new Date().toLocaleDateString("sv"); // local YYYY-MM-DD
}
$("unlock").onclick = start;
start();

// ---------- Step indicator ----------
function goto(n) {
  [1, 2, 3].forEach((i) => {
    $(`step${i}`).hidden = i !== n;
    const li = $(`s${i}`);
    if (i === n) li.setAttribute("aria-current", "step");
    else li.removeAttribute("aria-current");
    li.classList.toggle("done", i < n);
  });
  window.scrollTo({ top: 0 });
}

// ---------- Source tabs ----------
function setSource(src) {
  state.source = src;
  $("tab-audio").setAttribute("aria-selected", src === "audio");
  $("tab-text").setAttribute("aria-selected", src === "text");
  $("pane-audio").hidden = src !== "audio";
  $("pane-text").hidden = src !== "text";
  $("next1").querySelector("span").textContent = src === "audio" ? "Transcribe" : "Continue";
}
$("tab-audio").onclick = () => setSource("audio");
$("tab-text").onclick = () => setSource("text");

// ---------- File picking ----------
const drop = $("drop");
function pickFile(f) {
  if (!f) return;
  state.file = f;
  state.extracted = null;
  const size = `${(f.size / 1024 / 1024).toFixed(0)} MB`;
  $("drop-title").textContent = f.name;
  $("drop-hint").textContent = needsExtraction(f)
    ? `${size}. It's a video, so we'll keep just the audio before uploading. Click to choose another file.`
    : `${size}. Click to choose another file.`;
}

function setProgress(fraction, label) {
  const pct = Math.round(fraction * 100);
  $("upbar").value = pct;
  $("uptext").textContent = `${label}… ${pct}%`;
}
$("file").onchange = (e) => pickFile(e.target.files[0]);
["dragenter", "dragover"].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add("over"); }));
["dragleave", "drop"].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.remove("over"); }));
drop.addEventListener("drop", (e) => pickFile(e.dataTransfer.files[0]));

// ---------- Step 1 submit ----------
function showErr(id, msg) { const el = $(id); el.textContent = msg; el.hidden = !msg; if (msg) el.scrollIntoView({ block: "center" }); }

$("step1").onsubmit = async (e) => {
  e.preventDefault();
  showErr("err1", "");
  const meta = { date: $("date").value, topic: $("topic").value.trim(), host: $("host").value.trim(), agenda: $("agenda").value.trim(), recording_url: $("recording-url").value.trim() };
  if (!meta.date) return showErr("err1", "Add the meeting date.");
  if (!meta.topic) { $("topic").focus(); return showErr("err1", "Add the topic. The AI uses it to understand the conversation."); }
  state.meta = meta;

  if (state.source === "text") {
    const turns = parseTranscript($("transcript").value);
    if (turns.length < 3) return showErr("err1", "That looks too short. Paste the whole conversation, one line per person speaking.");
    state.turns = turns;
    return showSpeakers();
  }

  if (!state.file) return showErr("err1", "Choose the recording first, or switch to Paste text.");

  $("next1").disabled = true;
  $("upload-progress").hidden = false;
  try {
    // A video (or a huge audio file) gets its sound pulled out here, in the browser.
    let audio = state.file;
    if (needsExtraction(audio)) {
      if (!state.extracted) {
        setProgress(0, "Taking the audio out of the video");
        state.extracted = await extractAudio(audio, setProgress);
      }
      audio = state.extracted;
    }
    const data = await upload(audio);
    state.turns = data.turns;
    showSpeakers();
  } catch (err) {
    showErr("err1", err.message);
  } finally {
    $("next1").disabled = false;
    $("upload-progress").hidden = true;
  }
};

// XHR instead of fetch so the upload shows real progress.
function upload(file) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/transcribe");
    xhr.setRequestHeader("x-passcode", passcode.get());
    xhr.setRequestHeader("content-type", file.type || "application/octet-stream");
    xhr.upload.onprogress = (e) => {
      if (!e.lengthComputable) return;
      const pct = Math.round((e.loaded / e.total) * 100);
      $("upbar").value = pct;
      $("uptext").textContent = pct < 100 ? `Uploading… ${pct}%` : "Transcribing. An hour of audio takes about a minute.";
    };
    xhr.onload = () => {
      let data = {};
      try { data = JSON.parse(xhr.responseText); } catch {}
      if (xhr.status >= 200 && xhr.status < 300) resolve(data);
      else reject(new Error(data.error || `Transcription failed (${xhr.status}).`));
    };
    xhr.onerror = () => reject(new Error("The upload was interrupted. Check your connection and try again."));
    xhr.send(file);
  });
}

// ---------- Step 2: speakers ----------
// Names come from the conversation itself (the AI looks for "I'm Julia", "Julia, what do you think?").
// The host checks them and fixes anything wrong.
function showSpeakers() {
  const by = new Map();
  for (const t of state.turns) {
    if (!by.has(t.speaker)) by.set(t.speaker, []);
    by.get(t.speaker).push(t.text);
  }
  const list = [...by.entries()]
    .map(([label, texts]) => ({ label, texts, words: texts.join(" ").split(/\s+/).length }))
    .sort((a, b) => b.words - a.words);

  const tone = voiceMap(list.map((s) => s.label));
  $("speakers").innerHTML = list.map((s, i) => {
    const samples = [...s.texts].sort((a, b) => b.length - a.length).slice(0, 2)
      .map((t) => `<p>“${esc(t.length > 180 ? t.slice(0, 180) + "…" : t)}”</p>`).join("");
    const generic = /^Speaker \d+$/.test(s.label);
    return `<div class="card speaker-card">
      ${avatar(generic ? String(i + 1) : s.label, tone(s.label))}
      <div class="sample">
        <p class="who">${esc(s.label)} <span class="muted small">· ${s.words} words</span></p>
        ${samples}
      </div>
      <div class="field">
        <label for="sp-${i}">Name</label>
        <input type="text" id="sp-${i}" data-label="${esc(s.label)}" value="${generic ? "" : esc(s.label)}" placeholder="${esc(s.label)}">
      </div>
    </div>`;
  }).join("");
  goto(2);
  if (list.some((s) => /^Speaker \d+$/.test(s.label))) guessNames();
}

async function guessNames() {
  const btn = $("generate");
  const inputs = [...$("speakers").querySelectorAll("input")];
  btn.disabled = true;
  inputs.forEach((inp) => { if (!inp.value) inp.placeholder = "Looking for the name…"; });
  try {
    const { names, evidence } = await api("names", { method: "POST", body: { turns: state.turns } });
    inputs.forEach((inp) => {
      const name = names[inp.dataset.label];
      if (name && !inp.value) {
        inp.value = name;
        if (evidence[inp.dataset.label]) inp.title = evidence[inp.dataset.label];
      }
    });
  } catch {
    // No guesses is fine: the host can still type names or leave the voice labels.
  } finally {
    inputs.forEach((inp) => { inp.placeholder = inp.dataset.label; });
    btn.disabled = false;
  }
}
$("back2").onclick = () => goto(1);

// ---------- Step 3: generate ----------
async function generate() {
  showErr("err2", "");
  const names = {};
  $("speakers").querySelectorAll("input").forEach((inp) => {
    names[inp.dataset.label] = inp.value.trim() || inp.dataset.label;
  });
  const turns = state.turns
    .map((t) => ({ ...t, speaker: names[t.speaker] ?? t.speaker }))
    .filter((t) => t.speaker.toLowerCase() !== "skip");

  goto(3);
  $("err3").hidden = true;
  $("retry-row").hidden = true;
  ["p-report", "p-feedback"].forEach((id) => { $(id).className = "active"; });

  try {
    const { id } = await api("generate", { method: "POST", body: { meta: state.meta, turns } });
    ["p-report", "p-feedback"].forEach((id) => { $(id).className = "done"; });
    location.href = `/m.html?id=${encodeURIComponent(id)}&new=1`;
  } catch (err) {
    ["p-report", "p-feedback"].forEach((id) => { $(id).className = ""; });
    showErr("err3", `${err.message} The transcript is still here, so you can just try again.`);
    $("retry-row").hidden = false;
  }
}
$("generate").onclick = generate;
$("retry").onclick = generate;
$("back3").onclick = () => goto(2);
