import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { ArrowLeft, Check, ShoppingCart, Trash2, X } from "lucide-react";
import {
  formatPrice,
  isValidPhone,
  orderText,
  type DeliveryMethod,
  type OrderInput,
} from "@shared/catalog";
import { SITE } from "@shared/site";
import type { Cart } from "@/lib/cart";
import { trpc } from "@/lib/trpc";
import { Overlay } from "./Overlay";
import { QuantityInput } from "./QuantityInput";
import { SendDirect } from "./SendDirect";

type Step = "cart" | "checkout" | "done" | "direct";
type FieldErrors = Partial<Record<"name" | "phone" | "address", string>>;

const TITLES: Record<Step, string> = {
  cart: "Кошик",
  checkout: "Оформлення замовлення",
  done: "Замовлення прийнято",
  direct: "Надішліть замовлення напряму",
};

export function CartDrawer({ cart, onClose, onBrowse }: { cart: Cart; onClose: () => void; onBrowse: () => void }) {
  const [step, setStep] = useState<Step>("cart");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [delivery, setDelivery] = useState<DeliveryMethod>("pickup");
  const [address, setAddress] = useState("");
  const [comment, setComment] = useState("");
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [orderCode, setOrderCode] = useState("");
  const [directText, setDirectText] = useState("");
  const bodyRef = useRef<HTMLDivElement>(null);
  const createOrder = trpc.orders.create.useMutation();

  const goTo = (next: Step) => {
    setStep(next);
    bodyRef.current?.scrollTo({ top: 0 });
  };

  const validate = () => {
    const next: FieldErrors = {};
    if (name.trim().length < 2) next.name = "Вкажіть імʼя";
    if (!isValidPhone(phone)) next.phone = "Вкажіть номер повністю, наприклад 067 123 45 67";
    if (delivery === "delivery" && address.trim().length < 3) next.address = "Вкажіть місто та адресу доставки";
    return next;
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (createOrder.isPending) return;
    const nextErrors = validate();
    setErrors(nextErrors);
    const firstInvalid = (["name", "phone", "address"] as const).find((field) => nextErrors[field]);
    if (firstInvalid) {
      document.getElementById(`order-${firstInvalid}`)?.focus();
      return;
    }

    const payload: OrderInput = {
      kind: "order",
      name: name.trim(),
      phone: phone.trim(),
      delivery,
      address: delivery === "delivery" ? address.trim() : undefined,
      comment: comment.trim() || undefined,
      items: cart.items,
      website,
    };

    try {
      const response = await createOrder.mutateAsync(payload);
      setOrderCode(response.code);
      cart.clear();
      goTo("done");
    } catch {
      setDirectText(orderText(payload));
      goTo("direct");
    }
  };

  const isEmpty = cart.lines.length === 0;

  return (
    <Overlay onClose={onClose} variant="drawer" labelledBy="cart-title">
      <div className="drawer-head">
        {step === "checkout" || step === "direct" ? (
          <button type="button" className="icon-btn" onClick={() => goTo(step === "direct" ? "checkout" : "cart")} aria-label="Назад">
            <ArrowLeft size={22} />
          </button>
        ) : null}
        <h2 id="cart-title">{TITLES[step]}</h2>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Закрити">
          <X size={22} />
        </button>
      </div>

      <div className="drawer-body" ref={bodyRef}>
        {step === "cart" && isEmpty && (
          <div className="empty">
            <ShoppingCart size={40} strokeWidth={1.5} />
            <h3>Кошик порожній</h3>
            <p>Оберіть шпали в каталозі — або зателефонуйте, і ми підберемо їх разом.</p>
            <button type="button" className="btn btn-primary" onClick={onBrowse}>
              Перейти до каталогу
            </button>
          </div>
        )}

        {step === "cart" && !isEmpty && (
          <ul className="cart-lines">
            {cart.lines.map(({ product, quantity }) => (
              <li key={product.id} className="cart-line">
                <img src={product.image} alt="" style={{ objectPosition: product.imagePosition }} />
                <div className="cart-line-info">
                  <h3>{product.name}</h3>
                  <p>
                    {formatPrice(product.price)} за {product.unit}
                  </p>
                  <QuantityInput
                    size="small"
                    value={quantity}
                    onChange={(value) => cart.setQuantity(product.id, value)}
                    label={`Кількість: ${product.name}`}
                  />
                </div>
                <div className="cart-line-side">
                  <strong>{formatPrice(product.price * quantity)}</strong>
                  <button
                    type="button"
                    className="icon-btn icon-btn-quiet"
                    onClick={() => cart.remove(product.id)}
                    aria-label={`Видалити: ${product.name}`}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        {step === "checkout" && (
          <form id="checkout-form" className="form" onSubmit={submit} noValidate>
            <div className="checkout-summary">
              {cart.lines.map(({ product, quantity }) => (
                <p key={product.id}>
                  <span>{product.name}</span>
                  <span>
                    {quantity} {product.unit}
                  </span>
                </p>
              ))}
              <p className="checkout-summary-total">
                <span>Разом без доставки</span>
                <strong>{formatPrice(cart.total)}</strong>
              </p>
            </div>

            <Field id="order-name" label="Імʼя" error={errors.name}>
              <input
                id="order-name"
                autoComplete="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                aria-invalid={!!errors.name}
              />
            </Field>
            <Field id="order-phone" label="Телефон" error={errors.phone}>
              <input
                id="order-phone"
                type="tel"
                autoComplete="tel"
                placeholder="+38 0__ ___ __ __"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                aria-invalid={!!errors.phone}
              />
            </Field>

            <fieldset className="choice">
              <legend>Як отримати</legend>
              <label>
                <input
                  type="radio"
                  name="delivery"
                  checked={delivery === "pickup"}
                  onChange={() => setDelivery("pickup")}
                />
                <span>Самовивіз зі складу</span>
              </label>
              <label>
                <input
                  type="radio"
                  name="delivery"
                  checked={delivery === "delivery"}
                  onChange={() => setDelivery("delivery")}
                />
                <span>Доставка</span>
              </label>
            </fieldset>

            {delivery === "delivery" && (
              <Field id="order-address" label="Місто та адреса" error={errors.address}>
                <input
                  id="order-address"
                  autoComplete="street-address"
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                  aria-invalid={!!errors.address}
                />
              </Field>
            )}

            <Field id="order-comment" label="Коментар (необовʼязково)">
              <textarea
                id="order-comment"
                rows={3}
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
          </form>
        )}

        {step === "done" && (
          <div className="done">
            <span className="done-icon">
              <Check size={28} strokeWidth={2.5} />
            </span>
            <h3>Дякуємо, замовлення прийнято</h3>
            <p className="done-code">
              Номер замовлення <strong>{orderCode}</strong>
            </p>
            <p>
              Передзвонимо на {phone} {SITE.callbackPromise}, підтвердимо ціну та доставку.
            </p>
          </div>
        )}

        {step === "direct" && <SendDirect text={directText} />}
      </div>

      {step === "cart" && !isEmpty && (
        <div className="drawer-foot">
          <p className="drawer-total">
            <span>Разом</span>
            <strong>{formatPrice(cart.total)}</strong>
          </p>
          <p className="drawer-note">Доставка — за окремим розрахунком.</p>
          <button type="button" className="btn btn-primary btn-lg btn-block" onClick={() => goTo("checkout")}>
            Оформити замовлення
          </button>
        </div>
      )}

      {step === "checkout" && (
        <div className="drawer-foot">
          <button
            type="submit"
            form="checkout-form"
            className="btn btn-primary btn-lg btn-block"
            disabled={createOrder.isPending}
          >
            {createOrder.isPending ? "Надсилаємо…" : "Надіслати замовлення"}
          </button>
          <p className="drawer-note">Менеджер передзвонить {SITE.callbackPromise}.</p>
        </div>
      )}

      {step === "done" && (
        <div className="drawer-foot">
          <button type="button" className="btn btn-primary btn-lg btn-block" onClick={onClose}>
            Готово
          </button>
        </div>
      )}
    </Overlay>
  );
}

export function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className={`field ${error ? "field-error" : ""}`}>
      <label htmlFor={id}>{label}</label>
      {children}
      {error && (
        <p className="field-message" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
