const AUTH_KEY = "quiz_auth_v1";
const QUIZ_KEY = "quiz_state_v1";

export function setAuth(auth) {
  localStorage.setItem(AUTH_KEY, JSON.stringify(auth));
}

export function getAuth() {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearAuth() {
  localStorage.removeItem(AUTH_KEY);
}

export function saveQuizState(state) {
  localStorage.setItem(QUIZ_KEY, JSON.stringify(state));
}

export function loadQuizState() {
  try {
    const raw = localStorage.getItem(QUIZ_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearQuizState() {
  localStorage.removeItem(QUIZ_KEY);
}
