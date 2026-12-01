function formatPrice(value) {
  return value.toLocaleString("ru-RU") + " ₽";
}

function ratingText(rating) {
  switch (rating) {
    case 1:
      return "Очень плохой";
    case 2:
      return "Плохой";
    case 3:
      return "Средний";
    case 4:
      return "Хороший";
    case 5:
      return "Отличный";
    default:
      return "Нет оценки";
  }
}

function countProducts(items) {
  let total = 0;
  let inStock = 0;
  for (const item of items) {
    total++;
    if (item.inStock) {
      inStock++;
    }
  }
  return { total, inStock };
}

function priceLimits(items) {
  let min = items[0];
  let max = items[0];
  for (const item of items) {
    if (item.price < min.price) min = item;
    if (item.price > max.price) max = item;
  }
  return { min, max };
}

function findById(id) {
  for (const item of CATALOG) {
    if (item.id === id) return item;
  }
  return null;
}

function filterByCategory(items, category) {
  return items.filter((item) => item.category === category);
}

function onlyInStock(items) {
  return items.filter((item) => item.inStock);
}

function searchByName(items, text) {
  const query = text.toLowerCase();
  return items.filter((item) => item.name.toLowerCase().includes(query));
}

function firstWithRatingAbove(value) {
  return CATALOG.find((item) => item.rating > value);
}

function sortByPrice(items, direction) {
  const copy = [...items];
  copy.sort((a, b) => (direction === "down" ? b.price - a.price : a.price - b.price));
  return copy;
}

function sortByRating(items) {
  const copy = [...items];
  copy.sort((a, b) => b.rating - a.rating);
  return copy;
}

function sortByName(items) {
  const copy = [...items];
  copy.sort((a, b) => a.name.localeCompare(b.name));
  return copy;
}

function namesWithPrice(items) {
  return items.map((item) => item.name + " — " + item.price + " руб.");
}

function applyDiscount(items, percent) {
  return items.map((item) => {
    const price = Math.round(item.price * (1 - percent / 100));
    return { ...item, price };
  });
}

function totalPrice(items) {
  return items.reduce((sum, item) => sum + item.price, 0);
}

function averagePrice(items) {
  if (items.length === 0) return 0;
  return Math.round(totalPrice(items) / items.length);
}

function averageRating(items) {
  if (items.length === 0) return 0;
  const sum = items.reduce((acc, item) => acc + item.rating, 0);
  return (sum / items.length).toFixed(1);
}

function groupByCategory(items) {
  return items.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = [];
    }
    acc[item.category].push(item);
    return acc;
  }, {});
}

function categoryInStockSorted(category) {
  return CATALOG
    .filter((item) => item.category === category)
    .filter((item) => item.inStock)
    .sort((a, b) => a.price - b.price);
}

function showcase(category, count) {
  return CATALOG
    .filter((item) => item.category === category)
    .sort((a, b) => b.rating - a.rating)
    .slice(0, count)
    .map((item) => item.name + " — " + item.price + " руб. — ★" + item.rating);
}

function catalogStats(items) {
  const limits = priceLimits(items);
  const categories = new Set(items.map((item) => item.category));
  const counts = countProducts(items);
  return {
    total: counts.total,
    inStock: counts.inStock,
    sum: totalPrice(items),
    average: averagePrice(items),
    max: limits.max.name,
    min: limits.min.name,
    categories: categories.size
  };
}

const catalogState = {
  search: "",
  category: "all",
  from: 0,
  to: Infinity,
  stock: false,
  sort: "default",
  discount: 0
};

function visibleItems() {
  let items = [...CATALOG];

  if (catalogState.search) {
    items = searchByName(items, catalogState.search);
  }
  if (catalogState.category !== "all") {
    items = filterByCategory(items, catalogState.category);
  }
  if (catalogState.stock) {
    items = onlyInStock(items);
  }

  items = items.filter((item) => item.price >= catalogState.from && item.price <= catalogState.to);

  if (catalogState.discount > 0) {
    items = applyDiscount(items, catalogState.discount);
  }

  if (catalogState.sort === "priceUp") items = sortByPrice(items, "up");
  if (catalogState.sort === "priceDown") items = sortByPrice(items, "down");
  if (catalogState.sort === "rating") items = sortByRating(items);
  if (catalogState.sort === "name") items = sortByName(items);

  return items;
}

function cardTemplate(item) {
  const stars = "★".repeat(item.rating) + "☆".repeat(5 - item.rating);
  return (
    "<article class='card" + (item.inStock ? "" : " out") + "'>" +
    "<h3>" + item.name + "</h3>" +
    "<p class='cat'>" + item.category + "</p>" +
    "<p class='price'>" + formatPrice(item.price) + "</p>" +
    "<p class='stars' aria-label='Рейтинг " + item.rating + " из 5'>" + stars + " · " + ratingText(item.rating) + "</p>" +
    "<p class='stock'>" + (item.inStock ? "В наличии" : "Продано") + "</p>" +
    "<div class='card-actions'><button class='btn ghost' type='button' data-book='" + item.id + "'" +
    (item.inStock ? "" : " disabled") + ">Забронировать</button></div>" +
    "</article>"
  );
}

function renderCatalog(items) {
  const grid = document.getElementById("grid");
  if (!grid) return;

  if (items.length === 0) {
    grid.innerHTML = "<div class='empty'><p>Ничего не нашлось</p><p>Попробуйте изменить фильтры или сбросить их.</p></div>";
    return;
  }

  grid.innerHTML = items.map(cardTemplate).join("");
}

function renderStats(items) {
  const box = document.getElementById("stats");
  if (!box) return;
  const s = catalogStats(items);
  box.innerHTML =
    "<div><span>Позиций</span><b>" + s.total + "</b></div>" +
    "<div><span>В наличии</span><b>" + s.inStock + "</b></div>" +
    "<div><span>Общая стоимость</span><b>" + formatPrice(s.sum) + "</b></div>" +
    "<div><span>Средняя цена</span><b>" + formatPrice(s.average) + "</b></div>" +
    "<div><span>Категорий</span><b>" + s.categories + "</b></div>";
}

function updateCatalog() {
  const items = visibleItems();
  renderCatalog(items);
  renderStats(items);
}

function showSkeleton() {
  const grid = document.getElementById("grid");
  if (!grid) return;
  grid.setAttribute("aria-busy", "true");
  grid.innerHTML = Array.from({ length: 8 }, () => "<div class='skeleton'></div>").join("");
}
