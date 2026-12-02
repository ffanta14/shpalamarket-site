import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { isValidPhone, orderText, priceOrder, type OrderInput } from "@shared/catalog";
import { SITE } from "@shared/site";
import { saveOrder } from "./db";
import { ENV } from "./_core/env";
import { notifyOwner } from "./_core/notification";

/**
 * Куди йдуть замовлення з сайту:
 *  1. Telegram — якщо задано змінні середовища TELEGRAM_BOT_TOKEN і TELEGRAM_CHAT_ID;
 *  2. сповіщення власнику проєкту на платформі Manus — якщо проєкт там розміщено;
 *  3. таблиця orders у базі даних (резервна копія) — якщо є DATABASE_URL.
 * Якщо не спрацював жоден канал сповіщень, сайт запропонує клієнту надіслати
 * замовлення у Viber / зателефонувати.
 */

export const orderInputSchema = z.object({
  kind: z.enum(["order", "callback"]),
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(10).max(30).refine(isValidPhone, "Некоректний номер телефону"),
  delivery: z.enum(["pickup", "delivery"]).optional(),
  address: z.string().trim().max(300).optional(),
  comment: z.string().trim().max(1000).optional(),
  items: z
    .array(z.object({ id: z.string().max(64), quantity: z.number().int().min(1).max(10000) }))
    .max(50),
  website: z.string().max(200).optional(),
});

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT = 6;
const recentRequests = new Map<string, number[]>();

function checkRateLimit(key: string) {
  const now = Date.now();
  const hits = (recentRequests.get(key) ?? []).filter((time) => now - time < RATE_WINDOW_MS);
  if (hits.length >= RATE_LIMIT) {
    throw new TRPCError({
      code: "TOO_MANY_REQUESTS",
      message: "Забагато заявок поспіль. Зателефонуйте нам, будь ласка.",
    });
  }
  hits.push(now);
  recentRequests.set(key, hits);
  if (recentRequests.size > 5000) recentRequests.clear();
}

function makeOrderCode() {
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, "0");
  const date = `${pad(now.getFullYear() % 100)}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
  return `${date}-${Math.floor(1000 + Math.random() * 9000)}`;
}

async function sendTelegram(text: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return false;
  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: text.slice(0, 4000), disable_web_page_preview: true }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) console.warn("[Orders] Telegram відповів", response.status, await response.text());
    return response.ok;
  } catch (error) {
    console.warn("[Orders] Telegram недоступний:", error);
    return false;
  }
}

async function sendPlatformNotification(title: string, content: string) {
  if (!ENV.forgeApiUrl || !ENV.forgeApiKey) return false;
  try {
    return await notifyOwner({ title, content });
  } catch (error) {
    console.warn("[Orders] Сповіщення платформи не надіслано:", error);
    return false;
  }
}

export async function createOrder(input: OrderInput, clientKey: string) {
  // Бот заповнив приховане поле — мовчки "приймаємо", нікуди не надсилаємо
  if (input.website) return { ok: true as const, code: makeOrderCode() };

  checkRateLimit(clientKey);

  const { lines, total } = priceOrder(input.items);
  if (input.kind === "order" && lines.length === 0) {
    throw new TRPCError({ code: "BAD_REQUEST", message: "Кошик порожній" });
  }
  if (input.kind === "order" && input.delivery === "delivery" && !input.address) {
    throw new TRPCError({ code: "BAD_REQUEST", message: "Вкажіть адресу доставки" });
  }

  const code = makeOrderCode();
  const createdAt = new Date().toLocaleString("uk-UA", { timeZone: "Europe/Kyiv" });
  const text = `${SITE.name}: ${orderText(input, code)}\n\n${createdAt}`;
  const title = input.kind === "callback" ? `Запит на дзвінок № ${code}` : `Замовлення № ${code} — ${total.toLocaleString("uk-UA")} грн`;

  const [telegram, platform] = await Promise.all([sendTelegram(text), sendPlatformNotification(title, text)]);

  await saveOrder({
    code,
    kind: input.kind,
    name: input.name,
    phone: input.phone,
    delivery: input.delivery ?? null,
    address: input.address ?? null,
    comment: input.comment ?? null,
    items: JSON.stringify(lines),
    total,
    notified: telegram || platform ? 1 : 0,
  });

  if (!telegram && !platform) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Замовлення не вдалося передати менеджеру",
    });
  }

  return { ok: true as const, code };
}
