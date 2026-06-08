export default function SessionHistory({ sessions, onLoad, onDelete }) {
  if (!sessions.length) return null;

  return (
    <aside className="history">
      <h3>Saved sessions</h3>
      <ul>
        {sessions.map((s) => (
          <li key={s.id}>
            <button type="button" className="linkish" onClick={() => onLoad(s)}>
              {s.rubricLabel || "Session"} — {new Date(s.savedAt).toLocaleString()}
            </button>
            <button
              type="button"
              className="icon-btn"
              title="Delete"
              onClick={() => onDelete(s.id)}
            >
              ×
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
}
