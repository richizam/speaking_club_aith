import { api, esc, formatDate, toast, searchUrl, askPasscode } from "/js/app.js";
import { toTelegram, feedbackMessage } from "/js/telegram.js";

const main = document.getElementById("main");
const params = new URLSearchParams(location.search);
const id = params.get("id");
let m = null;

async function load() {
  if (!id) return fail("This link is missing the meeting id.");
  try {
    m = await api(`meetings/${encodeURIComponent(id)}`);
  } catch (e) {
    return fail(e.status === 404 ? "This report doesn't exist or was deleted." : e.message);
  }
  document.title = `${m.report.title || m.topic} · Speaking Club`;
  render();
}

function fail(msg) {
  main.removeAttribute("aria-busy");
  main.innerHTML = `<div class="report-head stack"><h1>Report not found</h1><p class="muted">${esc(msg)}</p><p><a class="btn btn-secondary" href="/">See all meetings</a></p></div>`;
}

function section(title, inner, extra = "") {
  return `<section class="block"><div class="section-head"><h2>${title}</h2>${extra}</div>${inner}</section>`;
}

function render() {
  const r = m.report || {};
  const html = [];

  html.push(`<div class="report-head">
    <p class="eyebrow"><span class="dot"></span>${esc(formatDate(m.date, { day: "numeric", month: "long", year: "numeric" }))}${m.host ? ` · Hosted by ${esc(m.host)}` : ""}</p>
    <h1>${esc(r.title || m.topic)}</h1>
    ${r.title && r.title !== m.topic ? `<p class="muted" style="margin-top:10px">${esc(m.topic)}</p>` : ""}
    ${r.summary ? `<p class="lede">${esc(r.summary)}</p>` : ""}
    <div class="people" aria-label="Participants">${m.speakers.map((s) => `<span class="chip">${esc(s)}</span>`).join("")}</div>
  </div>`);

  if (r.highlights?.length) {
    html.push(section("What we talked about", `<ul class="points">${r.highlights.map((h) => `<li>${esc(h)}</li>`).join("")}</ul>`));
  }

  if (r.vocabulary?.length) {
    html.push(section("Words worth keeping", `<div class="words">${r.vocabulary.map((v) => `
      <article class="word">
        <div class="word-top"><span class="word-term">${esc(v.term)}</span>${v.level ? `<span class="level" title="CEFR level">${esc(v.level)}</span>` : ""}</div>
        ${v.type ? `<span class="word-type">${esc(v.type)}</span>` : ""}
        <p>${esc(v.meaning)}</p>
        ${v.example ? `<p class="word-example">${esc(v.example)}</p>` : ""}
      </article>`).join("")}</div>`, `<span class="eyebrow">${r.vocabulary.length} items</span>`));
  }

  if (r.phrases?.length) {
    html.push(section("Useful phrases", `<table class="phrase-table"><tbody>${r.phrases.map((p) => `<tr><td>${esc(p.phrase)}</td><td class="muted">${esc(p.use)}</td></tr>`).join("")}</tbody></table>`));
  }

  if (r.materials?.length) {
    html.push(section("To read, watch or listen", `<div>${r.materials.map((x) => `
      <div class="material">
        <span class="kind">${esc(x.kind)}</span>
        <div>
          <a href="${searchUrl(x.query || x.title)}" target="_blank" rel="noopener"><strong>${esc(x.title)}</strong></a>
          <p class="muted small">${esc(x.why)}</p>
        </div>
      </div>`).join("")}</div>`, `<span class="eyebrow">Links open a search</span>`));
  }

  if (r.next_topics?.length) {
    html.push(section("Ideas for next time", `<div class="topics">${r.next_topics.map((t) => `
      <article class="card topic">
        <h3>${esc(t.title)}</h3>
        <p class="muted">${esc(t.hook)}</p>
        ${t.questions?.length ? `<ol>${t.questions.map((q) => `<li>${esc(q)}</li>`).join("")}</ol>` : ""}
      </article>`).join("")}</div>`));
  }

  if (r.fun_fact) {
    html.push(`<section class="block"><div class="fact"><span class="dot" style="margin-top:.55em"></span><p><strong>Fun fact.</strong> ${esc(r.fun_fact)}</p></div></section>`);
  }

  // ----- Host-only parts -----
  if (m.isHost && m.feedback?.speakers?.length) {
    html.push(section("Language notes", `
      <p class="private-note"><span aria-hidden="true">🔒</span> Only hosts see this. Send each person their notes privately, or include them in the group post.</p>
      ${m.feedback.speakers.map((s, i) => `
        <details class="card person"${i === 0 ? " open" : ""}>
          <summary><h3>${esc(s.name)}</h3></summary>
          ${s.strengths?.length ? `<p class="label">What went well</p><ul class="points">${s.strengths.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
          ${s.corrections?.length ? `<p class="label">Try saying it like this</p>${s.corrections.map((c) => `
            <div class="fix">
              <span class="fix-said"><span class="visually-hidden">You said: </span>${esc(c.said)}</span>
              <span class="fix-better">${esc(c.better)}</span>
              <span class="fix-why">${esc(c.why)}</span>
            </div>`).join("")}` : ""}
          ${s.tip ? `<p class="label">Tip for next time</p><p>${esc(s.tip)}</p>` : ""}
          <div class="btn-row" style="margin-top:16px"><button class="btn btn-secondary" data-copy-person="${i}">Copy message for ${esc(s.name)}</button></div>
        </details>`).join("")}
      ${m.feedback.group_tip ? `<div class="fact" style="margin-top:16px"><span class="dot" style="margin-top:.55em"></span><p><strong>For the whole group.</strong> ${esc(m.feedback.group_tip)}</p></div>` : ""}`));
  }

  if (m.isHost && m.transcript?.length) {
    html.push(`<section class="block"><details><summary style="cursor:pointer;min-height:44px;display:flex;align-items:center"><h2>Transcript</h2></summary>
      <div style="margin-top:12px">${m.transcript.map((t) => `<div class="turn"><span class="turn-who">${esc(t.speaker)}</span><p>${esc(t.text)}</p></div>`).join("")}</div>
    </details></section>`);
  }

  if (m.isHost) {
    html.push(`<section class="block"><button class="btn btn-plain" id="delete" style="padding:0">Delete this report…</button></section>`);
  } else {
    html.push(`<section class="block"><button class="btn btn-plain" id="host-login" style="padding:0">Host? Unlock language notes</button></section>`);
  }

  main.innerHTML = html.join("");
  main.removeAttribute("aria-busy");
  document.getElementById("sharebar").hidden = false;
  document.getElementById("fb-toggle-wrap").hidden = !(m.isHost && m.feedback?.speakers?.length);

  if (params.get("new")) { toast("Report ready"); history.replaceState(null, "", `?id=${encodeURIComponent(id)}`); }
}

// ---------- Actions ----------
const link = () => `${location.origin}/m.html?id=${encodeURIComponent(id)}`;

async function copy(text, msg) {
  try {
    await navigator.clipboard.writeText(text);
    toast(msg);
  } catch {
    window.prompt("Copy this text:", text);
  }
}

document.getElementById("copy-tg").onclick = () =>
  copy(toTelegram(m, { url: link(), includeFeedback: document.getElementById("fb-toggle").checked }), "Copied — paste it in the Telegram group");
document.getElementById("copy-link").onclick = () => copy(link(), "Link copied");

main.addEventListener("click", async (e) => {
  const person = e.target.closest("[data-copy-person]");
  if (person) {
    const s = m.feedback.speakers[+person.dataset.copyPerson];
    return copy(feedbackMessage(s, m), `Copied — send it to ${s.name}`);
  }
  if (e.target.id === "host-login") {
    if (await askPasscode()) load();
  }
  if (e.target.id === "delete") {
    if (!confirm("Delete this report for everyone? This can't be undone.")) return;
    try {
      await api(`meetings/${encodeURIComponent(id)}`, { method: "DELETE" });
      location.href = "/";
    } catch (err) {
      toast(err.message);
    }
  }
});

load();
