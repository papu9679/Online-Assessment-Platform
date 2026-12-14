import React from "react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) {
    return null;
  }

  const quiz = payload[0].payload;

  return (
    <div
      className="
        rounded-xl
        border border-slate-200
        bg-panel
        px-4 py-3
        shadow-xl
        backdrop-blur-md
      "
    >
      <p className="font-bold text-heading">
        {quiz.title}
      </p>

      <p className="mt-1 text-xs text-slate-500">
        {quiz.topic} • {quiz.difficulty}
      </p>

      <p className="mt-2 text-sm font-bold text-accent">
        {quiz.score} / {quiz.totalQuestions} ({quiz.percentage}%)
      </p>

      <p className="mt-1 text-xs text-slate-500">
        {new Date(quiz.submittedAt).toLocaleDateString()}
      </p>
    </div>
  );
}

function ScoreTrend({ scoreTrend = [] }) {
  if (!scoreTrend.length) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-panel p-6 shadow-sm">
        <h2 className="text-lg font-black text-heading">
          Quiz Score Trend
        </h2>

        <p className="mt-6 text-sm text-slate-500">
          Complete quizzes to see your performance trend.
        </p>
      </div>
    );
  }

  const graphData = scoreTrend.map((quiz, index) => ({
    ...quiz,
    quizNumber: `Quiz ${index + 1}`,
  }));

  return (
    <div className="rounded-3xl border border-slate-200 bg-panel p-6 shadow-sm">

      {/* Header */}
      <div>
        <h2 className="text-lg font-black text-heading">
          Quiz Score Trend
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Your submitted quiz scores over time.
        </p>
      </div>

      {/* Graph */}
      <div className="mt-6 h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={graphData}
            margin={{
              top: 10,
              right: 20,
              left: 0,
              bottom: 10,
            }}
          >
            <CartesianGrid
              strokeDasharray="4 4"
              stroke="var(--color-slate-200)"
            />

            <XAxis
              dataKey="quizNumber"
              stroke="var(--color-slate-500)"
              tick={{
                fill: "var(--color-slate-500)",
                fontSize: 12,
              }}
              axisLine={false}
              tickLine={false}
            />

            <YAxis
              domain={[0, 100]}
              tickFormatter={(value) => `${value}%`}
              stroke="var(--color-slate-500)"
              tick={{
                fill: "var(--color-slate-500)",
                fontSize: 12,
              }}
              axisLine={false}
              tickLine={false}
            />

            <Tooltip
              content={<CustomTooltip />}
              cursor={false}
            />

            <Line
              type="monotone"
              dataKey="percentage"
              stroke="var(--color-accent)"
              strokeWidth={3}
              dot={{
                r: 5,
                fill: "var(--color-panel)",
                stroke: "var(--color-accent)",
                strokeWidth: 3,
              }}
              activeDot={{
                r: 8,
                fill: "var(--color-accent)",
                stroke: "var(--color-indigo-200)",
                strokeWidth: 3,
              }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

    </div>
  );
}

export default ScoreTrend;