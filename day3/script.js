const catalog = [
  { id: 1, name: "Квартира 1-комн. 38 м²", category: "Квартиры", price: 5400000, rating: 4, inStock: true },
  { id: 2, name: "Квартира 2-комн. 54 м²", category: "Квартиры", price: 7200000, rating: 5, inStock: true },
  { id: 3, name: "Квартира 3-комн. 78 м²", category: "Квартиры", price: 9800000, rating: 5, inStock: false },
  { id: 4, name: "Квартира студия 26 м²", category: "Квартиры", price: 3900000, rating: 3, inStock: true },
  { id: 5, name: "Апартаменты 45 м²", category: "Апартаменты", price: 6100000, rating: 4, inStock: true },
  { id: 6, name: "Апартаменты 62 м²", category: "Апартаменты", price: 8400000, rating: 4, inStock: false },
  { id: 7, name: "Апартаменты 90 м² с террасой", category: "Апартаменты", price: 12500000, rating: 5, inStock: true },
  { id: 8, name: "Пентхаус 120 м²", category: "Апартаменты", price: 21000000, rating: 5, inStock: false },
  { id: 9, name: "Кладовка 4 м²", category: "Помещения", price: 280000, rating: 3, inStock: true },
  { id: 10, name: "Кладовка 6 м²", category: "Помещения", price: 350000, rating: 3, inStock: true },
  { id: 11, name: "Машиноместо подземное", category: "Машиноместа", price: 1250000, rating: 4, inStock: true },
  { id: 12, name: "Машиноместо на улице", category: "Машиноместа", price: 700000, rating: 2, inStock: true },
  { id: 13, name: "Машиноместо двойное", category: "Машиноместа", price: 1900000, rating: 5, inStock: false },
  { id: 14, name: "Квартира 2-комн. 60 м²", category: "Квартиры", price: 7900000, rating: 4, inStock: true },
  { id: 15, name: "Кладовка 3 м²", category: "Помещения", price: 210000, rating: 2, inStock: false },
  { id: 16, name: "Апартаменты 38 м²", category: "Апартаменты", price: 5100000, rating: 3, inStock: true },
  { id: 17, name: "Квартира 4-комн. 95 м²", category: "Квартиры", price: 11800000, rating: 4, inStock: false }
];

function printAll() {
  for (const item of catalog) {
    console.log(item.name + " — " + item.price + " руб. — " + item.category);
  }
}

function countProducts() {
  let total = 0;
  let inStock = 0;
  for (const item of catalog) {
    total++;
    if (item.inStock) {
      inStock++;
    }
  }
  return { total, inStock };
}

function findById(id) {
  for (const item of catalog) {
    if (item.id === id) {
      return item;
    }
  }
  return null;
}

function priceLimits() {
  let min = catalog[0];
  let max = catalog[0];
  for (const item of catalog) {
    if (item.price < min.price) min = item;
    if (item.price > max.price) max = item;
  }
  return { min, max };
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

function filterByCategory(category) {
  return catalog.filter((item) => item.category === category);
}

function filterByPrice(min, max) {
  return catalog.filter((item) => item.price >= min && item.price <= max);
}

function onlyInStock() {
  return catalog.filter((item) => item.inStock);
}

function searchByName(text) {
  const query = text.toLowerCase();
  return catalog.filter((item) => item.name.toLowerCase().includes(query));
}

function firstWithRatingAbove(value) {
  return catalog.find((item) => item.rating > value);
}

function sortByPrice(direction) {
  const copy = [...catalog];
  copy.sort((a, b) => (direction === "down" ? b.price - a.price : a.price - b.price));
  return copy;
}

function sortByRating() {
  const copy = [...catalog];
  copy.sort((a, b) => b.rating - a.rating);
  return copy;
}

function sortByName() {
  const copy = [...catalog];
  copy.sort((a, b) => a.name.localeCompare(b.name));
  return copy;
}

function namesWithPrice(items) {
  return items.map((item) => item.name + " — " + item.price + " руб.");
}

function applyDiscount(percent) {
  return catalog.map((item) => {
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
  return catalog
    .filter((item) => item.category === category)
    .filter((item) => item.inStock)
    .sort((a, b) => a.price - b.price);
}

function showcase(category, count) {
  return catalog
    .filter((item) => item.category === category)
    .sort((a, b) => b.rating - a.rating)
    .slice(0, count)
    .map((item) => item.name + " — " + item.price + " руб. — ★" + item.rating);
}

function stats(items) {
  const limits = priceLimits();
  const categories = new Set(items.map((item) => item.category));
  return {
    total: items.length,
    inStock: items.filter((item) => item.inStock).length,
    sum: totalPrice(items),
    average: averagePrice(items),
    max: limits.max.name,
    min: limits.min.name,
    categories: categories.size
  };
}

const grid = document.querySelector("#grid");
const statBox = document.querySelector("#stats");
const searchInput = document.querySelector("#search");
const categorySelect = document.querySelector("#category");
const priceFrom = document.querySelector("#from");
const priceTo = document.querySelector("#to");
const discountInput = document.querySelector("#discount");

let current = [...catalog];

function render(items) {
  grid.innerHTML = "";
  if (items.length === 0) {
    grid.innerHTML = "<p class='empty'>Ничего не найдено</p>";
    return;
  }
  for (const item of items) {
    const card = document.createElement("article");
    card.className = "card" + (item.inStock ? "" : " out");
    card.innerHTML =
      "<h3>" + item.name + "</h3>" +
      "<p class='cat'>" + item.category + "</p>" +
      "<p class='price'>" + item.price.toLocaleString("ru-RU") + " ₽</p>" +
      "<p class='stars'>" + "★".repeat(item.rating) + "☆".repeat(5 - item.rating) + " · " + ratingText(item.rating) + "</p>" +
      "<p class='stock'>" + (item.inStock ? "В наличии" : "Продано") + "</p>";
    grid.append(card);
  }
}

function renderStats() {
  const s = stats(current);
  statBox.innerHTML =
    "<div><span>Позиций</span><b>" + s.total + "</b></div>" +
    "<div><span>В наличии</span><b>" + s.inStock + "</b></div>" +
    "<div><span>Общая стоимость</span><b>" + s.sum.toLocaleString("ru-RU") + " ₽</b></div>" +
    "<div><span>Средняя цена</span><b>" + s.average.toLocaleString("ru-RU") + " ₽</b></div>" +
    "<div><span>Категорий</span><b>" + s.categories + "</b></div>";
}

function refresh() {
  let items = [...current];

  const query = searchInput.value.trim();
  if (query !== "") {
    items = items.filter((item) => item.name.toLowerCase().includes(query.toLowerCase()));
  }

  const category = categorySelect.value;
  if (category !== "all") {
    items = items.filter((item) => item.category === category);
  }

  const from = Number(priceFrom.value) || 0;
  const to = Number(priceTo.value) || Infinity;
  items = items.filter((item) => item.price >= from && item.price <= to);

  render(items);
  renderStats();
}

searchInput.addEventListener("input", refresh);
categorySelect.addEventListener("change", refresh);
priceFrom.addEventListener("input", refresh);
priceTo.addEventListener("input", refresh);

document.querySelector("#sortPrice").addEventListener("click", () => {
  current = sortByPrice("up");
  refresh();
});

document.querySelector("#sortPriceDown").addEventListener("click", () => {
  current = sortByPrice("down");
  refresh();
});

document.querySelector("#sortRating").addEventListener("click", () => {
  current = sortByRating();
  refresh();
});

document.querySelector("#sortName").addEventListener("click", () => {
  current = sortByName();
  refresh();
});

document.querySelector("#onlyStock").addEventListener("click", (event) => {
  const active = event.target.classList.toggle("active");
  current = active ? onlyInStock() : [...catalog];
  refresh();
});

document.querySelector("#applyDiscount").addEventListener("click", () => {
  const percent = Number(discountInput.value);
  if (percent > 0 && percent < 100) {
    current = applyDiscount(percent);
    refresh();
  }
});

document.querySelector("#reset").addEventListener("click", () => {
  current = [...catalog];
  searchInput.value = "";
  categorySelect.value = "all";
  priceFrom.value = "";
  priceTo.value = "";
  discountInput.value = "";
  document.querySelector("#onlyStock").classList.remove("active");
  refresh();
});

render(current);
renderStats();
console.log(countProducts(), priceLimits(), groupByCategory(catalog), showcase("Квартиры", 3));
