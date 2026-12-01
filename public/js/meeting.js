import { api, esc, formatDate, toast, searchUrl, askPasscode } from "/js/app.js";
import { toTelegram, feedbackMessage } from "/js/telegram.js";
import { icon } from "/js/icons.js";
import { sticker } from "/js/stickers.js";
import { voiceMap, avatar, TYPE_TONE } from "/js/voices.js";

const main = document.getElementById("main");
const params = new URLSearchParams(location.search);
const id = params.get("id");
let m = null;

async function load() {
  if (!id) return fail("This link is missing part of the address.");
  try {
    m = await api(`meetings/${encodeURIComponent(id)}`);
  } catch (e) {
    return fail(e.status === 404 ? "Maybe it was deleted, or the link got cut off." : e.message);
  }
  document.title = `${m.report.title || m.topic} · Speaking Club`;
  render();
}

function fail(msg) {
  main.removeAttribute("aria-busy");
  main.innerHTML = `<div class="report-head stack">${sticker("talk", "pink", 64)}<h1>Can't find this meeting</h1><p class="muted">${esc(msg)}</p><p><a class="btn btn-secondary" href="/">All meetings</a></p></div>`;
}

function section(name, tone, title, inner, aside = "") {
  return `<section class="block"><div class="section-head">${sticker(name, tone)}<h2>${title}</h2>${aside ? `<span class="aside">${aside}</span>` : ""}</div>${inner}</section>`;
}

function render() {
  const r = m.report || {};
  const voice = voiceMap(m.talk?.length ? m.talk.map((t) => t.name) : m.speakers);
  const html = [];
  const nameRe = new RegExp(`^(${m.speakers.map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})\\s*[:—–-]\\s*`);

  // Header: who spoke, how much
  const talk = m.talk?.length ? m.talk : m.speakers.map((name) => ({ name, pct: null }));
  html.push(`<div class="report-head">
    <p class="kicker">${icon("calendar", { size: 18 })}${esc(formatDate(m.date, { weekday: "long", day: "numeric", month: "long" }))}${m.host ? ` · hosted by ${esc(m.host)}` : ""}</p>
    <h1>${esc(r.title || m.topic)}</h1>
    ${r.title && r.title !== m.topic ? `<p class="muted" style="margin-top:10px">Topic: ${esc(m.topic)}</p>` : ""}
    <div class="people" aria-label="Who spoke">${talk.map((t) => `<span class="person-chip">${avatar(t.name, voice(t.name))}${esc(t.name)}${t.pct != null ? ` <span class="pct">${t.pct}%</span>` : ""}</span>`).join("")}</div>
    ${talk[0]?.pct != null ? `<div class="talkbar" role="img" aria-label="Share of talking time: ${talk.map((t) => `${esc(t.name)} ${t.pct}%`).join(", ")}">${talk.map((t) => `<span class="tone-${voice(t.name)}" style="flex:${Math.max(t.pct, 1)}"></span>`).join("")}</div>` : ""}
    ${r.summary ? `<p class="summary-bubble">${esc(r.summary)}</p>` : ""}
  </div>`);

  if (r.highlights?.length) {
    html.push(section("talk", "yellow", "What we talked about", `<ul class="points">${r.highlights.map((h) => {
      const who = h.match(nameRe)?.[1];
      return `<li>${who ? avatar(who, voice(who)) : `<span class="bullet"></span>`}<span>${esc(h)}</span></li>`;
    }).join("")}</ul>`));
  }

  if (r.vocabulary?.length) {
    const tilts = [-1.2, 0.8, -0.4, 1.1, -0.9, 0.5];
    html.push(section("card", "blue", "New words", `<div class="words">${r.vocabulary.map((v, i) => {
      const tone = TYPE_TONE[(v.type || "").toLowerCase()] || "orange";
      return `<article class="word" style="background:var(--${tone}-t);--tilt:${tilts[i % tilts.length]}deg">
        <div class="word-meta">
          <span class="tag"><i class="tone-${tone}"></i>${esc(v.type || "word")}</span>
          ${v.level ? `<span class="tag" title="CEFR level">${esc(v.level)}</span>` : ""}
        </div>
        <span class="word-term">${esc(v.term)}</span>
        <p>${esc(v.meaning)}</p>
        ${v.example ? `<p class="word-example">“${esc(v.example)}”</p>` : ""}
      </article>`;
    }).join("")}</div>`, `${r.vocabulary.length}`));
  }

  if (r.phrases?.length) {
    html.push(section("quote", "mint", "Useful phrases", `<div class="phrases">${r.phrases.map((p) =>
      `<div class="phrase"><b>${esc(p.phrase)}</b><span class="muted small">${esc(p.use)}</span></div>`).join("")}</div>`));
  }

  if (r.materials?.length) {
    html.push(section("tea", "lilac", "To read or watch", `<div class="card">${r.materials.map((x) => `
      <div class="material">
        <span class="kind">${esc(x.kind)}</span>
        <div>
          <a href="${searchUrl(x.query || x.title)}" target="_blank" rel="noopener"><strong>${esc(x.title)}</strong></a>
          <p class="muted small">${esc(x.why)}</p>
        </div>
      </div>`).join("")}</div>`, "links go to a search"));
  }

  if (r.next_topics?.length) {
    html.push(section("note", "orange", "Ideas for next time", `<div class="topics">${r.next_topics.map((t) => `
      <article class="topic">
        <h3>${esc(t.title)}</h3>
        <p class="muted">${esc(t.hook)}</p>
        ${t.questions?.length ? `<ol>${t.questions.map((q) => `<li>${esc(q)}</li>`).join("")}</ol>` : ""}
      </article>`).join("")}</div>`));
  }

  if (r.fun_fact) {
    html.push(`<section class="block"><div class="fact">${sticker("burst", "pink")}<p><strong>Fun fact:</strong> ${esc(r.fun_fact)}</p></div></section>`);
  }

  // ----- Host-only parts -----
  if (m.isHost && m.feedback?.speakers?.length) {
    html.push(section("pencil", "pink", "Personal tips", `
      <p class="private-note">${icon("lock")}Only hosts can see this. You can send each person their tips in a DM.</p>
      ${m.feedback.speakers.map((s, i) => `
        <details class="card person"${i === 0 ? " open" : ""}>
          <summary>${avatar(s.name, voice(s.name))}<h3>${esc(s.name)}</h3></summary>
          <div class="person-body">
          ${s.strengths?.length ? `<p class="label">What went well</p><ul class="points">${s.strengths.map((x) => `<li><span class="bullet" style="background:var(--mint)"></span><span>${esc(x)}</span></li>`).join("")}</ul>` : ""}
          ${s.corrections?.length ? `<p class="label">Could sound more natural</p>${s.corrections.map((c) => `
            <div class="fix">
              <span class="fix-said"><span class="visually-hidden">You said: </span>${esc(c.said)}</span>
              <span class="fix-better"><span class="visually-hidden">Better: </span>${esc(c.better)}</span>
              <span class="fix-why">${esc(c.why)}</span>
            </div>`).join("")}` : ""}
          ${s.tip ? `<p class="label">Tip for next time</p><p>${esc(s.tip)}</p>` : ""}
          <div class="btn-row" style="margin-top:16px"><button class="btn btn-secondary" data-copy-person="${i}">${icon("send")}Copy DM for ${esc(s.name)}</button></div>
          </div>
        </details>`).join("")}
      ${m.feedback.group_tip ? `<div class="fact" style="margin-top:14px;background:var(--yellow-t)">${sticker("group", "yellow")}<p><strong>For everyone:</strong> ${esc(m.feedback.group_tip)}</p></div>` : ""}`));
  }

  if (m.isHost && m.transcript?.length) {
    html.push(`<section class="block"><details class="card"><summary style="cursor:pointer;min-height:44px;display:flex;align-items:center;gap:14px">${sticker("tape", "blue")}<h2>Transcript</h2></summary>
      <div style="margin-top:12px">${m.transcript.map((t) => `<div class="turn">${avatar(t.speaker, voice(t.speaker))}<div><span class="turn-who">${esc(t.speaker)}</span><p>${esc(t.text)}</p></div></div>`).join("")}</div>
    </details></section>`);
  }

  html.push(m.isHost
    ? `<section class="block"><button class="btn btn-plain" id="delete">${icon("trash")}Delete this meeting…</button></section>`
    : `<section class="block"><button class="btn btn-plain" id="host-login">${icon("lock")}Host login</button></section>`);

  main.innerHTML = html.join("");
  main.removeAttribute("aria-busy");
  document.getElementById("sharebar").hidden = false;
  document.getElementById("fb-toggle-wrap").hidden = !(m.isHost && m.feedback?.speakers?.length);

  if (params.get("new")) { toast("The notes are ready"); history.replaceState(null, "", `?id=${encodeURIComponent(id)}`); }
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
  copy(toTelegram(m, { url: link(), includeFeedback: document.getElementById("fb-toggle").checked }), "Copied. Paste it into the group chat.");
document.getElementById("copy-link").onclick = () => copy(link(), "Link copied");

main.addEventListener("click", async (e) => {
  const t = e.target.closest("button");
  if (!t) return;
  const person = e.target.closest("[data-copy-person]");
  if (person) {
    const s = m.feedback.speakers[+person.dataset.copyPerson];
    return copy(feedbackMessage(s, m), `Copied. Send it to ${s.name}.`);
  }
  if (t.id === "host-login") {
    if (await askPasscode()) load();
  }
  if (t.id === "delete") {
    if (!confirm("Delete this meeting for everyone? You can't undo this.")) return;
    try {
      await api(`meetings/${encodeURIComponent(id)}`, { method: "DELETE" });
      location.href = "/";
    } catch (err) {
      toast(err.message);
    }
  }
});

load();
