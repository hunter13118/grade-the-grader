/**
 * Build consensus matrix, disagreement deltas, and pick dissent highlight.
 */
export function buildAnalysis(judgeResults, criteria) {
  const matrix = criteria.map((criterion) => {
    const byJudge = {};
    const values = [];
    for (const jr of judgeResults) {
      const hit = jr.scores.find(
        (s) => s.criterion.toLowerCase() === criterion.toLowerCase(),
      ) || jr.scores.find((s) => s.criterion.includes(criterion.slice(0, 4)));
      const score = hit?.score ?? null;
      byJudge[jr.judgeId] = {
        score,
        justification: hit?.justification || "",
        judgeName: jr.judgeName,
      };
      if (score != null) values.push(score);
    }
    const consensus =
      values.length ? values.reduce((a, b) => a + b, 0) / values.length : null;
    const disagreement =
      values.length > 1 ? Math.max(...values) - Math.min(...values) : 0;
    return { criterion, byJudge, consensus, disagreement, values };
  });

  let topDissent = null;
  for (const row of matrix) {
    if (row.disagreement < 2) continue;
    for (const jr of judgeResults) {
      const cell = row.byJudge[jr.judgeId];
      if (!cell?.score || row.consensus == null) continue;
      const delta = Math.abs(cell.score - row.consensus);
      if (!topDissent || delta > topDissent.delta) {
        topDissent = {
          judgeName: jr.judgeName,
          judgeId: jr.judgeId,
          criterion: row.criterion,
          score: cell.score,
          consensus: row.consensus,
          delta,
          justification: cell.justification,
        };
      }
    }
  }

  const radarSeries = judgeResults.map((jr) => ({
    judgeId: jr.judgeId,
    judgeName: jr.judgeName,
    color: jr.color,
    points: criteria.map((c) => {
      const hit = jr.scores.find(
        (s) => s.criterion.toLowerCase() === c.toLowerCase(),
      );
      return { criterion: c, score: hit?.score ?? 0 };
    }),
  }));

  return { matrix, topDissent, radarSeries };
}

export function buildExportPayload({ text, rubricLabel, criteria, judgeResults, analysis }) {
  return {
    exportedAt: new Date().toISOString(),
    rubric: { label: rubricLabel, criteria },
    inputText: text,
    judges: judgeResults.map((jr) => ({
      id: jr.judgeId,
      name: jr.judgeName,
      scores: jr.scores,
    })),
    consensus: analysis.matrix.map((row) => ({
      criterion: row.criterion,
      average: row.consensus,
      disagreement: row.disagreement,
      byJudge: row.byJudge,
    })),
    topDissent: analysis.topDissent,
  };
}
