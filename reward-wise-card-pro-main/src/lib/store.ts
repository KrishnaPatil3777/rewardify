import { User, CreditCard, Transaction, Budget } from "./types";

const getItem = <T>(key: string, fallback: T): T => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  } catch {
    return fallback;
  }
};

const setItem = (key: string, value: unknown) => {
  localStorage.setItem(key, JSON.stringify(value));
};

// Auth
export const getUsers = (): User[] => getItem("rewardify_users", []);
export const setUsers = (users: User[]) => setItem("rewardify_users", users);
export const getCurrentUser = (): User | null => getItem("rewardify_current_user", null);
export const setCurrentUser = (user: User | null) => setItem("rewardify_current_user", user);

export const signup = (name: string, email: string, password: string): User | string => {
  const users = getUsers();
  if (users.find((u) => u.email === email)) return "Account already exists.";
  const user: User = { id: crypto.randomUUID(), name, email, password };
  setUsers([...users, user]);
  setCurrentUser(user);
  return user;
};

export const login = (email: string, password: string): User | string => {
  const user = getUsers().find((u) => u.email === email && u.password === password);
  if (!user) return "Invalid email or password.";
  setCurrentUser(user);
  return user;
};

export const logout = () => setCurrentUser(null);

// Cards
export const getCards = (userId: string): CreditCard[] =>
  getItem<CreditCard[]>("rewardify_cards", []).filter((c) => c.userId === userId);

export const saveCard = (card: CreditCard) => {
  const all = getItem<CreditCard[]>("rewardify_cards", []);
  const idx = all.findIndex((c) => c.id === card.id);
  if (idx >= 0) all[idx] = card;
  else all.push(card);
  setItem("rewardify_cards", all);
};

export const deleteCard = (cardId: string) => {
  const all = getItem<CreditCard[]>("rewardify_cards", []);
  setItem("rewardify_cards", all.filter((c) => c.id !== cardId));
};

// Transactions
export const getTransactions = (userId: string): Transaction[] =>
  getItem<Transaction[]>("rewardify_transactions", []).filter((t) => t.userId === userId);

export const saveTransaction = (tx: Transaction) => {
  const all = getItem<Transaction[]>("rewardify_transactions", []);
  all.push(tx);
  setItem("rewardify_transactions", all);
};

// Budgets
export const getBudgets = (userId: string): Budget[] =>
  getItem<Budget[]>("rewardify_budgets", []).filter((b) => b.userId === userId);

export const saveBudget = (budget: Budget) => {
  const all = getItem<Budget[]>("rewardify_budgets", []);
  const idx = all.findIndex((b) => b.id === budget.id);
  if (idx >= 0) all[idx] = budget;
  else all.push(budget);
  setItem("rewardify_budgets", all);
};
