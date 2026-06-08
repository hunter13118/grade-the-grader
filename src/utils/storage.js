const KEY = "grade-the-grader-sessions";

export function loadSessions() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveSession(session) {
  const list = loadSessions();
  const entry = {
    id: crypto.randomUUID(),
    savedAt: new Date().toISOString(),
    ...session,
  };
  list.unshift(entry);
  localStorage.setItem(KEY, JSON.stringify(list.slice(0, 30)));
  return entry;
}

export function deleteSession(id) {
  const list = loadSessions().filter((s) => s.id !== id);
  localStorage.setItem(KEY, JSON.stringify(list));
  return list;
}
