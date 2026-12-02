import { useMemo, useState } from "react";
import { Check, FileCheck, MapPin, Mail, MessageCircle, Phone, Send, ShoppingCart, Truck, Warehouse } from "lucide-react";
import { toast } from "sonner";
import { CATEGORIES, PRODUCTS, formatPrice, type CategoryId, type Product } from "@shared/catalog";
import { SITE, mapHref, telHref } from "@shared/site";
import { useCart } from "@/lib/cart";
import { mailHref, scrollToSection, telegramHref, viberHref } from "@/lib/contact";
import { CallbackForm } from "@/components/shop/CallbackForm";
import { CartDrawer } from "@/components/shop/CartDrawer";
import { ProductModal, StockNote } from "@/components/shop/ProductModal";

const HERO_IMAGE = "/images/shpala-prosochena.jpg";
const lowestPrice = Math.min(...PRODUCTS.map((product) => product.price));
/** Короткі слова (зі, в, на…) не залишаються в кінці рядка */
const keepShortWords = (text: string) => text.replace(/(^|\s)(\S{1,2})\s/g, "$1$2\u00a0");

function Logo() {
  return (
    <a className="logo" href="#top" aria-label={`${SITE.name} — на початок сторінки`}>
      <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true">
        <rect width="30" height="30" rx="6" fill="var(--yellow)" />
        <rect x="6" y="8" width="18" height="4" rx="1" fill="var(--ink)" />
        <rect x="6" y="18" width="18" height="4" rx="1" fill="var(--ink)" />
      </svg>
      <span>{SITE.name}</span>
    </a>
  );
}

function ProductCard({
  product,
  inCart,
  onOpen,
  onAdd,
}: {
  product: Product;
  inCart: number;
  onOpen: () => void;
  onAdd: () => void;
}) {
  return (
    <article className="card">
      <button type="button" className="card-photo" onClick={onOpen} aria-label={`${product.name} — детальніше`}>
        <img src={product.image} alt="" loading="lazy" style={{ objectPosition: product.imagePosition }} />
        <span className="tag">
          {formatPrice(product.price)}
          <small>/{product.unit}</small>
        </span>
      </button>
      <h3>
        <button type="button" className="card-title" onClick={onOpen}>
          {product.name}
        </button>
      </h3>
      <p className="card-size">{product.size}</p>
      <StockNote product={product} />
      <div className="card-actions">
        <button type="button" className="btn btn-primary" onClick={onAdd}>
          Додати в кошик
        </button>
        {inCart > 0 && (
          <span className="in-cart">
            <Check size={16} /> У кошику {inCart} {product.unit}
          </span>
        )}
      </div>
    </article>
  );
}

export default function Home() {
  const cart = useCart();
  const [category, setCategory] = useState<"all" | CategoryId>("all");
  const [openProduct, setOpenProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);

  const visibleProducts = useMemo(
    () => (category === "all" ? PRODUCTS : PRODUCTS.filter((product) => product.category === category)),
    [category],
  );

  const openCart = () => {
    toast.dismiss();
    setOpenProduct(null);
    setCartOpen(true);
  };

  const addToCart = (product: Product, quantity = 1) => {
    cart.add(product.id, quantity);
    toast.success("Додано в кошик", {
      description: `${product.name} — ${quantity} ${product.unit}`,
      action: { label: "Відкрити кошик", onClick: openCart },
    });
  };

  const browseCatalog = () => {
    setCartOpen(false);
    window.setTimeout(() => scrollToSection("catalog"), 50);
  };

  return (
    <div className="site" id="top">
      <header className="header">
        <div className="container header-inner">
          <Logo />
          <nav className="nav" aria-label="Розділи сайту">
            <a href="#catalog">Каталог</a>
            <a href="#delivery">Доставка й оплата</a>
            <a href="#contacts">Контакти</a>
          </nav>
          <div className="header-actions">
            <a className="header-phone" href={telHref()} aria-label={`Зателефонувати ${SITE.phoneDisplay}`}>
              <Phone size={18} />
              <span>{SITE.phoneDisplay}</span>
            </a>
            <button type="button" className="cart-button" onClick={openCart} aria-label={`Кошик, позицій: ${cart.lines.length}`}>
              <ShoppingCart size={20} />
              <span className="cart-button-label">Кошик</span>
              {cart.lines.length > 0 && <span className="badge">{cart.lines.length}</span>}
            </button>
          </div>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="container hero-grid">
            <div className="hero-text">
              <h1>{keepShortWords(SITE.tagline)}</h1>
              <p className="lead">
                Нові, просочені, з твердих порід і б/в. Продаємо від однієї штуки, доставляємо по всій Україні.
              </p>
              <div className="hero-actions">
                <a className="btn btn-primary btn-lg" href="#catalog">
                  Обрати шпали
                </a>
                <a className="btn btn-lg" href={telHref()}>
                  <Phone size={18} /> Зателефонувати
                </a>
              </div>
              <ul className="facts">
                <li>
                  <Truck size={20} /> Доставка по всій Україні
                </li>
                <li>
                  <Warehouse size={20} /> Відвантаження зі складу щодня
                </li>
                <li>
                  <FileCheck size={20} /> Накладні та документи на партію
                </li>
              </ul>
            </div>
            <figure className="hero-photo">
              <img src={HERO_IMAGE} alt="Пакети дерев’яних шпал на нашому складі" fetchPriority="high" />
              <span className="tag tag-large">
                від {formatPrice(lowestPrice)}
                <small>/шт</small>
              </span>
            </figure>
          </div>
        </section>

        <section className="section" id="catalog" aria-labelledby="catalog-title">
          <div className="container">
            <div className="section-head">
              <h2 id="catalog-title">Каталог</h2>
              <div className="chips" role="group" aria-label="Тип шпал">
                {CATEGORIES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="chip"
                    aria-pressed={category === item.id}
                    onClick={() => setCategory(item.id)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid">
              {visibleProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  inCart={cart.quantityOf(product.id)}
                  onOpen={() => setOpenProduct(product)}
                  onAdd={() => addToCart(product)}
                />
              ))}
              <article className="card-custom">
                <h3>Потрібен інший розмір або великий обсяг?</h3>
                <p>Підберемо шпали під ваш обʼєкт, порахуємо кількість і доставку.</p>
                <button
                  type="button"
                  className="btn"
                  onClick={() => scrollToSection("contacts", "callback-name")}
                >
                  Залишити заявку
                </button>
              </article>
            </div>
          </div>
        </section>

        <section className="section section-grey" id="delivery" aria-labelledby="delivery-title">
          <div className="container">
            <h2 id="delivery-title">Як замовити</h2>
            <ol className="steps">
              <li>
                <span className="step-number">1</span>
                <h3>Оберіть шпали</h3>
                <p>Додайте потрібні позиції в кошик і вкажіть кількість. Або просто зателефонуйте.</p>
              </li>
              <li>
                <span className="step-number">2</span>
                <h3>Залиште контакти</h3>
                <p>Менеджер передзвонить {SITE.callbackPromise}, уточнить обсяг і порахує доставку.</p>
              </li>
              <li>
                <span className="step-number">3</span>
                <h3>Отримайте шпали</h3>
                <p>Заберіть їх зі складу або отримайте доставкою просто на обʼєкт.</p>
              </li>
            </ol>
            <div className="terms">
              <div>
                <h3>Доставка</h3>
                {SITE.delivery.map((text) => (
                  <p key={text}>{text}</p>
                ))}
              </div>
              <div>
                <h3>Оплата</h3>
                {SITE.payment.map((text) => (
                  <p key={text}>{text}</p>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="contacts" aria-labelledby="contacts-title">
          <div className="container contacts-grid">
            <div className="contacts">
              <h2 id="contacts-title">Контакти</h2>
              <a className="contacts-phone" href={telHref()}>
                {SITE.phoneDisplay}
              </a>
              <ul className="contact-list">
                {SITE.viber && (
                  <li>
                    <MessageCircle size={20} />
                    <a href={viberHref()}>Написати у Viber</a>
                  </li>
                )}
                {SITE.telegram && (
                  <li>
                    <Send size={20} />
                    <a href={telegramHref()} target="_blank" rel="noreferrer">
                      Telegram @{SITE.telegram}
                    </a>
                  </li>
                )}
                {SITE.email && (
                  <li>
                    <Mail size={20} />
                    <a href={mailHref()}>{SITE.email}</a>
                  </li>
                )}
                {SITE.address && (
                  <li>
                    <MapPin size={20} />
                    <a href={mapHref()} target="_blank" rel="noreferrer">
                      {SITE.address}
                    </a>
                  </li>
                )}
              </ul>
              <dl className="hours">
                {SITE.hours.map((row) => (
                  <div key={row.days}>
                    <dt>{row.days}</dt>
                    <dd>{row.time}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <CallbackForm />
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <span>
            © {new Date().getFullYear()} {SITE.name}
          </span>
          <a href={telHref()}>{SITE.phoneDisplay}</a>
        </div>
      </footer>

      {openProduct && (
        <ProductModal
          product={openProduct}
          inCart={cart.quantityOf(openProduct.id)}
          onClose={() => setOpenProduct(null)}
          onAdd={(quantity) => {
            addToCart(openProduct, quantity);
            setOpenProduct(null);
          }}
        />
      )}

      {cartOpen && <CartDrawer cart={cart} onClose={() => setCartOpen(false)} onBrowse={browseCatalog} />}
    </div>
  );
}
