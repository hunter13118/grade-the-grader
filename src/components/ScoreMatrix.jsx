import { JUDGES } from "../data/judges";

export default function ScoreMatrix({ matrix }) {
  if (!matrix?.length) return null;

  return (
    <div className="matrix-wrap">
      <h2>Score matrix</h2>
      <table className="score-matrix">
        <thead>
          <tr>
            <th>Criterion</th>
            {JUDGES.map((j) => (
              <th key={j.id}>{j.name}</th>
            ))}
            <th>Consensus</th>
            <th>Δ disagree</th>
          </tr>
        </thead>
        <tbody>
          {matrix.map((row) => (
            <tr key={row.criterion}>
              <td className="crit">{row.criterion}</td>
              {JUDGES.map((j) => {
                const cell = row.byJudge[j.id];
                return (
                  <td key={j.id} title={cell?.justification}>
                    {cell?.score ?? "—"}
                  </td>
                );
              })}
              <td className="consensus">
                {row.consensus != null ? row.consensus.toFixed(1) : "—"}
              </td>
              <td className={row.disagreement >= 3 ? "delta-high" : "delta"}>
                {row.disagreement.toFixed(1)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
