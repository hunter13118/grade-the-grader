import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from "recharts";

export default function RadarPanel({ radarSeries, criteria }) {
  if (!radarSeries?.length || !criteria?.length) return null;

  const data = criteria.map((criterion) => {
    const point = { criterion };
    for (const series of radarSeries) {
      const hit = series.points.find((p) => p.criterion === criterion);
      point[series.judgeName] = hit?.score ?? 0;
    }
    return point;
  });

  return (
    <div className="radar-wrap">
      <h2>Judge profiles</h2>
      <ResponsiveContainer width="100%" height={360}>
        <RadarChart data={data} cx="50%" cy="50%" outerRadius="72%">
          <PolarGrid stroke="#334155" />
          <PolarAngleAxis dataKey="criterion" tick={{ fill: "#94a3b8", fontSize: 11 }} />
          <PolarRadiusAxis angle={30} domain={[0, 10]} tick={{ fill: "#64748b" }} />
          <Tooltip
            contentStyle={{ background: "#1e293b", border: "1px solid #334155" }}
          />
          <Legend />
          {radarSeries.map((s) => (
            <Radar
              key={s.judgeId}
              name={s.judgeName}
              dataKey={s.judgeName}
              stroke={s.color}
              fill={s.color}
              fillOpacity={0.15}
            />
          ))}
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
