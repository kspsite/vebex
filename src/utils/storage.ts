import type { OrderRecord, UserAccount } from '../types/vebex';

const USERS_KEY = 'vebex_users_v1';
const SESSION_KEY = 'vebex_session_uid_v1';
const ORDERS_KEY = 'vebex_orders_v1';

async function hashPassword(password: string, salt: string): Promise<string> {
  const input = `${salt}:${password}`;
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const data = new TextEncoder().encode(input);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Deterministic non-crypto fallback for older contexts
  let hash = 5381;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 33) ^ input.charCodeAt(i);
  }
  return (hash >>> 0).toString(16);
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function getUsers(): UserAccount[] {
  return readJson<UserAccount[]>(USERS_KEY, []);
}

export function getCurrentUser(): UserAccount | null {
  const uid = localStorage.getItem(SESSION_KEY);
  if (!uid) return null;
  return getUsers().find((u) => u.id === uid) ?? null;
}

export async function registerUser(params: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}): Promise<{ ok: true; user: UserAccount } | { ok: false; error: string }> {
  const firstName = params.firstName.trim();
  const lastName = params.lastName.trim();
  const email = params.email.trim().toLowerCase();
  const password = params.password;

  if (!firstName || !lastName) {
    return { ok: false, error: 'Ad və soyad daxil edin.' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: 'Düzgün Gmail / e-poçt ünvanı yazın.' };
  }
  if (password.length < 6) {
    return { ok: false, error: 'Şifrə ən azı 6 simvoldan ibarət olmalıdır.' };
  }

  const users = getUsers();
  if (users.some((u) => u.email === email)) {
    return { ok: false, error: 'Bu Gmail ünvanı ilə artıq hesab mövcuddur.' };
  }

  const id = `usr_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const passwordHash = await hashPassword(password, email);
  const newUser: UserAccount = {
    id,
    firstName,
    lastName,
    fullName: `${firstName} ${lastName}`,
    email,
    passwordHash,
    createdAt: new Date().toISOString(),
  };

  writeJson(USERS_KEY, [newUser, ...users]);
  localStorage.setItem(SESSION_KEY, newUser.id);
  return { ok: true, user: newUser };
}

export async function loginUser(params: {
  email: string;
  password: string;
}): Promise<{ ok: true; user: UserAccount } | { ok: false; error: string }> {
  const email = params.email.trim().toLowerCase();
  const password = params.password;

  if (!email || !password) {
    return { ok: false, error: 'Gmail və şifrənizi daxil edin.' };
  }

  const users = getUsers();
  const found = users.find((u) => u.email === email);
  if (!found) {
    return { ok: false, error: 'Bu Gmail ilə hesab tapılmadı.' };
  }

  const attemptHash = await hashPassword(password, email);
  if (found.passwordHash !== attemptHash) {
    return { ok: false, error: 'Şifrə yanlışdır.' };
  }

  localStorage.setItem(SESSION_KEY, found.id);
  return { ok: true, user: found };
}

export function logoutUser(): void {
  localStorage.removeItem(SESSION_KEY);
}

export function getAllOrders(): OrderRecord[] {
  return readJson<OrderRecord[]>(ORDERS_KEY, []);
}

export function getUserOrders(userId: string): OrderRecord[] {
  return getAllOrders().filter((order) => order.userId === userId);
}

export function saveOrder(order: OrderRecord): void {
  const orders = getAllOrders();
  const existingIdx = orders.findIndex((o) => o.orderCode === order.orderCode && o.actionType === order.actionType);
  if (existingIdx >= 0) {
    orders[existingIdx] = order;
    writeJson(ORDERS_KEY, orders);
  } else {
    writeJson(ORDERS_KEY, [order, ...orders]);
  }
}
