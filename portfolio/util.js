// =============================================================
//  Small string helpers shared by every page.
// =============================================================

// Escape text for safe use inside HTML (element content and quoted attributes).
function esc(s) {
  return String(s).replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
  );
}

// Only these kinds of URL may become links: web, mail, in-page and sibling pages.
const SAFE_URL = /^(https?:\/\/|mailto:|#|[\w-]+\.html(#[\w-]*)?$)/i;

// Escape text, then turn [label](url) into links. External links open in a new tab.
function inlineLinks(s) {
  return esc(s).replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (match, label, url) => {
    // `url` is already escaped; check the original characters.
    const raw = url.replace(/&amp;/g, "&");
    if (!SAFE_URL.test(raw)) return match;
    const external = /^https?:/i.test(raw) ? ' target="_blank" rel="noopener"' : "";
    return `<a class="text-link" href="${url}"${external}>${label}</a>`;
  });
}

if (typeof module === "object" && module.exports) module.exports = { esc, inlineLinks };
