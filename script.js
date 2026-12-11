const STORAGE_KEY = "moneyMateTransactions";

const form = document.querySelector("#transactionForm");
const descriptionInput = document.querySelector("#description");
const amountInput = document.querySelector("#amount");
const typeInput = document.querySelector("#type");
const categoryInput = document.querySelector("#category");
const dateInput = document.querySelector("#date");
const transactionList = document.querySelector("#transactionList");
const searchInput = document.querySelector("#searchInput");
const filterType = document.querySelector("#filterType");

let transactions = loadTransactions();
let editingId = null;

function loadTransactions() {
  try {
    const savedData = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(savedData) ? savedData : [];
  } catch (error) {
    console.error("Could not read saved transactions:", error);
    return [];
  }
}

function saveTransactions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(amount);
}

function createId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function updateSummary() {
  const totalIncome = transactions
    .filter(item => item.type === "income")
    .reduce((total, item) => total + item.amount, 0);

  const totalExpenses = transactions
    .filter(item => item.type === "expense")
    .reduce((total, item) => total + item.amount, 0);

  document.querySelector("#incomeValue").textContent = formatCurrency(totalIncome);
  document.querySelector("#expenseValue").textContent = formatCurrency(totalExpenses);
  document.querySelector("#balanceValue").textContent = formatCurrency(totalIncome - totalExpenses);
}

function renderTransactions() {
  const searchTerm = searchInput.value.trim().toLowerCase();
  const selectedType = filterType.value;

  const visibleTransactions = transactions
    .filter(item => selectedType === "all" || item.type === selectedType)
    .filter(item => item.description.toLowerCase().includes(searchTerm)
      || item.category.toLowerCase().includes(searchTerm))
    .sort((a, b) => b.date.localeCompare(a.date));

  document.querySelector("#transactionCount").textContent =
    `${transactions.length} ${transactions.length === 1 ? "entry" : "entries"}`;

  if (visibleTransactions.length === 0) {
    const isFiltered = transactions.length > 0;
    transactionList.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon" aria-hidden="true">▤</span>
        <h3>${isFiltered ? "No matching transactions" : "No transactions yet"}</h3>
        <p>${isFiltered ? "Try another search or filter." : "Add your first income or expense to see it here."}</p>
      </div>`;
    return;
  }

  transactionList.innerHTML = visibleTransactions.map(item => `
    <article class="transaction-item">
      <span class="transaction-icon ${item.type}" aria-hidden="true">${item.type === "income" ? "↗" : "↘"}</span>
      <div class="transaction-info">
        <strong>${escapeHTML(item.description)}</strong>
        <p class="transaction-meta">${escapeHTML(item.category)} · ${formatDate(item.date)}</p>
      </div>
      <div class="transaction-right">
        <div class="transaction-amount ${item.type}">${item.type === "income" ? "+" : "−"} ${formatCurrency(item.amount)}</div>
        <div class="item-actions">
          <button class="small-action" type="button" data-action="edit" data-id="${item.id}" aria-label="Edit ${escapeHTML(item.description)}">Edit</button>
          <button class="small-action delete" type="button" data-action="delete" data-id="${item.id}" aria-label="Delete ${escapeHTML(item.description)}">Delete</button>
        </div>
      </div>
    </article>
  `).join("");
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function formatDate(dateString) {
  return new Date(`${dateString}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric", month: "short", year: "numeric"
  });
}

function renderCategorySummary() {
  const expenses = transactions.filter(item => item.type === "expense");
  const totals = expenses.reduce((result, item) => {
    result[item.category] = (result[item.category] || 0) + item.amount;
    return result;
  }, {});
  const entries = Object.entries(totals).sort((a, b) => b[1] - a[1]);
  const container = document.querySelector("#categorySummary");

  if (entries.length === 0) {
    container.innerHTML = '<p class="muted">Your expense categories will appear here after you add transactions.</p>';
    return;
  }

  const highest = entries[0][1];
  container.innerHTML = entries.map(([category, amount]) => `
    <div class="category-row">
      <div class="category-topline"><strong>${escapeHTML(category)}</strong><span>${formatCurrency(amount)}</span></div>
      <div class="progress-track" role="progressbar" aria-label="${escapeHTML(category)} expenses"
        aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(amount / highest * 100)}">
        <div class="progress-fill" style="width: ${amount / highest * 100}%"></div>
      </div>
    </div>
  `).join("");
}

function renderApp() {
  updateSummary();
  renderTransactions();
  renderCategorySummary();
}

function clearErrors() {
  document.querySelectorAll(".error").forEach(error => error.textContent = "");
  document.querySelector("#formMessage").textContent = "";
}

function validateForm() {
  clearErrors();
  let isValid = true;
  const description = descriptionInput.value.trim();
  const amount = Number(amountInput.value);
  const date = dateInput.value;

  if (!description) {
    document.querySelector("#descriptionError").textContent = "Please enter a description.";
    isValid = false;
  }
  if (!amountInput.value || !Number.isFinite(amount) || amount <= 0) {
    document.querySelector("#amountError").textContent = "Amount must be a number greater than 0.";
    isValid = false;
  }
  if (!date) {
    document.querySelector("#dateError").textContent = "Please select a date.";
    isValid = false;
  } else if (date > new Date().toISOString().slice(0, 10)) {
    document.querySelector("#dateError").textContent = "Date cannot be in the future.";
    isValid = false;
  }
  return isValid;
}

function resetForm() {
  form.reset();
  dateInput.value = new Date().toISOString().slice(0, 10);
  typeInput.value = "expense";
  editingId = null;
  document.querySelector("#formTitle").textContent = "Add transaction";
  document.querySelector("#submitButton").textContent = "Add transaction";
  document.querySelector("#cancelEdit").classList.add("hidden");
  clearErrors();
}

form.addEventListener("submit", event => {
  event.preventDefault();
  if (!validateForm()) return;

  const transaction = {
    id: editingId || createId(),
    description: descriptionInput.value.trim(),
    amount: Number(amountInput.value),
    type: typeInput.value,
    category: categoryInput.value,
    date: dateInput.value
  };

  if (editingId) {
    transactions = transactions.map(item => item.id === editingId ? transaction : item);
  } else {
    transactions.push(transaction);
  }

  saveTransactions();
  renderApp();
  resetForm();
  document.querySelector("#formMessage").textContent = "Transaction saved successfully.";
});

transactionList.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const { action, id } = button.dataset;
  const selected = transactions.find(item => item.id === id);
  if (!selected) return;

  if (action === "delete") {
    if (!window.confirm(`Delete "${selected.description}"?`)) return;
    transactions = transactions.filter(item => item.id !== id);
    if (editingId === id) resetForm();
    saveTransactions();
    renderApp();
  }

  if (action === "edit") {
    editingId = id;
    descriptionInput.value = selected.description;
    amountInput.value = selected.amount;
    typeInput.value = selected.type;
    categoryInput.value = selected.category;
    dateInput.value = selected.date;
    document.querySelector("#formTitle").textContent = "Edit transaction";
    document.querySelector("#submitButton").textContent = "Save changes";
    document.querySelector("#cancelEdit").classList.remove("hidden");
    document.querySelector("#formSection").scrollIntoView({ behavior: "smooth" });
    descriptionInput.focus();
  }
});

document.querySelector("#cancelEdit").addEventListener("click", resetForm);
searchInput.addEventListener("input", renderTransactions);
filterType.addEventListener("change", renderTransactions);

document.querySelector("#jumpToForm").addEventListener("click", () => {
  document.querySelector("#formSection").scrollIntoView({ behavior: "smooth" });
  descriptionInput.focus();
});

document.querySelector("#exportButton").addEventListener("click", () => {
  if (transactions.length === 0) {
    alert("There are no transactions to export yet.");
    return;
  }
  const headings = ["Description", "Amount", "Type", "Category", "Date"];
  const rows = transactions.map(item => [
    item.description, item.amount, item.type, item.category, item.date
  ]);
  const csv = [headings, ...rows]
    .map(row => row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(","))
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "money-mate-transactions.csv";
  link.click();
  URL.revokeObjectURL(url);
});

document.querySelector("#clearButton").addEventListener("click", () => {
  if (transactions.length === 0) return;
  if (!window.confirm("Are you sure you want to delete all transactions? This cannot be undone.")) return;
  transactions = [];
  saveTransactions();
  resetForm();
  renderApp();
});

document.querySelector("#themeToggle").addEventListener("click", () => {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  localStorage.setItem("moneyMateTheme", isDark ? "dark" : "light");
  document.querySelector("#themeToggle").textContent = isDark ? "☀" : "☾";
  document.querySelector("#themeToggle").setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
});

function applySavedTheme() {
  const savedTheme = localStorage.getItem("moneyMateTheme");
  if (savedTheme === "dark") {
    document.body.classList.add("dark");
    document.querySelector("#themeToggle").textContent = "☀";
    document.querySelector("#themeToggle").setAttribute("aria-label", "Switch to light theme");
  }
}

document.querySelector("#todayLabel").textContent = new Date().toLocaleDateString("en-IN", {
  weekday: "short", day: "numeric", month: "short", year: "numeric"
});
dateInput.value = new Date().toISOString().slice(0, 10);
applySavedTheme();
renderApp();
