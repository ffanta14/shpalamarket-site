/**
 * Каталог товарів. Щоб змінити ціну, назву, фото чи наявність — редагуйте цей файл.
 * Фото лежать у client/public/images/.
 * Ціни тут же використовує сервер, коли рахує суму замовлення.
 */

export type CategoryId = "new" | "hardwood" | "used";

export type Product = {
  id: string;
  name: string;
  category: CategoryId;
  image: string;
  /** Яку частину фото показувати в картці (CSS object-position) */
  imagePosition?: string;
  /** Розміри, як їх показати в картці */
  size: string;
  description: string;
  specs: { label: string; value: string }[];
  /** Ціна за одиницю, грн */
  price: number;
  unit: string;
  inStock: boolean;
  /** Текст про наявність: "У наявності", "Під замовлення, 5–7 днів" */
  stockNote: string;
};

export const CATEGORIES: { id: "all" | CategoryId; label: string }[] = [
  { id: "all", label: "Усі" },
  { id: "new", label: "Нові" },
  { id: "hardwood", label: "Тверді породи" },
  { id: "used", label: "Б/в" },
];

export const PRODUCTS: Product[] = [
  {
    id: "sosna-nova",
    name: "Шпала соснова нова",
    category: "new",
    image: "/images/shpala-sosna-nova.jpg",
    imagePosition: "center 70%",
    size: "2750 × 250 × 150 мм",
    description:
      "Свіжопиляна соснова шпала без просочення. Для огорож, підпірних стінок, грядок, настилів і тимчасових конструкцій на будмайданчику.",
    specs: [
      { label: "Деревина", value: "Сосна" },
      { label: "Розмір", value: "2750 × 250 × 150 мм" },
      { label: "Обробка", value: "Без просочення" },
    ],
    price: 520,
    unit: "шт",
    inStock: true,
    stockNote: "У наявності",
  },
  {
    id: "prosochena",
    name: "Шпала дерев’яна просочена",
    category: "new",
    image: "/images/shpala-prosochena.jpg",
    imagePosition: "center 60%",
    size: "2750 × 250 × 160 мм",
    description:
      "Нова шпала із захисним просоченням від гниття та шкідників. Для колій, основ легких споруд, підпірних стінок і благоустрою.",
    specs: [
      { label: "Деревина", value: "Хвойні породи" },
      { label: "Розмір", value: "2750 × 250 × 160 мм" },
      { label: "Обробка", value: "Захисне просочення" },
    ],
    price: 740,
    unit: "шт",
    inStock: true,
    stockNote: "У наявності",
  },
  {
    id: "tverdi-porody",
    name: "Шпала з твердих порід",
    category: "hardwood",
    image: "/images/shpala-tverdi-porody.jpg",
    imagePosition: "center 45%",
    size: "від 2600 мм, переріз від 200 × 150 мм",
    description:
      "Щільна важка деревина червонуватого відтінку. Кожна шпала має номер, тож під ваш проєкт можна відібрати конкретні екземпляри.",
    specs: [
      { label: "Деревина", value: "Тверді породи" },
      { label: "Довжина", value: "від 2600 мм" },
      { label: "Переріз", value: "від 200 × 150 мм" },
      { label: "Відбір", value: "Поштучно, за номером" },
    ],
    price: 1140,
    unit: "шт",
    inStock: true,
    stockNote: "У наявності",
  },
  {
    id: "dekoratyvna",
    name: "Шпала декоративна, темна деревина",
    category: "hardwood",
    image: "/images/shpala-dekoratyvna.jpg",
    imagePosition: "center 55%",
    size: "1000–2500 мм, переріз ≈ 150 × 150 мм",
    description:
      "Брус із виразною смугастою текстурою. Для ландшафтного дизайну, сходів у саду, лавок і меблів.",
    specs: [
      { label: "Деревина", value: "Тверді породи, темна" },
      { label: "Довжина", value: "1000–2500 мм" },
      { label: "Переріз", value: "≈ 150 × 150 мм" },
    ],
    price: 1500,
    unit: "шт",
    inStock: false,
    stockNote: "Під замовлення, 5–7 днів",
  },
  {
    id: "zaliznychna-bv",
    name: "Шпала залізнична б/в",
    category: "used",
    image: "/images/shpala-zaliznychna-bv.jpg",
    imagePosition: "center 40%",
    size: "2700 × 250 × 160 мм",
    description:
      "Демонтована залізнична шпала, просочена, з металевими пластинами на торцях, що не дають їй розколюватися. Найдешевший варіант для огорож, підпірних стінок і господарських споруд.",
    specs: [
      { label: "Стан", value: "Б/в, відсортована" },
      { label: "Розмір", value: "2700 × 250 × 160 мм" },
      { label: "Обробка", value: "Просочена" },
    ],
    price: 360,
    unit: "шт",
    inStock: true,
    stockNote: "У наявності",
  },
];

export const findProduct = (id: string) => PRODUCTS.find((product) => product.id === id);

export const formatPrice = (value: number) => `${value.toLocaleString("uk-UA")} грн`;

/* ---------- Замовлення: спільне для сайту й сервера ---------- */

export type OrderKind = "order" | "callback";
export type DeliveryMethod = "pickup" | "delivery";

export type OrderInput = {
  kind: OrderKind;
  name: string;
  phone: string;
  delivery?: DeliveryMethod;
  address?: string;
  comment?: string;
  items: { id: string; quantity: number }[];
  /** Приховане поле-пастка для ботів, людина його не бачить */
  website?: string;
};

export type OrderLine = { id: string; name: string; unit: string; price: number; quantity: number; sum: number };

export function priceOrder(items: OrderInput["items"]) {
  const lines: OrderLine[] = [];
  for (const item of items) {
    const product = findProduct(item.id);
    if (!product || item.quantity < 1) continue;
    lines.push({
      id: product.id,
      name: product.name,
      unit: product.unit,
      price: product.price,
      quantity: item.quantity,
      sum: product.price * item.quantity,
    });
  }
  const total = lines.reduce((sum, line) => sum + line.sum, 0);
  return { lines, total };
}

/** Цифри номера телефону: від 10 до 15 */
export const phoneDigits = (phone: string) => phone.replace(/\D/g, "");
export const isValidPhone = (phone: string) => {
  const digits = phoneDigits(phone);
  return digits.length >= 10 && digits.length <= 15;
};

/** Текст замовлення — однаковий у Telegram, у сповіщенні та в месенджері */
export function orderText(input: OrderInput, code?: string) {
  const { lines, total } = priceOrder(input.items);
  const title =
    input.kind === "callback"
      ? `Запит на дзвінок${code ? ` № ${code}` : ""}`
      : `Замовлення${code ? ` № ${code}` : ""}`;

  const rows = [title, "", `Імʼя: ${input.name.trim()}`, `Телефон: ${input.phone.trim()}`];

  if (lines.length > 0) {
    rows.push("", "Товари:");
    for (const line of lines) {
      rows.push(`• ${line.name} — ${line.quantity} ${line.unit} × ${formatPrice(line.price)} = ${formatPrice(line.sum)}`);
    }
    rows.push(`Разом: ${formatPrice(total)} (без доставки)`);
  }

  if (input.delivery) {
    rows.push("", `Отримання: ${input.delivery === "delivery" ? "доставка" : "самовивіз"}`);
    if (input.delivery === "delivery" && input.address?.trim()) rows.push(`Адреса: ${input.address.trim()}`);
  }
  if (input.comment?.trim()) rows.push("", `Коментар: ${input.comment.trim()}`);

  return rows.join("\n");
}
