import { useState } from "react";
import { X } from "lucide-react";
import { formatPrice, type Product } from "@shared/catalog";
import { Overlay } from "./Overlay";
import { QuantityInput } from "./QuantityInput";

type ProductModalProps = {
  product: Product;
  inCart: number;
  onAdd: (quantity: number) => void;
  onClose: () => void;
};

export function StockNote({ product }: { product: Product }) {
  return <p className={`stock ${product.inStock ? "stock-in" : "stock-order"}`}>{product.stockNote}</p>;
}

export function ProductModal({ product, inCart, onAdd, onClose }: ProductModalProps) {
  const [quantity, setQuantity] = useState(1);

  return (
    <Overlay onClose={onClose} variant="modal" labelledBy="product-title">
      <button type="button" className="icon-btn panel-close" onClick={onClose} aria-label="Закрити">
        <X size={22} />
      </button>
      <div className="product-modal">
        <div className="pm-photo">
          <img src={product.image} alt={product.name} />
        </div>
        <div className="pm-info">
          <h2 id="product-title">{product.name}</h2>
          <p className="pm-price">
            <strong>{formatPrice(product.price)}</strong> за {product.unit}
          </p>
          <StockNote product={product} />
          <p className="pm-description">{product.description}</p>
          <dl className="specs">
            {product.specs.map((spec) => (
              <div key={spec.label}>
                <dt>{spec.label}</dt>
                <dd>{spec.value}</dd>
              </div>
            ))}
          </dl>
          <div className="pm-actions">
            <div className="pm-buy">
              <QuantityInput value={quantity} onChange={setQuantity} label={`Кількість, ${product.unit}`} />
              <p className="pm-total">
                Разом <strong>{formatPrice(product.price * quantity)}</strong>
              </p>
            </div>
            <button type="button" className="btn btn-primary btn-lg btn-block" onClick={() => onAdd(quantity)}>
              Додати в кошик
            </button>
            {inCart > 0 && (
              <p className="pm-note">
                У кошику вже {inCart} {product.unit}
              </p>
            )}
          </div>
        </div>
      </div>
    </Overlay>
  );
}
