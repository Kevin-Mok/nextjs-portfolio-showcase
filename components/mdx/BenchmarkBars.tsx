import React from 'react';

export interface BenchmarkRow {
  /** Short workload name, for example `--json` (warm cache). */
  label: string;
  /** Rust p50 in milliseconds for this workload. */
  rustMs: number;
  /** Python p50 in milliseconds for the same workload. */
  pythonMs: number;
  /** Optional qualifier shown under the label. */
  note?: string;
}

interface BenchmarkBarsProps {
  rows: BenchmarkRow[];
  caption?: string;
}

function formatMs(ms: number): string {
  return `${Number(ms.toFixed(2))} ms`;
}

function formatSeconds(ms: number): string {
  // Keep two decimals so 4.80 s stays exact instead of collapsing to 4.8 s.
  return `${(ms / 1000).toFixed(2)} s`;
}

function timeCutPercent(row: BenchmarkRow): number {
  if (!(row.pythonMs > 0)) {
    return 0;
  }
  const cut = ((row.pythonMs - row.rustMs) / row.pythonMs) * 100;
  return Math.round(cut * 10) / 10;
}

/**
 * Rust bar width as a share of the Python time. Floored at 0.5% so a
 * near-instant run still paints a visible sliver.
 */
function rustBarWidth(row: BenchmarkRow): string {
  if (!(row.pythonMs > 0)) {
    return '0%';
  }
  const share = (row.rustMs / row.pythonMs) * 100;
  return `${Math.min(Math.max(share, 0.5), 100)}%`;
}

/**
 * BenchmarkBars
 * Side-by-side elapsed-time comparison for the ai-pace-rs project page.
 * Renders a real table, so every number stays readable without color or
 * bar width; the bars are decorative and hidden from screen readers.
 */
export function BenchmarkBars({ rows, caption }: BenchmarkBarsProps) {
  return (
    <div className="benchmark-bars-wrap">
      <table className="benchmark-bars">
        {caption && <caption className="benchmark-bars-caption">{caption}</caption>}
        <thead>
          <tr>
            <th scope="col">Workload</th>
            <th scope="col">Rust</th>
            <th scope="col">Python</th>
            <th scope="col">Time cut</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <th scope="row" className="benchmark-bars-label">
                <span>{row.label}</span>
                {row.note && <span className="benchmark-bars-note">{row.note}</span>}
              </th>
              <td>
                <span className="benchmark-bars-value">{formatMs(row.rustMs)}</span>
                <span className="benchmark-bars-track" aria-hidden="true">
                  <span
                    className="benchmark-bars-fill benchmark-bars-fill-rust"
                    style={{ width: rustBarWidth(row) }}
                  />
                </span>
              </td>
              <td>
                <span className="benchmark-bars-value">{formatSeconds(row.pythonMs)}</span>
                <span className="benchmark-bars-track" aria-hidden="true">
                  <span className="benchmark-bars-fill benchmark-bars-fill-python" />
                </span>
              </td>
              <td className="benchmark-bars-cut">{timeCutPercent(row).toFixed(1)}%</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="benchmark-bars-legend">
        Lower is better. Bars are proportional to the Python time; the slower run fills the track.
      </p>
    </div>
  );
}
