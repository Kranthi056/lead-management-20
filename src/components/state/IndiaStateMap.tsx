import * as React from 'react';
import type { StateRowMetric } from '@/src/services/stateAnalysisApi';
import { cn } from '@/src/lib/utils';

interface TilePos {
  code: string;
  name: string;
  col: number;
  row: number;
  isUT?: boolean;
}

// Approximate geographic grid of all 28 Indian States + 8 Union Territories
const INDIA_TILES: TilePos[] = [
  // Row 1
  { code: 'JK', name: 'Jammu and Kashmir', col: 3, row: 1, isUT: true },
  { code: 'LA', name: 'Ladakh', col: 4, row: 1, isUT: true },
  // Row 2
  { code: 'HP', name: 'Himachal Pradesh', col: 3, row: 2 },
  { code: 'UK', name: 'Uttarakhand', col: 4, row: 2 },
  // Row 3
  { code: 'PB', name: 'Punjab', col: 2, row: 3 },
  { code: 'CH', name: 'Chandigarh', col: 3, row: 3, isUT: true },
  { code: 'HR', name: 'Haryana', col: 4, row: 3 },
  { code: 'DL', name: 'Delhi', col: 5, row: 3, isUT: true },
  // Row 4
  { code: 'RJ', name: 'Rajasthan', col: 2, row: 4 },
  { code: 'UP', name: 'Uttar Pradesh', col: 3, row: 4 },
  { code: 'BR', name: 'Bihar', col: 4, row: 4 },
  { code: 'SK', name: 'Sikkim', col: 6, row: 4 },
  { code: 'AR', name: 'Arunachal Pradesh', col: 8, row: 4 },
  // Row 5
  { code: 'GJ', name: 'Gujarat', col: 1, row: 5 },
  { code: 'MP', name: 'Madhya Pradesh', col: 2, row: 5 },
  { code: 'JH', name: 'Jharkhand', col: 4, row: 5 },
  { code: 'WB', name: 'West Bengal', col: 5, row: 5 },
  { code: 'AS', name: 'Assam', col: 7, row: 5 },
  { code: 'NL', name: 'Nagaland', col: 8, row: 5 },
  // Row 6
  { code: 'DN', name: 'Dadra and Nagar Haveli and Daman and Diu', col: 1, row: 6, isUT: true },
  { code: 'MH', name: 'Maharashtra', col: 2, row: 6 },
  { code: 'CG', name: 'Chhattisgarh', col: 3, row: 6 },
  { code: 'OD', name: 'Odisha', col: 4, row: 6 },
  { code: 'ML', name: 'Meghalaya', col: 6, row: 6 },
  { code: 'MN', name: 'Manipur', col: 8, row: 6 },
  // Row 7
  { code: 'GA', name: 'Goa', col: 1, row: 7 },
  { code: 'TS', name: 'Telangana', col: 2, row: 7 },
  { code: 'AP', name: 'Andhra Pradesh', col: 3, row: 7 },
  { code: 'TR', name: 'Tripura', col: 7, row: 7 },
  { code: 'MZ', name: 'Mizoram', col: 8, row: 7 },
  // Row 8
  { code: 'KA', name: 'Karnataka', col: 2, row: 8 },
  { code: 'PY', name: 'Puducherry', col: 4, row: 8, isUT: true },
  // Row 9
  { code: 'LD', name: 'Lakshadweep', col: 1, row: 9, isUT: true },
  { code: 'KL', name: 'Kerala', col: 2, row: 9 },
  { code: 'TN', name: 'Tamil Nadu', col: 3, row: 9 },
  { code: 'AN', name: 'Andaman and Nicobar Islands', col: 6, row: 9, isUT: true },
];

function fillForCount(count: number, maxCount: number): string {
  if (!count || maxCount <= 0) return '#f1f5f9';
  const ratio = count / maxCount;
  if (ratio >= 0.75) return '#1240e0';
  if (ratio >= 0.5) return '#2563eb';
  if (ratio >= 0.25) return '#60a5fa';
  return '#bfdbfe';
}

function textForCount(count: number, maxCount: number): string {
  if (!count || maxCount <= 0) return '#475569';
  return count / maxCount >= 0.5 ? '#ffffff' : '#0f172a';
}

interface IndiaStateMapProps {
  states: StateRowMetric[];
  selectedState: string;
  onSelectState: (stateName: string) => void;
  dimensionLabel: string;
}

export function IndiaStateMap({
  states,
  selectedState,
  onSelectState,
  dimensionLabel,
}: IndiaStateMapProps) {
  const [hovered, setHovered] = React.useState<{ name: string; metric: StateRowMetric | null } | null>(null);

  const mapByName = React.useMemo(() => {
    const m = new Map<string, StateRowMetric>();
    for (const row of states) {
      m.set(row.state.toLowerCase(), row);
    }
    return m;
  }, [states]);

  const maxCount = React.useMemo(() => {
    let max = 0;
    for (const row of states) {
      if (row.state === 'State Not Available') continue;
      if (row.leads > max) max = row.leads;
    }
    return max;
  }, [states]);

  const missingMetric = mapByName.get('state not available') || null;
  const tileW = 76;
  const tileH = 44;
  const gap = 8;

  return (
    <div className="relative space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
        <span>Showing <strong>{dimensionLabel}</strong> across 28 States &amp; 8 Union Territories</span>
        <div className="flex items-center gap-1.5">
          <span>Low</span>
          <span className="w-4 h-3 rounded bg-slate-100 border border-slate-200 inline-block" title="0 leads" />
          <span className="w-4 h-3 rounded bg-[#bfdbfe] inline-block" />
          <span className="w-4 h-3 rounded bg-[#60a5fa] inline-block" />
          <span className="w-4 h-3 rounded bg-[#2563eb] inline-block" />
          <span className="w-4 h-3 rounded bg-[#1240e0] inline-block" />
          <span>High ({maxCount})</span>
        </div>
      </div>

      <div className="overflow-x-auto pb-2">
        <svg
          viewBox={`0 0 ${8 * (tileW + gap) + 12} ${9 * (tileH + gap) + 12}`}
          className="w-full min-w-[600px] max-w-[780px] mx-auto block select-none"
          role="img"
          aria-label={`India ${dimensionLabel} interactive tile map`}
        >
          {INDIA_TILES.map((tile) => {
            const metric = mapByName.get(tile.name.toLowerCase()) || null;
            const count = metric?.leads || 0;
            const isSelected = selectedState.toLowerCase() === tile.name.toLowerCase();
            const x = (tile.col - 1) * (tileW + gap) + 6;
            const y = (tile.row - 1) * (tileH + gap) + 6;
            const fill = fillForCount(count, maxCount);
            const ink = textForCount(count, maxCount);

            return (
              <g
                key={tile.code}
                transform={`translate(${x}, ${y})`}
                onClick={() => onSelectState(isSelected ? '' : tile.name)}
                onMouseEnter={() => setHovered({ name: tile.name, metric })}
                onMouseLeave={() => setHovered(null)}
                className="cursor-pointer transition-opacity hover:opacity-90"
              >
                <rect
                  width={tileW}
                  height={tileH}
                  rx={8}
                  fill={fill}
                  stroke={isSelected ? '#0f172a' : tile.isUT ? '#94a3b8' : '#cbd5e1'}
                  strokeWidth={isSelected ? 2.5 : 1}
                  strokeDasharray={tile.isUT && !isSelected ? '3 2' : undefined}
                />
                <text
                  x={tileW / 2}
                  y={18}
                  textAnchor="middle"
                  fill={ink}
                  fontSize={12}
                  fontWeight={700}
                >
                  {tile.code}
                </text>
                <text
                  x={tileW / 2}
                  y={33}
                  textAnchor="middle"
                  fill={ink}
                  fontSize={10}
                  fontWeight={count > 0 ? 600 : 400}
                  opacity={count > 0 ? 0.95 : 0.7}
                >
                  {count} {count === 1 ? 'lead' : 'leads'}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* State Not Available Pill & Hover Details Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
        <button
          type="button"
          onClick={() =>
            onSelectState(selectedState === 'State Not Available' ? '' : 'State Not Available')
          }
          className={cn(
            'rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors',
            selectedState === 'State Not Available'
              ? 'border-amber-500 bg-amber-100 text-amber-900'
              : 'border-amber-200 bg-amber-50/70 text-amber-900 hover:bg-amber-100/70',
          )}
        >
          State Not Available: <strong className="tabular-nums">{missingMetric?.leads || 0}</strong> leads
        </button>

        <div className="text-xs text-slate-600 min-h-[20px]">
          {hovered ? (
            <span>
              <strong className="text-slate-900">{hovered.name}</strong>:{' '}
              {hovered.metric ? (
                <>
                  {hovered.metric.leads} leads · {hovered.metric.won} won ·{' '}
                  {hovered.metric.interested} interested · {hovered.metric.conversionRate.toFixed(1)}% conv. ·{' '}
                  {hovered.metric.institutions} institutions
                </>
              ) : (
                '0 leads recorded'
              )}
            </span>
          ) : (
            <span className="text-slate-400">Hover any state for details · Click to filter analysis</span>
          )}
        </div>
      </div>
    </div>
  );
}
