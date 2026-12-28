
const INITIAL_BALANCE = 150000000;
const RESET_KEY = "iban_demo_balance_reset_v1";

let balance;

if (localStorage.getItem(RESET_KEY) !== "done") {
  balance = INITIAL_BALANCE;
  localStorage.setItem("iban_demo_balance", balance);
  localStorage.setItem(RESET_KEY, "done");
} else {
  balance = Number(localStorage.getItem("iban_demo_balance"));

  if (!Number.isFinite(balance) || balance < 0) {
    balance = INITIAL_BALANCE;
    localStorage.setItem("iban_demo_balance", balance);
  }
}

let transactions = [];

try {
  transactions = JSON.parse(
    localStorage.getItem("iban_demo_transactions") || "[]"
  );

  if (!Array.isArray(transactions)) transactions = [];
} catch {
  transactions = [];
}

const balanceElement = document.getElementById("balance");
const sentCount = document.getElementById("sentCount");
const totalCount = document.getElementById("totalCount");
const historyList = document.getElementById("historyList");
const message = document.getElementById("message");

function formatMoney(value) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR"
  }).format(value);
}

function saveData() {
  localStorage.setItem("iban_demo_balance", balance);
  localStorage.setItem(
    "iban_demo_transactions",
    JSON.stringify(transactions)
  );
}

function updateDashboard() {
  balanceElement.textContent = formatMoney(balance);
  sentCount.textContent = transactions.length;
  totalCount.textContent = transactions.length;

  historyList.replaceChildren();

  if (transactions.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = "Aucune opération pour le moment.";
    historyList.appendChild(empty);
    return;
  }

  transactions.forEach(transaction => {
    const item = document.createElement("div");
    item.className = "history-item";

    const details = document.createElement("div");

    const name = document.createElement("p");
    name.textContent = transaction.beneficiary;

    const reference = document.createElement("small");
    reference.textContent =
      transaction.reference + " • " + transaction.date;

    const status = document.createElement("strong");
    status.textContent = formatMoney(transaction.amount);

    details.append(name, reference);
    item.append(details, status);
    historyList.appendChild(item);
  });
}

document.getElementById("transferForm")
.addEventListener("submit", function(event) {
  event.preventDefault();

  const beneficiary = document
    .getElementById("beneficiary").value.trim();

  const account = document
    .
document.getElementById("transferForm")
.addEventListener("submit", function(event) {
  event.preventDefault();

  const beneficiary = document
    .getElementById("beneficiary").value.trim();

  const account = document
    .getElementById("account").value.trim();

  const amount = Number(
    document.getElementById("amount").value
  );

  if (!beneficiary || !account ||
      !Number.isFinite(amount) ||
      amount <= 0 || amount > 100000) {
    message.textContent = "Veuillez vérifier les informations.";
    return;
  }

  if (amount > balance) {
    message.textContent =
      "Solde virtuel insuffisant pour cette simulation.";
    return;
  }

  balance = Math.round((balance - amount) * 100) / 100;

  const now = new Date();

  const transaction = {
    beneficiary,
    reference: account,
    amount,
    date: now.toLocaleString("fr-FR"),
    remainingBalance: balance
  };

  transactions.unshift(transaction);

  saveData();
  updateDashboard();

  sessionStorage.setItem(
    "iban_demo_receipt",
    JSON.stringify(transaction)
  );

  window.location.href = "receipt.html";
});


  transactions.unshift(transaction);

  saveData();
  updateDashboard();

  message.textContent =
    "Simulation enregistrée. Aucun transfert réel n'a été effectué.";

  this.reset();
});

document.getElementById("menuBtn")
.addEventListener("click", function() {
  document.getElementById("navigation")
    .classList.toggle("open");
});

document.querySelectorAll("nav a").forEach(link => {
  link.addEventListener("click", () => {
    document.getElementById("navigation")
      .classList.remove("open");
  });
});

updateDashboard();
