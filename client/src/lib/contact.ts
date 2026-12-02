import { SITE } from "@shared/site";

export const viberHref = (text?: string) => {
  const number = encodeURIComponent(SITE.viber.replace(/[^+\d]/g, ""));
  return text ? `viber://chat?number=${number}&draft=${encodeURIComponent(text)}` : `viber://chat?number=${number}`;
};

export const telegramHref = () => `https://t.me/${SITE.telegram.replace(/^@/, "")}`;

export const mailHref = (subject?: string, body?: string) => {
  const params = new URLSearchParams();
  if (subject) params.set("subject", subject);
  if (body) params.set("body", body);
  const query = params.toString().replace(/\+/g, "%20");
  return `mailto:${SITE.email}${query ? `?${query}` : ""}`;
};

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  }
}

export function scrollToSection(id: string, focusId?: string) {
  const section = document.getElementById(id);
  if (!section) return;
  section.scrollIntoView({ behavior: "smooth", block: "start" });
  if (focusId) {
    window.setTimeout(() => document.getElementById(focusId)?.focus({ preventScroll: true }), 450);
  }
}
