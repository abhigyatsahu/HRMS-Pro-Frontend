// src/features/auth/utils/session.ts

const SESSION_KEY = "has_session";

export function setSessionFlag() {
  localStorage.setItem(SESSION_KEY, "true");
}

export function clearSessionFlag() {
  localStorage.removeItem(SESSION_KEY);
}

export function hasSessionFlag(): boolean {
  return (
    localStorage.getItem(SESSION_KEY) ===
    "true"
  );
}
