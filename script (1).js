// ===== KATEGORIYA RANGLARI =====
const CAT_COLORS = {
  "Oziq-ovqat":   "#1D9E75",
  "Transport":    "#378ADD",
  "Ko'ngilochar": "#D4537E",
  "Sog'liq":      "#E24B4A",
  "Ta'lim":       "#7F77DD",
  "Kommunal":     "#BA7517",
  "Kiyim":        "#D85A30",
  "Boshqa":       "#888780"
};

// ===== MA'LUMOTLARNI YUKLASH =====
let entries = JSON.parse(localStorage.getItem("expense_entries") || "[]");

// ===== SAQLASH =====
function saveToStorage() {
  localStorage.setItem("expense_entries", JSON.stringify(entries));
}

// ===== FORMATLASH =====
function formatMoney(num) {
  return "$" + Math.abs(num).toFixed(2);
}

// ===== YOZUV QO'SHISH =====
function addEntry() {
  const desc     = document.getElementById("desc").value.trim();
  const amount   = parseFloat(document.getElementById("amount").value);
  const category = document.getElementById("category").value;
  const type     = document.getElementById("type").value;

  if (!desc) {
    alert("Iltimos, tavsif kiriting!");
    return;
  }
  if (isNaN(amount) || amount <= 0) {
    alert("Iltimos, to'g'ri summa kiriting!");
    return;
  }

  const newEntry = {
    id:       Date.now(),
    desc:     desc,
    amount:   amount,
    category: category,
    type:     type,
    date:     new Date().toLocaleDateString("uz-UZ")
  };

  entries.unshift(newEntry);
  saveToStorage();

  // Formani tozalash
  document.getElementById("desc").value   = "";
  document.getElementById("amount").value = "";

  render();
}

// ===== YOZUV O'CHIRISH =====
function deleteEntry(id) {
  entries = entries.filter(function(e) { return e.id !== id; });
  saveToStorage();
  render();
}

// ===== STATISTIKANI YANGILASH =====
function updateStats() {
  const totalIncome  = entries
    .filter(function(e) { return e.type === "income"; })
    .reduce(function(sum, e) { return sum + e.amount; }, 0);

  const totalExpense = entries
    .filter(function(e) { return e.type === "expense"; })
    .reduce(function(sum, e) { return sum + e.amount; }, 0);

  const balance = totalIncome - totalExpense;

  document.getElementById("total-income").textContent  = formatMoney(totalIncome);
  document.getElementById("total-expense").textContent = formatMoney(totalExpense);

  const balEl = document.getElementById("balance");
  balEl.textContent = (balance >= 0 ? "+" : "-") + formatMoney(balance);
  balEl.style.color = balance >= 0 ? "var(--green)" : "var(--red)";
}

// ===== FILTR KATEGORIYALARINI YANGILASH =====
function updateCategoryFilter() {
  const cats = [...new Set(entries.map(function(e) { return e.category; }))];
  const sel  = document.getElementById("filter-cat");
  const curr = sel.value;

  sel.innerHTML = '<option value="all">Barcha kategoriya</option>';
  cats.forEach(function(cat) {
    const opt = document.createElement("option");
    opt.value = cat;
    opt.textContent = cat;
    if (cat === curr) opt.selected = true;
    sel.appendChild(opt);
  });
}

// ===== RO'YXATNI RENDER QILISH =====
function renderList() {
  const filterType = document.getElementById("filter-type").value;
  const filterCat  = document.getElementById("filter-cat").value;

  const filtered = entries.filter(function(e) {
    if (filterType !== "all" && e.type !== filterType) return false;
    if (filterCat  !== "all" && e.category !== filterCat)  return false;
    return true;
  });

  const listEl = document.getElementById("list");

  if (filtered.length === 0) {
    listEl.innerHTML =
      '<div class="empty">' +
        '<span class="empty-icon">💸</span>' +
        "Hech qanday yozuv topilmadi" +
      "</div>";
    return;
  }

  listEl.innerHTML = filtered.map(function(e) {
    const color  = CAT_COLORS[e.category] || "#888";
    const sign   = e.type === "income" ? "+" : "-";
    const cls    = e.type === "income" ? " income" : "";
    return (
      '<div class="expense-item">' +
        '<div class="exp-left">' +
          '<div class="cat-dot" style="background:' + color + '"></div>' +
          '<div>' +
            '<div class="exp-name">' + e.desc + "</div>" +
            '<div class="exp-meta">' + e.category + " · " + e.date + "</div>" +
          "</div>" +
        "</div>" +
        '<div class="exp-right">' +
          '<div class="exp-amount' + cls + '">' + sign + formatMoney(e.amount) + "</div>" +
          '<button class="del-btn" onclick="deleteEntry(' + e.id + ')" title="O\'chirish">✕</button>' +
        "</div>" +
      "</div>"
    );
  }).join("");
}

// ===== GRAFIKNI RENDER QILISH =====
function renderChart() {
  const catMap = {};
  entries
    .filter(function(e) { return e.type === "expense"; })
    .forEach(function(e) {
      catMap[e.category] = (catMap[e.category] || 0) + e.amount;
    });

  const chartEl = document.getElementById("chart");

  if (Object.keys(catMap).length === 0) {
    chartEl.innerHTML =
      '<div class="empty">' +
        '<span class="empty-icon">📊</span>' +
        "Chiqim yozuvlari yo'q" +
      "</div>";
    return;
  }

  const sorted = Object.entries(catMap).sort(function(a, b) { return b[1] - a[1]; });
  const maxVal = sorted[0][1];

  chartEl.innerHTML = sorted.map(function(item) {
    const cat   = item[0];
    const val   = item[1];
    const width = ((val / maxVal) * 100).toFixed(1);
    const color = CAT_COLORS[cat] || "#888";
    return (
      '<div class="bar-row">' +
        '<div class="bar-label">' + cat + "</div>" +
        '<div class="bar-track">' +
          '<div class="bar-fill" style="width:' + width + '%;background:' + color + '"></div>' +
        "</div>" +
        '<div class="bar-val">' + formatMoney(val) + "</div>" +
      "</div>"
    );
  }).join("");
}

// ===== ASOSIY RENDER FUNKSIYASI =====
function render() {
  updateStats();
  updateCategoryFilter();
  renderList();
  renderChart();
}

// ===== EVENT LISTENERS =====
document.getElementById("add-btn").addEventListener("click", addEntry);

document.getElementById("filter-type").addEventListener("change", render);
document.getElementById("filter-cat").addEventListener("change",  render);

// Enter tugmasi bilan ham qo'shish
document.getElementById("amount").addEventListener("keydown", function(e) {
  if (e.key === "Enter") addEntry();
});
document.getElementById("desc").addEventListener("keydown", function(e) {
  if (e.key === "Enter") addEntry();
});

// ===== ILOVANI ISHGA TUSHIRISH =====
render();
