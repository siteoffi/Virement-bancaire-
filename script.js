
const STORAGE_KEY = "iban_demo_users_v2";
const DEMO_ADMIN_PIN = "2468";
const INITIAL_BALANCE = 150000000;
const MAX_BALANCE = 200000000;

let users = [];
let currentUser = null;

try {
  users = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  if (!Array.isArray(users)) users = [];
} catch {
  users = [];
}

function saveUsers() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
}

function money(value) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR"
  }).format(value);
}

function showScreen(screen) {
  ["authScreen", "userScreen", "adminScreen"].forEach(id => {
    document.getElementById(id).classList.add("hidden");
  });

  document.getElementById(screen).classList.remove("hidden");
  document.getElementById("logoutBtn")
    .classList.toggle("hidden", screen === "authScreen");
}

function findUser(id) {
  return users.find(user => user.id === id);
}

function createUser(name, password, balance) {
  const cleanName = name.trim();

  if (!cleanName || cleanName.length > 40 ||
      password.length < 4 ||
      !Number.isFinite(balance) ||
      balance < 0 || balance > MAX_BALANCE) {
    return null;
  }

  if (users.some(user =>
    user.name.toLowerCase() === cleanName.toLowerCase()
  )) {
    return null;
  }

  const user = {
    id: String(Date.now()) + Math.random().toString(36).slice(2, 7),
    name: cleanName,
    password,
    balance: Math.round(balance * 100) / 100,
    transactions: []
  };

  users.push(user);
  saveUsers();

  return user;
}

function updateUser() {
  currentUser = findUser(currentUser.id);

  if (!currentUser) {
    logout();
    return;
  }

  document.getElementById("userName").textContent = currentUser.name;
  document.getElementById("balance").textContent = money(currentUser.balance);
  document.getElementById("transactionCount").textContent =
    currentUser.transactions.length;

  const history = document.getElementById("historyList");
  history.replaceChildren();

  if (!currentUser.transactions.length) {
    const empty = document.createElement("p");
    empty.textContent = "Aucune opération enregistrée.";
    history.appendChild(empty);
    return;
  }

  currentUser.transactions.forEach(transaction => {
    const item = document.createElement("div");
    item.className = "history-item";

    const details = document.createElement("div");
    const name = document.createElement("p");
    const reference = document.createElement("small");
    const amount = document.createElement("strong");

    name.textContent = transaction.beneficiary;
    reference.textContent =
      "Simulation • " + transaction.reference + " • " + transaction.date;
    amount.textContent = "-" + money(transaction.amount);

    details.append(name, reference);
    item.append(details, amount);
    history.appendChild(item);
  });
}

// Connexion utilisateur
document.getElementById("loginForm").addEventListener("submit", event => {
  event.preventDefault();

  const name = document.getElementById("loginName").value.trim().toLowerCase();
  const password = document.getElementById("loginPassword").value;

  const user = users.find(item =>
    item.name.toLowerCase() === name &&
    item.password === password
  );

  if (!user) {
    document.getElementById("authMessage").textContent =
      "Identifiant ou code incorrect.";
    return;
  }

  currentUser = user;
  showScreen("userScreen");
  updateUser();
});

// Inscription : solde initial de 150 millions virtuels
document.getElementById("registerForm").addEventListener("submit", event => {
  event.preventDefault();

  const name = document.getElementById("registerName").value;
  const password = document.getElementById("registerPassword").value;

  const user = createUser(name, password, INITIAL_BALANCE);

  if (!user) {
    document.getElementById("authMessage").textContent =
      "Impossible de créer ce profil. Vérifiez les informations.";
    return;
  }

  currentUser = user;
  showScreen("userScreen");
  updateUser();
});

// Simulation de virement
document.getElementById("transferForm").addEventListener("submit", event => {
  event.preventDefault();

  const beneficiary = document.getElementById("beneficiary").value.trim();
  const account = document.getElementById("account").value.trim();
  const amount = Number(document.getElementById("amount").value);

  const message = document.getElementById("transferMessage");

  if (!beneficiary || !account ||
      beneficiary.length > 60 || account.length > 40 ||
      !Number.isFinite(amount) ||
      amount <= 0 || amount > MAX_BALANCE) {
    message.textContent = "Informations invalides.";
    return;
  }

  if (amount > currentUser.balance) {
    message.textContent = "Solde virtuel insuffisant.";
    return;
  }

  currentUser.balance =
    Math.round((currentUser.balance - amount) * 100) / 100;

  currentUser.transactions.unshift({
    beneficiary,
    reference: account,
    amount,
    date: new Date().toLocaleString("fr-FR")
  });

  saveUsers();
  updateUser();

  message.textContent =
    "Simulation enregistrée. Aucun argent réel transféré.";

  event.target.reset();
});

// Connexion administration locale de démonstration
document.getElementById("adminLoginBtn").addEventListener("click", () => {
  const pin = prompt("Code administration de démonstration :");

  if (pin !== DEMO_ADMIN_PIN) {
    document.getElementById("authMessage").textContent = "Code incorrect.";
    return;
  }

  currentUser = null;
  showScreen("adminScreen");
  updateAdmin();
});

// Création d'utilisateur par l'administration
document.getElementById("adminCreateForm").addEventListener("submit", event => {
  event.preventDefault();

  const name = document.getElementById("adminName").value;
  const password = document.getElementById("adminPassword").value;
  const balance = Number(document.getElementById("adminBalance").value);

  const user = createUser(name, password, balance);

  document.getElementById("adminMessage").textContent = user
    ? "Profil de démonstration créé."
    : "Impossible de créer ce profil.";

  if (user) {
    event.target.reset();
    document.getElementById("adminBalance").value = INITIAL_BALANCE;
    updateAdmin();
  }
});

// Affichage des profils
function updateAdmin() {
  const list = document.getElementById("usersList");
  const select = document.getElementById("targetUser");

  list.replaceChildren();
  select.replaceChildren();

  if (!users.length) {
    const empty = document.createElement("p");
    empty.textContent = "Aucun profil enregistré.";
    list.appendChild(empty);
  }

  users.forEach(user => {
    const item = document.createElement("div");
    item.className = "user-item";

    const info = document.createElement("div");
    const name = document.createElement("strong");
    const balance = document.createElement("small");

    name.textContent = user.name;
    balance.textContent = "Solde fictif : " + money(user.balance);

    info.append(name, balance);
    item.appendChild(info);
    list.appendChild(item);

    const option = document.createElement("option");
    option.value = user.id;
    option.textContent = user.name;
    select.appendChild(option);
  });
}

// Modification du solde fictif
document.getElementById("balanceForm").addEventListener("submit", event => {
  event.preventDefault();

  const id = document.getElementById("targetUser").value;
  const value = Number(document.getElementById("newBalance").value);
  const user = findUser(id);

  if (!user || !Number.isFinite(value) ||
      value < 0 || value > MAX_BALANCE) {
    document.getElementById("balanceMessage").textContent =
      "Montant invalide.";
    return;
  }

  user.balance = Math.round(value * 100) / 100;

  saveUsers();
  updateAdmin();

  document.getElementById("balanceMessage").textContent =
    "Solde fictif mis à jour.";
});

// Déconnexion
function logout() {
  currentUser = null;
  showScreen("authScreen");
}

document.getElementById("logoutBtn").addEventListener("click", logout);

showScreen("authScreen");
