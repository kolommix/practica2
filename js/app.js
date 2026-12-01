document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initAccordion();
  initTabs();
  initModal();
  initForm();
  initNavHighlight();

  showSkeleton();

  const search = document.getElementById("search");
  const category = document.getElementById("category");
  const from = document.getElementById("from");
  const to = document.getElementById("to");
  const stock = document.getElementById("onlyStock");
  const discount = document.getElementById("discount");

  function bindSort(id, value) {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.addEventListener("click", () => {
      catalogState.sort = catalogState.sort === value ? "default" : value;
      updateCatalog();
    });
  }

  bindSort("sortPrice", "priceUp");
  bindSort("sortPriceDown", "priceDown");
  bindSort("sortRating", "rating");
  bindSort("sortName", "name");

  if (search) {
    search.addEventListener("input", () => {
      catalogState.search = search.value.trim();
      updateCatalog();
    });
  }

  if (category) {
    category.addEventListener("change", () => {
      catalogState.category = category.value;
      updateCatalog();
    });
  }

  if (from) {
    from.addEventListener("input", () => {
      catalogState.from = Number(from.value) || 0;
      updateCatalog();
    });
  }

  if (to) {
    to.addEventListener("input", () => {
      catalogState.to = Number(to.value) || Infinity;
      updateCatalog();
    });
  }

  if (stock) {
    stock.addEventListener("click", () => {
      catalogState.stock = !catalogState.stock;
      stock.setAttribute("aria-pressed", String(catalogState.stock));
      updateCatalog();
    });
  }

  document.getElementById("applyDiscount").addEventListener("click", () => {
    const percent = Number(discount.value);
    if (percent > 0 && percent < 100) {
      catalogState.discount = percent;
      updateCatalog();
      showToast("Скидка " + percent + "% применена");
    } else {
      showToast("Введите процент от 1 до 99", "error");
    }
  });

  document.getElementById("reset").addEventListener("click", () => {
    catalogState.search = "";
    catalogState.category = "all";
    catalogState.from = 0;
    catalogState.to = Infinity;
    catalogState.stock = false;
    catalogState.sort = "default";
    catalogState.discount = 0;

    search.value = "";
    category.value = "all";
    from.value = "";
    to.value = "";
    discount.value = "";
    stock.setAttribute("aria-pressed", "false");

    updateCatalog();
  });

  document.getElementById("grid").addEventListener("click", (event) => {
    const btn = event.target.closest("[data-book]");
    if (!btn) return;
    const item = findById(Number(btn.dataset.book));
    if (item) openModal();
  });

  setTimeout(() => {
    document.getElementById("grid").setAttribute("aria-busy", "false");
    updateCatalog();
  }, 700);
});
