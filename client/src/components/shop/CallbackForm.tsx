import { useState, type FormEvent } from "react";
import { Check } from "lucide-react";
import { isValidPhone, orderText, type OrderInput } from "@shared/catalog";
import { SITE } from "@shared/site";
import { trpc } from "@/lib/trpc";
import { Field } from "./CartDrawer";
import { SendDirect } from "./SendDirect";

type FieldErrors = Partial<Record<"name" | "phone", string>>;

/** Коротка форма «Передзвоніть мені» у блоці контактів */
export function CallbackForm() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [comment, setComment] = useState("");
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [state, setState] = useState<"form" | "done" | "direct">("form");
  const [directText, setDirectText] = useState("");
  const createOrder = trpc.orders.create.useMutation();

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (createOrder.isPending) return;
    const next: FieldErrors = {};
    if (name.trim().length < 2) next.name = "Вкажіть імʼя";
    if (!isValidPhone(phone)) next.phone = "Вкажіть номер повністю, наприклад 067 123 45 67";
    setErrors(next);
    if (next.name || next.phone) {
      document.getElementById(next.name ? "callback-name" : "callback-phone")?.focus();
      return;
    }

    const payload: OrderInput = {
      kind: "callback",
      name: name.trim(),
      phone: phone.trim(),
      comment: comment.trim() || undefined,
      items: [],
      website,
    };

    try {
      await createOrder.mutateAsync(payload);
      setState("done");
    } catch {
      setDirectText(orderText(payload));
      setState("direct");
    }
  };

  return (
    <div className="callback" id="callback">
      <h3>Передзвонимо й порахуємо</h3>

      {state === "form" && (
        <>
          <p className="callback-lead">
            Не знаєте, які шпали потрібні або скільки? Залиште номер — менеджер передзвонить{" "}
            {SITE.callbackPromise}.
          </p>
          <form className="form" onSubmit={submit} noValidate>
            <Field id="callback-name" label="Імʼя" error={errors.name}>
              <input
                id="callback-name"
                autoComplete="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                aria-invalid={!!errors.name}
              />
            </Field>
            <Field id="callback-phone" label="Телефон" error={errors.phone}>
              <input
                id="callback-phone"
                type="tel"
                autoComplete="tel"
                placeholder="+38 0__ ___ __ __"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                aria-invalid={!!errors.phone}
              />
            </Field>
            <Field id="callback-comment" label="Що потрібно (необовʼязково)">
              <textarea
                id="callback-comment"
                rows={3}
                placeholder="Наприклад: 40 шпал для підпірної стінки, доставка в Бровари"
                value={comment}
                onChange={(event) => setComment(event.target.value)}
              />
            </Field>
            <input
              className="trap"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              name="website"
              value={website}
              onChange={(event) => setWebsite(event.target.value)}
            />
            <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={createOrder.isPending}>
              {createOrder.isPending ? "Надсилаємо…" : "Передзвоніть мені"}
            </button>
          </form>
        </>
      )}

      {state === "done" && (
        <div className="done done-inline" role="status">
          <span className="done-icon">
            <Check size={24} strokeWidth={2.5} />
          </span>
          <p>
            Дякуємо, {name.trim()}! Передзвонимо на {phone} {SITE.callbackPromise}.
          </p>
        </div>
      )}

      {state === "direct" && <SendDirect text={directText} />}
    </div>
  );
}
