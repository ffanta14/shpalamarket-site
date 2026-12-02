import { useState } from "react";
import { Check, Copy, MessageCircle, Phone, Send } from "lucide-react";
import { SITE, telHref } from "@shared/site";
import { copyText, telegramHref, viberHref } from "@/lib/contact";

/**
 * Показується, якщо сайт не зміг відправити заявку (немає сервера або звʼязку).
 * Текст заявки вже складено — клієнту лишається надіслати його в месенджер.
 */
export function SendDirect({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    const ok = await copyText(text);
    setCopied(ok);
    if (ok) window.setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="direct">
      <p>
        Сайт зараз не може відправити заявку. Надішліть її нам напряму — текст уже готовий, або просто
        зателефонуйте.
      </p>
      <pre className="direct-text">{text}</pre>
      <div className="direct-actions">
        {SITE.viber && (
          <a className="btn btn-primary" href={viberHref(text)}>
            <MessageCircle size={18} /> Надіслати у Viber
          </a>
        )}
        {SITE.telegram && (
          <a className="btn" href={telegramHref()} target="_blank" rel="noreferrer" onClick={copy}>
            <Send size={18} /> Telegram
          </a>
        )}
        <button type="button" className="btn" onClick={copy}>
          {copied ? <Check size={18} /> : <Copy size={18} />} {copied ? "Скопійовано" : "Скопіювати текст"}
        </button>
        <a className="btn" href={telHref()}>
          <Phone size={18} /> {SITE.phoneDisplay}
        </a>
      </div>
      {SITE.telegram && <p className="hint">Для Telegram скопіюйте текст і вставте його в чат.</p>}
    </div>
  );
}
