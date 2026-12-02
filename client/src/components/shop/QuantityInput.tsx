import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { clampQuantity } from "@/lib/cart";

type QuantityInputProps = {
  value: number;
  onChange: (value: number) => void;
  label: string;
  size?: "default" | "small";
};

/** Кількість: кнопки −/+ і поле, куди можна одразу вписати, наприклад, 120 */
export function QuantityInput({ value, onChange, label, size = "default" }: QuantityInputProps) {
  // Поки людина друкує, показуємо введений текст; в інший час — фактичну кількість
  const [draft, setDraft] = useState<string | null>(null);

  return (
    <div className={`qty qty-${size}`}>
      <button
        type="button"
        onClick={() => onChange(clampQuantity(value - 1))}
        disabled={value <= 1}
        aria-label="Зменшити кількість"
      >
        <Minus size={16} />
      </button>
      <input
        inputMode="numeric"
        pattern="[0-9]*"
        value={draft ?? String(value)}
        aria-label={label}
        onChange={(event) => {
          const digits = event.target.value.replace(/\D/g, "").slice(0, 5);
          setDraft(digits);
          const parsed = parseInt(digits, 10);
          if (parsed >= 1) onChange(clampQuantity(parsed));
        }}
        onBlur={() => setDraft(null)}
        onFocus={(event) => {
          setDraft(String(value));
          event.target.select();
        }}
      />
      <button type="button" onClick={() => onChange(clampQuantity(value + 1))} aria-label="Збільшити кількість">
        <Plus size={16} />
      </button>
    </div>
  );
}
