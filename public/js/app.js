// Shared helpers for every page.
import { logo, hydrateIcons, icon } from "/js/icons.js";
import { sticker, wobbleDefs } from "/js/stickers.js";

// Header logo + <i data-icon> placeholders on every page.
document.querySelectorAll(".brand").forEach((b) => b.insertAdjacentHTML("afterbegin", logo));
document.body.insertAdjacentHTML("afterbegin", wobbleDefs);
document.querySelectorAll("[data-sticker]").forEach((el) => { el.outerHTML = sticker(el.dataset.sticker, el.dataset.tone); });
hydrateIcons();
const KEY = "aith-host-passcode";

export const passcode = {
  get: () => localStorage.getItem(KEY) || "",
  set: (v) => localStorage.setItem(KEY, v),
  clear: () => localStorage.removeItem(KEY),
};

export async function api(path, { method = "GET", body, headers = {}, raw = false } = {}) {
  const h = { ...headers };
  const code = passcode.get();
  if (code) h["x-passcode"] = code;
  if (body !== undefined && !raw) h["content-type"] = "application/json";

  const res = await fetch(`/api/${path}`, {
    method,
    headers: h,
    body: body === undefined ? undefined : raw ? body : JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status}).`);
    err.status = res.status;
    throw err;
  }
  return data;
}

// Ask for the host passcode in a dialog. Resolves true when a valid one is saved.
export function askPasscode() {
  return new Promise((resolve) => {
    let dlg = document.getElementById("passcode-dialog");
    if (!dlg) {
      dlg = document.createElement("dialog");
      dlg.id = "passcode-dialog";
      dlg.innerHTML = `
        <form method="dialog" class="stack" style="--gap:16px">
          ${sticker("lock", "yellow")}
          <h2>Host passcode</h2>
          <p class="muted small">Only hosts can add meetings, since each one uses a bit of our API budget. Ask Ricardo for the code.</p>
          <div class="field">
            <label for="pc-input">Passcode</label>
            <input id="pc-input" type="password" autocomplete="current-password" required>
          </div>
          <p class="notice error" id="pc-error" hidden>That code didn't work. Check it and try again.</p>
          <div class="btn-row" style="flex-direction:row-reverse;justify-content:flex-start">
            <!-- Unlock comes first in the DOM so pressing Enter picks it; row-reverse keeps it on the right -->
            <button class="btn btn-primary" value="ok">Unlock</button>
            <button class="btn btn-plain" value="cancel" formnovalidate>Cancel</button>
          </div>
        </form>`;
      document.body.append(dlg);
    }
    const input = dlg.querySelector("#pc-input");
    const errEl = dlg.querySelector("#pc-error");
    errEl.hidden = true;
    input.value = "";

    dlg.querySelector("form").onsubmit = async (e) => {
      if (e.submitter?.value === "cancel") return; // Enter submits too, with no submitter or the first button
      e.preventDefault();
      passcode.set(input.value.trim());
      try {
        await api("check", { method: "POST", body: {} });
        dlg.close("ok");
      } catch {
        passcode.clear();
        errEl.hidden = false;
        input.select();
      }
    };
    dlg.onclose = () => resolve(dlg.returnValue === "ok");
    dlg.showModal();
  });
}

export function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

export function formatDate(iso, opts = { day: "numeric", month: "short", year: "numeric" }) {
  if (!iso) return "";
  const d = new Date(iso + "T12:00:00");
  return d.toLocaleDateString("en-GB", opts);
}

export function toast(msg) {
  const el = document.createElement("div");
  el.className = "toast";
  el.setAttribute("role", "status");
  el.innerHTML = icon("notes", { size: 20 }) + `<span></span>`;
  el.querySelector("span").textContent = msg;
  document.body.append(el);
  setTimeout(() => el.remove(), 2200);
}

export function searchUrl(query) {
  return `https://www.google.com/search?q=${encodeURIComponent(query)}`;
}
