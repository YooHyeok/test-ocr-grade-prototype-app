import { memo, useMemo } from "react";
import type { HistoryEntry } from "@/lib/student-history";

type Props = {
  /** 오래된 순 */
  list: HistoryEntry[];
};

const WIDTH = 640;
const HEIGHT = 150;
const PAD = 28;

/**
 * 점수 추이 꺾은선 (SVG). 시험이 2회 미만이면 안내만 보여준다.
 * @param {Props} props
 * @returns {JSX.Element}
 */
function ScoreTrend({ list }: Readonly<Props>) {
  const points = useMemo(() => {
    const x = (index: number) =>
      PAD + (index * (WIDTH - PAD * 2)) / Math.max(1, list.length - 1);
    const y = (score: number) =>
      HEIGHT - PAD - (score / 100) * (HEIGHT - PAD * 2);
    return list.map((item, index) => ({
      x: x(index),
      y: y(item.record.score),
      label: item.iso.slice(5).replace("-", "."),
      title: `${item.iso} ${item.record.paper} ${item.record.score}점`,
    }));
  }, [list]);

  if (list.length < 2) {
    return (
      <p className="text-muted-foreground text-xs">
        시험이 2회 이상이면 추이를 보여줍니다.
      </p>
    );
  }
  const gridY = (score: number) =>
    HEIGHT - PAD - (score / 100) * (HEIGHT - PAD * 2);

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="img"
      aria-label="점수 추이"
      className="h-auto w-full"
      data-testid="score-trend"
    >
      {[0, 50, 100].map((score) => (
        <g key={score}>
          <line
            x1={PAD}
            x2={WIDTH - PAD}
            y1={gridY(score)}
            y2={gridY(score)}
            className="stroke-[#eef0ee]"
          />
          <text
            x={4}
            y={gridY(score) + 4}
            className="fill-[#98a19e] text-[10px]"
          >
            {score}
          </text>
        </g>
      ))}
      <polyline
        points={points
          .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
          .join(" ")}
        className="stroke-primary fill-none stroke-[2.5]"
      />
      {points.map((p) => (
        <g key={p.title}>
          <circle
            cx={p.x}
            cy={p.y}
            r={4}
            className="stroke-primary fill-white stroke-2"
          >
            <title>{p.title}</title>
          </circle>
          <text
            x={p.x}
            y={HEIGHT - 6}
            textAnchor="middle"
            className="fill-[#98a19e] text-[10px]"
          >
            {p.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

export default memo(ScoreTrend);
