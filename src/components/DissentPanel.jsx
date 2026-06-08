export default function DissentPanel({ dissent }) {
  if (!dissent) {
    return (
      <div className="dissent-panel muted">
        <h2>Dissent highlight</h2>
        <p>Judges largely agreed — no strong dissent this round.</p>
      </div>
    );
  }

  return (
    <div className="dissent-panel">
      <h2>Dissent highlight</h2>
      <p className="dissent-meta">
        <strong>{dissent.judgeName}</strong> on <em>{dissent.criterion}</em> — scored{" "}
        <span className="delta-high">{dissent.score}</span> vs consensus{" "}
        {dissent.consensus.toFixed(1)} (Δ {dissent.delta.toFixed(1)})
      </p>
      <blockquote>{dissent.justification || "(no justification returned)"}</blockquote>
    </div>
  );
}
