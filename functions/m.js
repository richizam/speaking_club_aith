// /m?id=... serves the static report page, with the meeting's title and summary
// in the meta tags so Telegram (and other chats) show a proper link preview.
export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const page = await env.ASSETS.fetch(new URL("/m", url));
  const id = url.searchParams.get("id");
  if (!id || !page.ok) return page;

  const row = await env.DB.prepare(
    "SELECT topic, json_extract(report, '$.title') AS title, json_extract(report, '$.summary') AS summary FROM meetings WHERE id = ?"
  ).bind(id).first().catch(() => null);
  if (!row) return page;

  const title = `${row.title || row.topic} · Speaking Club`;
  const description = row.summary || row.topic;
  const image = `${url.origin}/og.png`;
  const tags = [
    ["og:type", "article"],
    ["og:site_name", "AITH Speaking Club"],
    ["og:title", title],
    ["og:description", description],
    ["og:url", `${url.origin}/m?id=${encodeURIComponent(id)}`],
    ["og:image", image],
    ["og:image:width", "1200"],
    ["og:image:height", "630"],
  ].map(([p, c]) => `<meta property="${p}" content="${attr(c)}">`);
  tags.push(`<meta name="twitter:card" content="summary_large_image">`, `<meta name="description" content="${attr(description)}">`);

  return new HTMLRewriter()
    .on("title", { element: (el) => el.setInnerContent(title) })
    .on("head", { element: (el) => el.append(tags.join("\n"), { html: true }) })
    .transform(page);
}

function attr(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
}
