/**
 * Regulating an instrument the way Welte's booklet has a technician do it: run
 * the Skalarolle, read the bellows against the marker tones, and turn the screw
 * each control names until every control passes.
 *
 * Only what a screw or a bore sets is turned. Welte names five of them on the
 * T-100, and they are six of the model's constants:
 *
 * | constant | part | Welte's name | control |
 * | --- | --- | --- | --- |
 * | `crescendoRate` | throttle 98 | Crescendo-F | §3 |
 * | `releaseRate` | bore 100 | Crescendo-P | §3 |
 * | `sforzandoRate` | throttle 99 | Forzando-F | §4 |
 * | `sforzandoAssistRate` | throttle 96 | Forzando-P | §4, Hagmann's 2b |
 * | `membraneFillMs`, `tripThreshold` | bore 20 | Entziehungsloch of the Forzando-F membrane | §6 |
 *
 * Bore 20 is two constants because a bleed hole does two things to the
 * membrane chamber the model keeps apart: it slows the charging and it raises
 * the charge the membrane needs before the valve lifts. Together they are what
 * lets one bore cut a short punch's step without cutting a long punch's, which
 * is what §6 trims against §4 ("Man überzeuge sich, daß die Veränderung dieses
 * Entziehungsloches die 4. Kontrolle nicht verändert hat"), and what lets
 * Hagmann's 4b ask that six still shorter punches move nothing at all. The
 * relay has one trip for both its sforzando valves, so turning it moves the
 * cancelling valve's trip too; the search carries that, and nothing on the
 * Licensee roll checks it.
 *
 * Everything else stays where the instrument it starts from has it: the flow
 * exponent, the asymptotes, the hook, the inertia and rebound, and the relay's
 * other valve constants. Those are the shape of a movement, and a screw
 * changes how fast a movement runs, not its shape. Welte's third Forzando-P
 * movement trims bore 29 as well (`assistFillMs`, `valveTailMs`), but the
 * Licensee roll does not carry it, so they are not turned.
 *
 * A requirement is either a **target**, where Welte names a screw for both
 * directions ("ist sie zu langsam … ist sie zu schnell"), or a **bound**, where he
 * names one direction only ("kehrt der Nuancierbalg zwischen jeder Bewegung
 * nicht in seine Ruhelage zurück"). The search minimises the targets' misses
 * and any bound's violation, each in units of its tolerance, plus a small pull
 * towards the starting constants, so that a screw no requirement constrains
 * stays where it was rather than wandering. Throttle 96 is such a screw: the
 * roll bounds it from one side only (2b, §4, §5), and none of those bounds
 * bites, so it moves only as far as the others drag it.
 */

import type { Half, Parameters } from "../core/types.ts";
import {
  crescendoControl,
  fortePianoControl,
  mezzofortePianoControl,
  REST,
  sforzandoControl,
  sixStepsControl,
  collapsedControl,
} from "./controls.ts";
import { pneumaticModel } from "./model.ts";
import type { RunOptions } from "./skalarolle.ts";

/** The constants a screw or a bore sets, with the part Hagmann's Anhang 13 numbers and Welte's name for it. */
export const SCREWS = {
  crescendoRate: "throttle 98, Crescendo-F",
  releaseRate: "bore 100, Crescendo-P",
  sforzandoRate: "throttle 99, Forzando-F",
  sforzandoAssistRate: "throttle 96, Forzando-P",
  membraneFillMs: "bore 20, the Entziehungsloch of the Forzando-F membrane, as it slows the charging",
  tripThreshold: "bore 20, the same, as it raises the charge the membrane needs",
} as const;

export type Screw = keyof typeof SCREWS;

export type Requirement = {
  /** The control, by the booklet's section or Hagmann's number. */
  readonly control: string;
  /** What it asks, in a few words. */
  readonly asks: string;
  /** What the instrument does. */
  readonly value: number;
  /** A target, or one or both bounds. */
  readonly target?: number;
  readonly atMost?: number;
  readonly atLeast?: number;
  /** How far from a target still passes, and the unit a miss is counted in. */
  readonly tolerance: number;
};

/** By how many tolerances a requirement is missed: signed for a target, the violation for a bound. */
export function missOf(requirement: Requirement): number {
  const { value, target, atMost, atLeast, tolerance } = requirement;
  if (target !== undefined) return (value - target) / tolerance;
  if (atMost !== undefined && value > atMost) return (value - atMost) / tolerance;
  if (atLeast !== undefined && value < atLeast) return (value - atLeast) / tolerance;
  return 0;
}

export const passes = (requirement: Requirement): boolean => Math.abs(missOf(requirement)) <= 1;

/** A time Welte marks with a tone that the bellows never met stands in as this late, plus a second per tenth it fell short. */
const NEVER = 2;

/** Every requirement of the Skalarolle that the model can be held to, for one half. */
export function requirements(params: Parameters, half: Half, options: RunOptions = {}): Requirement[] {
  const crescendo = crescendoControl(params, half, options);
  const movements = sforzandoControl(params, half, options);
  const steps = sixStepsControl(params, half, { ...options, pressed: false });
  const mezzoforte = mezzofortePianoControl(params, half, options);
  const fortePiano = fortePianoControl(params, half, options);
  const collapsed = collapsedControl(params, half, options);
  const rest = (params.piano ?? 0) + REST;
  const peaks = movements.map((movement) => movement.peak);

  return [
    {
      control: "§3 Crescendo-F",
      asks: "the pin just touches the hook when c3 sounds (s after it)",
      value: crescendo.touch ?? NEVER + 10 * crescendo.shortAtTone,
      target: 0,
      tolerance: 0.02,
    },
    {
      control: "§3 Crescendo-P",
      asks: "back at rest when C sounds (s after it)",
      value: crescendo.rest ?? NEVER + 10 * crescendo.aboveRestAtTone,
      target: 0,
      tolerance: 0.02,
    },
    {
      control: "§4 Forzando-F",
      asks: "each movement comes to the hook's height (mean of the four, against it)",
      value: peaks.reduce((sum, peak) => sum + peak, 0) / peaks.length,
      target: 0,
      tolerance: 0.02,
    },
    ...movements.map((movement, index) => ({
      control: "§4 Forzando-F",
      asks: `movement ${index + 1} near the hook's height, as unequally as the Licensee punched them`,
      value: movement.peak,
      atLeast: -0.15,
      atMost: 0.15,
      tolerance: 0.02,
    })),
    ...movements.map((movement, index) => ({
      control: "§4 Forzando-P",
      asks: `back at rest after movement ${index + 1} (against rest)`,
      value: movement.settled,
      atMost: 0,
      tolerance: 0.005,
    })),
    {
      control: "§6",
      asks: "the sixth short forzando just touches the hook (its height against the hook, the hook withdrawn)",
      value: steps[5]!,
      target: 0,
      tolerance: 0.01,
    },
    {
      control: "§6",
      asks: "the fifth does not",
      value: steps[4]!,
      atMost: -0.02,
      tolerance: 0.01,
    },
    ...mezzoforte.map((run, index) => ({
      control: "Hagmann 2b",
      asks: `piano by the second tone of run ${index + 1} (against rest)`,
      value: run.second,
      atMost: 0,
      tolerance: 0.005,
    })),
    {
      control: "§5",
      asks: "the first tone fortissimo",
      value: fortePiano[0]!,
      atLeast: 0.95,
      tolerance: 0.01,
    },
    ...[2, 3].map((tone) => ({
      control: "§5",
      asks: `tone ${tone + 1} pianissimo`,
      value: fortePiano[tone]!,
      atMost: rest,
      tolerance: 0.005,
    })),
    {
      control: "Hagmann 6b",
      asks: "every short forzando brings the closed bellows back to forte",
      value: Math.min(...collapsed.peaks),
      atLeast: 0.97,
      tolerance: 0.01,
    },
  ];
}

export type RegulateOptions = RunOptions & {
  /** Which constants to turn; all five by default. */
  readonly screws?: readonly Screw[];
  /** Weight of the pull towards the starting constants, per squared natural log. */
  readonly pull?: number;
  /** Most evaluations per search. */
  readonly evaluations?: number;
  /** Further requirements to hold the instrument to, beside the Skalarolle's. */
  readonly also?: (params: Parameters, half: Half) => Requirement[];
};

export type Regulated = {
  readonly params: Parameters;
  readonly requirements: readonly Requirement[];
  /** Summed squared misses at the end, without the pull. */
  readonly shortfall: number;
  readonly evaluations: number;
};

/** Where else the bore-20 pair is tried from: a slow chamber with a low trip, a fast one with a high trip, and between. */
const BORE_20_STARTS = [
  { membraneFillMs: 30, tripThreshold: 0.1 },
  { membraneFillMs: 10, tripThreshold: 0.4 },
  { membraneFillMs: 60, tripThreshold: 0.3 },
];

const BOUNDS = new Map(pneumaticModel.spec.map((entry) => [entry.name, [entry.lower, entry.upper] as const]));

const shortfallOf = (list: readonly Requirement[]): number =>
  list.reduce((sum, requirement) => sum + missOf(requirement) ** 2, 0);

/**
 * Turns the screws of `over` until the Skalarolle's requirements are met as
 * nearly as they can be. The search runs in the logarithm of each constant,
 * since a screw changes a conductance by a factor and not by an amount.
 */
export function regulate(over: Parameters, half: Half, options: RegulateOptions = {}): Regulated {
  const screws = options.screws ?? (Object.keys(SCREWS) as Screw[]);
  const pull = options.pull ?? 0.01;
  const budget = options.evaluations ?? 1500;
  const start = screws.map((name) => Math.log(Math.max(over[name]!, 1e-6)));

  const paramsAt = (logs: readonly number[]): Parameters =>
    Object.fromEntries([
      ...Object.entries(over),
      ...screws.map((name, index) => {
        const [lower, upper] = BOUNDS.get(name) ?? [0, Number.POSITIVE_INFINITY];
        return [name, Math.min(Math.max(Math.exp(logs[index]!), Math.max(lower, 1e-6)), upper)];
      }),
    ]);

  const listed = (params: Parameters): Requirement[] => [
    ...requirements(params, half, options),
    ...(options.also?.(params, half) ?? []),
  ];

  let evaluations = 0;
  const cost = (logs: readonly number[]): number => {
    evaluations += 1;
    const pulled = logs.reduce((sum, log, index) => sum + (log - start[index]!) ** 2, 0);
    return shortfallOf(listed(paramsAt(logs))) + pull * pulled;
  };

  // A valve's threshold makes the landscape flat in places and stepped in
  // others, so the search starts from the instrument itself and from a few
  // settings of the bore-20 pair, and polishes the best of them.
  const starts = [start, ...BORE_20_STARTS.flatMap((setting) => {
    if (!screws.includes("membraneFillMs") || !screws.includes("tripThreshold")) return [];
    return [screws.map((name, index) => (name in setting ? Math.log(setting[name as keyof typeof setting]) : start[index]!))];
  })];
  let best = starts
    .map((point) => nelderMead(cost, point, 0.5, budget))
    .reduce((a, b) => (cost(a) <= cost(b) ? a : b));
  for (let round = 0; round < 2; round += 1) best = nelderMead(cost, best, 0.2 / (round + 1), budget);

  const params = paramsAt(best);
  const list = listed(params);
  return { params, requirements: list, shortfall: shortfallOf(list), evaluations };
}

/** The downhill simplex, in its textbook form, with a fresh simplex of `step` around `start`. */
function nelderMead(cost: (x: readonly number[]) => number, start: readonly number[], step: number, budget: number): number[] {
  const n = start.length;
  let simplex = [start, ...start.map((_, i) => start.map((value, j) => (i === j ? value + step : value)))].map(
    (point) => ({ point: [...point], value: cost(point) }),
  );
  const mix = (a: readonly number[], b: readonly number[], t: number): number[] => a.map((value, i) => value + t * (b[i]! - value));

  for (let used = n + 1; used < budget; ) {
    simplex.sort((a, b) => a.value - b.value);
    const bestValue = simplex[0]!.value;
    const worst = simplex[n]!;
    if (worst.value - bestValue < 1e-10 * (1 + Math.abs(bestValue))) break;

    const centroid = start.map((_, i) => simplex.slice(0, n).reduce((sum, vertex) => sum + vertex.point[i]!, 0) / n);
    const reflected = mix(centroid, worst.point, -1);
    const reflectedValue = cost(reflected);
    used += 1;

    if (reflectedValue < bestValue) {
      const expanded = mix(centroid, worst.point, -2);
      const expandedValue = cost(expanded);
      used += 1;
      simplex[n] = expandedValue < reflectedValue ? { point: expanded, value: expandedValue } : { point: reflected, value: reflectedValue };
    } else if (reflectedValue < simplex[n - 1]!.value) {
      simplex[n] = { point: reflected, value: reflectedValue };
    } else {
      const outside = reflectedValue < worst.value;
      const contracted = mix(centroid, outside ? reflected : worst.point, 0.5);
      const contractedValue = cost(contracted);
      used += 1;
      if (contractedValue < Math.min(worst.value, reflectedValue)) {
        simplex[n] = { point: contracted, value: contractedValue };
      } else {
        const anchor = simplex[0]!.point;
        simplex = simplex.map((vertex, index) => {
          if (index === 0) return vertex;
          const point = mix(anchor, vertex.point, 0.5);
          return { point, value: cost(point) };
        });
        used += n;
      }
    }
  }
  simplex.sort((a, b) => a.value - b.value);
  return simplex[0]!.point;
}
