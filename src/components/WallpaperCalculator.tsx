"use client";

import { useMemo, useState } from "react";
import { triggerOpenChat } from "@/lib/chat-constants";

type UnitMode = "imperial" | "metric";
type MatchType = "free" | "straight" | "half-drop";

interface WallInput {
  id: number;
  label: string;
  width: number; // ft or m
  height: number; // ft or m
}

interface DesignSpec {
  name: string;
  rollWidth: number; // in or cm
  rollLength: number; // ft or m
  patternRepeat: number; // in or cm
  matchType: MatchType;
  pricePerRoll: number;
}

interface DesignCalcResult {
  valid: boolean;
  error?: string;
  totalStrips: number;
  effectiveDropIn: number;
  dropsPerRoll: number;
  rollsNeeded: number;
  totalCost: number;
  wastePct: number;
  costPerSqFt: number;
  totalRollSqFt: number;
}

function computeDesign(
  spec: DesignSpec,
  walls: WallInput[],
  deductionSqFt: number,
  bufferPct: number,
  unit: UnitMode
): DesignCalcResult {
  const rollWidthIn = unit === "imperial" ? spec.rollWidth : spec.rollWidth / 2.54;
  const rollLengthIn = unit === "imperial" ? spec.rollLength * 12 : spec.rollLength * 39.3701;
  const repeatIn = unit === "imperial" ? spec.patternRepeat : spec.patternRepeat / 2.54;

  if (rollWidthIn <= 0 || rollLengthIn <= 0 || walls.length === 0) {
    return {
      valid: false,
      error: "Enter positive roll and wall dimensions.",
      totalStrips: 0,
      effectiveDropIn: 0,
      dropsPerRoll: 0,
      rollsNeeded: 0,
      totalCost: 0,
      wastePct: 0,
      costPerSqFt: 0,
      totalRollSqFt: 0,
    };
  }

  let totalStrips = 0;
  let maxWallHeightIn = 0;
  let grossWallSqFt = 0;

  for (const w of walls) {
    const wIn = unit === "imperial" ? w.width * 12 : w.width * 39.3701;
    const hIn = unit === "imperial" ? w.height * 12 : w.height * 39.3701;
    if (wIn <= 0 || hIn <= 0) continue;
    totalStrips += Math.ceil(wIn / rollWidthIn);
    if (hIn > maxWallHeightIn) maxWallHeightIn = hIn;
    grossWallSqFt += (wIn * hIn) / 144;
  }

  const netWallSqFt = Math.max(1, grossWallSqFt - Math.max(0, deductionSqFt));
  const avgHeightIn = maxWallHeightIn || 96;
  const trimAllowanceIn = 4; // 2 in top + 2 in bottom
  const rawDropIn = avgHeightIn + trimAllowanceIn;

  let effectiveDropIn = rawDropIn;
  if (spec.matchType === "straight" && repeatIn > 0) {
    effectiveDropIn = Math.ceil(rawDropIn / repeatIn) * repeatIn;
  } else if (spec.matchType === "half-drop" && repeatIn > 0) {
    effectiveDropIn = Math.ceil((rawDropIn + repeatIn * 0.5) / repeatIn) * repeatIn;
  }

  const dropsPerRoll = Math.floor(rollLengthIn / effectiveDropIn);
  if (dropsPerRoll <= 0) {
    return {
      valid: false,
      error: "Roll length is shorter than one wall drop with pattern repeat.",
      totalStrips,
      effectiveDropIn,
      dropsPerRoll: 0,
      rollsNeeded: 0,
      totalCost: 0,
      wastePct: 0,
      costPerSqFt: 0,
      totalRollSqFt: 0,
    };
  }

  // Apply safety buffer to strips and adjust slightly for large deductions
  const deductionRatio = grossWallSqFt > 0 ? netWallSqFt / grossWallSqFt : 1;
  const adjustedStrips = Math.max(
    1,
    Math.ceil(totalStrips * Math.max(0.55, deductionRatio) * (1 + bufferPct / 100))
  );
  const rollsNeeded = Math.ceil(adjustedStrips / dropsPerRoll);
  const totalCost = rollsNeeded * Math.max(0, spec.pricePerRoll);
  const singleRollSqFt = (rollWidthIn * rollLengthIn) / 144;
  const totalRollSqFt = rollsNeeded * singleRollSqFt;
  const wastePct =
    totalRollSqFt > 0
      ? Math.max(0, ((totalRollSqFt - netWallSqFt) / totalRollSqFt) * 100)
      : 0;
  const costPerSqFt = netWallSqFt > 0 ? totalCost / netWallSqFt : 0;

  return {
    valid: true,
    totalStrips: adjustedStrips,
    effectiveDropIn,
    dropsPerRoll,
    rollsNeeded,
    totalCost,
    wastePct,
    costPerSqFt,
    totalRollSqFt,
  };
}

export default function WallpaperCalculator() {
  const [unit, setUnit] = useState<UnitMode>("imperial");
  const [walls, setWalls] = useState<WallInput[]>([
    { id: 1, label: "Main Accent Wall", width: 14, height: 8.5 },
    { id: 2, label: "Side Wall", width: 11, height: 8.5 },
  ]);
  const [deduction, setDeduction] = useState<number>(20); // sq ft or m2
  const [bufferPct, setBufferPct] = useState<number>(10);

  const [designA, setDesignA] = useState<DesignSpec>({
    name: "Design A (Cheaper Peel & Stick)",
    rollWidth: 17.7,
    rollLength: 16.4,
    patternRepeat: 17.7,
    matchType: "half-drop",
    pricePerRoll: 28,
  });

  const [designB, setDesignB] = useState<DesignSpec>({
    name: "Design B (Non-Woven Double Roll)",
    rollWidth: 20.5,
    rollLength: 33,
    patternRepeat: 10.5,
    matchType: "straight",
    pricePerRoll: 58,
  });

  const switchUnit = (next: UnitMode) => {
    if (next === unit) return;
    if (next === "metric") {
      setWalls((prev) =>
        prev.map((w) => ({
          ...w,
          width: Number((w.width * 0.3048).toFixed(2)),
          height: Number((w.height * 0.3048).toFixed(2)),
        }))
      );
      setDeduction((d) => Number((d * 0.0929).toFixed(2)));
      setDesignA((d) => ({
        ...d,
        rollWidth: Number((d.rollWidth * 2.54).toFixed(1)),
        rollLength: Number((d.rollLength * 0.3048).toFixed(2)),
        patternRepeat: Number((d.patternRepeat * 2.54).toFixed(1)),
      }));
      setDesignB((d) => ({
        ...d,
        rollWidth: Number((d.rollWidth * 2.54).toFixed(1)),
        rollLength: Number((d.rollLength * 0.3048).toFixed(2)),
        patternRepeat: Number((d.patternRepeat * 2.54).toFixed(1)),
      }));
    } else {
      setWalls((prev) =>
        prev.map((w) => ({
          ...w,
          width: Number((w.width / 0.3048).toFixed(1)),
          height: Number((w.height / 0.3048).toFixed(1)),
        }))
      );
      setDeduction((d) => Number((d / 0.0929).toFixed(0)));
      setDesignA((d) => ({
        ...d,
        rollWidth: Number((d.rollWidth / 2.54).toFixed(1)),
        rollLength: Number((d.rollLength / 0.3048).toFixed(1)),
        patternRepeat: Number((d.patternRepeat / 2.54).toFixed(1)),
      }));
      setDesignB((d) => ({
        ...d,
        rollWidth: Number((d.rollWidth / 2.54).toFixed(1)),
        rollLength: Number((d.rollLength / 0.3048).toFixed(1)),
        patternRepeat: Number((d.patternRepeat / 2.54).toFixed(1)),
      }));
    }
    setUnit(next);
  };

  const deductionSqFt = unit === "imperial" ? deduction : deduction * 10.7639;
  const resA = useMemo(
    () => computeDesign(designA, walls, deductionSqFt, bufferPct, unit),
    [designA, walls, deductionSqFt, bufferPct, unit]
  );
  const resB = useMemo(
    () => computeDesign(designB, walls, deductionSqFt, bufferPct, unit),
    [designB, walls, deductionSqFt, bufferPct, unit]
  );

  const winner = useMemo(() => {
    if (!resA.valid || !resB.valid) return null;
    if (resA.totalCost === resB.totalCost) {
      return { side: "tie" as const, diff: 0, trap: false };
    }
    const aWins = resA.totalCost < resB.totalCost;
    const diff = Math.abs(resA.totalCost - resB.totalCost);
    const trap =
      (aWins && designA.pricePerRoll > designB.pricePerRoll) ||
      (!aWins && designB.pricePerRoll > designA.pricePerRoll);
    return { side: aWins ? ("A" as const) : ("B" as const), diff, trap };
  }, [resA, resB, designA.pricePerRoll, designB.pricePerRoll]);

  const addWall = () => {
    setWalls((prev) => [
      ...prev,
      {
        id: Date.now(),
        label: `Wall ${prev.length + 1}`,
        width: unit === "imperial" ? 10 : 3.05,
        height: unit === "imperial" ? 8.5 : 2.59,
      },
    ]);
  };

  const removeWall = (id: number) => {
    if (walls.length <= 1) return;
    setWalls((prev) => prev.filter((w) => w.id !== id));
  };

  return (
    <section
      id="calculator"
      className="rounded-3xl border border-[#e5dfd3] bg-white p-5 shadow-sm sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#f0ebe1] pb-5">
        <div>
          <span className="inline-flex items-center rounded-full bg-[#fdf2ec] px-3 py-1 text-xs font-semibold text-[#c55d2d]">
            Roll &amp; 2-Design Cost Comparison Calculator
          </span>
          <h2 className="font-display mt-2 text-2xl font-bold text-[#171a1c] sm:text-3xl">
            Calculate Rolls &amp; Compare Two Designs Side-by-Side
          </h2>
          <p className="mt-1 text-sm text-[#52595f]">
            See which wallpaper actually costs less for your entire room after pattern
            repeat waste—not just sticker price per roll.
          </p>
        </div>

        <div className="inline-flex rounded-full border border-[#e5dfd3] bg-[#faf8f4] p-1">
          <button
            type="button"
            onClick={() => switchUnit("imperial")}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              unit === "imperial"
                ? "bg-[#1b3b36] text-white"
                : "text-[#52595f] hover:text-[#171a1c]"
            }`}
          >
            US Imperial (ft / in)
          </button>
          <button
            type="button"
            onClick={() => switchUnit("metric")}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              unit === "metric"
                ? "bg-[#1b3b36] text-white"
                : "text-[#52595f] hover:text-[#171a1c]"
            }`}
          >
            Metric (m / cm)
          </button>
        </div>
      </div>

      {/* Step 1: Room Walls */}
      <div className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold uppercase tracking-wider text-[#171a1c]">
            1. Room Wall Dimensions ({unit === "imperial" ? "Feet" : "Meters"})
          </h3>
          <button
            type="button"
            onClick={addWall}
            className="rounded-full border border-[#d6cfc2] bg-[#faf8f4] px-3.5 py-1.5 text-xs font-semibold text-[#1b3b36] hover:border-[#1b3b36] cursor-pointer"
          >
            + Add Another Wall
          </button>
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {walls.map((w) => (
            <div
              key={w.id}
              className="rounded-2xl border border-[#e5dfd3] bg-[#faf8f4] p-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <input
                  type="text"
                  value={w.label}
                  onChange={(e) =>
                    setWalls((prev) =>
                      prev.map((x) => (x.id === w.id ? { ...x, label: e.target.value } : x))
                    )
                  }
                  className="w-full bg-transparent text-xs font-semibold text-[#171a1c] focus:outline-none"
                />
                {walls.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeWall(w.id)}
                    className="text-xs text-[#8c3f1d] hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                <label className="block text-[11px] text-[#52595f]">
                  Width ({unit === "imperial" ? "ft" : "m"})
                  <input
                    type="number"
                    min={0.5}
                    step={0.1}
                    value={w.width}
                    onChange={(e) =>
                      setWalls((prev) =>
                        prev.map((x) =>
                          x.id === w.id ? { ...x, width: Number(e.target.value) } : x
                        )
                      )
                    }
                    className="mt-1 w-full rounded-lg border border-[#d6cfc2] bg-white px-2.5 py-1.5 text-sm font-semibold text-[#171a1c]"
                  />
                </label>
                <label className="block text-[11px] text-[#52595f]">
                  Height ({unit === "imperial" ? "ft" : "m"})
                  <input
                    type="number"
                    min={0.5}
                    step={0.1}
                    value={w.height}
                    onChange={(e) =>
                      setWalls((prev) =>
                        prev.map((x) =>
                          x.id === w.id ? { ...x, height: Number(e.target.value) } : x
                        )
                      )
                    }
                    className="mt-1 w-full rounded-lg border border-[#d6cfc2] bg-white px-2.5 py-1.5 text-sm font-semibold text-[#171a1c]"
                  />
                </label>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="flex items-center justify-between rounded-xl border border-[#e5dfd3] bg-[#faf8f4] px-4 py-2.5 text-xs text-[#52595f]">
            <span>
              Doors &amp; Windows Deduction ({unit === "imperial" ? "sq ft" : "m²"})
            </span>
            <input
              type="number"
              min={0}
              step={1}
              value={deduction}
              onChange={(e) => setDeduction(Number(e.target.value))}
              className="w-24 rounded-lg border border-[#d6cfc2] bg-white px-2.5 py-1 text-right text-sm font-semibold text-[#171a1c]"
            />
          </label>
          <label className="flex items-center justify-between rounded-xl border border-[#e5dfd3] bg-[#faf8f4] px-4 py-2.5 text-xs text-[#52595f]">
            <span>Safety &amp; Mis-Cut Buffer (%)</span>
            <input
              type="number"
              min={0}
              max={35}
              step={5}
              value={bufferPct}
              onChange={(e) => setBufferPct(Number(e.target.value))}
              className="w-24 rounded-lg border border-[#d6cfc2] bg-white px-2.5 py-1 text-right text-sm font-semibold text-[#171a1c]"
            />
          </label>
        </div>
      </div>

      {/* Step 2: Two Designs Side-by-Side */}
      <div className="mt-7 grid gap-5 lg:grid-cols-2">
        {[
          { label: "A", spec: designA, setSpec: setDesignA, res: resA, isWin: winner?.side === "A" },
          { label: "B", spec: designB, setSpec: setDesignB, res: resB, isWin: winner?.side === "B" },
        ].map(({ label, spec, setSpec, res, isWin }) => (
          <div
            key={label}
            className={`rounded-2xl border p-5 transition-colors ${
              isWin
                ? "border-[#1b3b36] bg-[#f4f8f7]"
                : "border-[#e5dfd3] bg-[#faf8f4]"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <input
                type="text"
                value={spec.name}
                onChange={(e) => setSpec({ ...spec, name: e.target.value })}
                className="font-display w-full bg-transparent text-lg font-bold text-[#171a1c] focus:outline-none"
              />
              {isWin && (
                <span className="shrink-0 rounded-full bg-[#1b3b36] px-3 py-1 text-xs font-semibold text-white">
                  Lowest Room Cost
                </span>
              )}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <label className="block text-[11px] font-medium text-[#52595f]">
                Roll Width ({unit === "imperial" ? "in" : "cm"})
                <input
                  type="number"
                  min={1}
                  step={0.1}
                  value={spec.rollWidth}
                  onChange={(e) => setSpec({ ...spec, rollWidth: Number(e.target.value) })}
                  className="mt-1 w-full rounded-lg border border-[#d6cfc2] bg-white px-2.5 py-1.5 text-sm font-semibold text-[#171a1c]"
                />
              </label>
              <label className="block text-[11px] font-medium text-[#52595f]">
                Roll Length ({unit === "imperial" ? "ft" : "m"})
                <input
                  type="number"
                  min={1}
                  step={0.1}
                  value={spec.rollLength}
                  onChange={(e) => setSpec({ ...spec, rollLength: Number(e.target.value) })}
                  className="mt-1 w-full rounded-lg border border-[#d6cfc2] bg-white px-2.5 py-1.5 text-sm font-semibold text-[#171a1c]"
                />
              </label>
              <label className="block text-[11px] font-medium text-[#52595f]">
                Pattern Repeat ({unit === "imperial" ? "in" : "cm"})
                <input
                  type="number"
                  min={0}
                  step={0.5}
                  value={spec.patternRepeat}
                  onChange={(e) =>
                    setSpec({ ...spec, patternRepeat: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-lg border border-[#d6cfc2] bg-white px-2.5 py-1.5 text-sm font-semibold text-[#171a1c]"
                />
              </label>
              <label className="col-span-2 block text-[11px] font-medium text-[#52595f]">
                Pattern Match Type
                <select
                  value={spec.matchType}
                  onChange={(e) =>
                    setSpec({ ...spec, matchType: e.target.value as MatchType })
                  }
                  className="mt-1 w-full rounded-lg border border-[#d6cfc2] bg-white px-2.5 py-1.5 text-sm font-semibold text-[#171a1c]"
                >
                  <option value="free">Free / Random Match (0 repeat waste)</option>
                  <option value="straight">Straight Match</option>
                  <option value="half-drop">Half-Drop / Offset Match</option>
                </select>
              </label>
              <label className="block text-[11px] font-medium text-[#52595f]">
                Price / Roll ($)
                <input
                  type="number"
                  min={1}
                  step={1}
                  value={spec.pricePerRoll}
                  onChange={(e) =>
                    setSpec({ ...spec, pricePerRoll: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-lg border border-[#d6cfc2] bg-white px-2.5 py-1.5 text-sm font-semibold text-[#171a1c]"
                />
              </label>
            </div>

            {res.valid ? (
              <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-[#e5dfd3] pt-4 sm:grid-cols-4">
                <div>
                  <p className="text-[11px] text-[#52595f]">Rolls Needed</p>
                  <p className="font-display text-xl font-bold text-[#171a1c]">
                    {res.rollsNeeded}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#52595f]">Room Total</p>
                  <p className="font-display text-xl font-bold text-[#1b3b36]">
                    ${res.totalCost.toFixed(0)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#52595f]">Pattern Waste</p>
                  <p className="text-sm font-bold text-[#c55d2d]">
                    {res.wastePct.toFixed(1)}%
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#52595f]">Drops / Roll</p>
                  <p className="text-sm font-bold text-[#171a1c]">
                    {res.dropsPerRoll} ({res.totalStrips} strips)
                  </p>
                </div>
              </div>
            ) : (
              <p className="mt-4 text-xs font-semibold text-[#c55d2d]">{res.error}</p>
            )}
          </div>
        ))}
      </div>

      {/* Winner Banner */}
      {winner && resA.valid && resB.valid && (
        <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl bg-[#1b3b36] p-5 text-white sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#b7d6cf]">
              Full-Room Cost Verdict
            </p>
            <p className="font-display mt-1 text-xl font-bold">
              {winner.side === "tie"
                ? `Both designs cost the exact same ($${resA.totalCost.toFixed(0)}) for this room.`
                : `${
                    winner.side === "A" ? designA.name : designB.name
                  } saves you $${winner.diff.toFixed(0)} across the full room!`}
            </p>
            {winner.trap && (
              <p className="mt-1 text-xs text-[#e5efe9]">
                Notice the Pattern-Waste Trap: the higher per-roll price actually costs less
                overall because wider/longer rolls and tighter pattern alignment cut wasted
                drops.
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() =>
              triggerOpenChat(
                `Compare ${designA.name} (${resA.rollsNeeded} rolls, $${resA.totalCost}) vs ${designB.name} (${resB.rollsNeeded} rolls, $${resB.totalCost}). Which tools do I need?`
              )
            }
            className="shrink-0 rounded-full bg-[#c55d2d] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#a84b20] transition-colors cursor-pointer"
          >
            Ask AI About This Comparison →
          </button>
        </div>
      )}
    </section>
  );
}
