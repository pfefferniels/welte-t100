/**
 * The instruments a playback can run on.
 *
 * Six rolls carry drawn expression lines, and each was drawn by an instrument as
 * it was set on that day. Fitted separately, the six settings do not transfer to
 * one another's lines, so a caller chooses rather than inherits: the consensus,
 * one instrument fitted to all six lines at once; a preset, the setting that drew
 * one particular roll, named by the roll's Welte number because nothing in the
 * six rolls lets a year or a performer predict the setting; or explicit
 * parameters, over either.
 *
 * Every set is in bellows travel, the rails at 0 and 1 and the terms that
 * describe the drawing apparatus switched off, so that the sets are comparable
 * and apply to any roll. `onPrintedScale` puts one onto a roll whose rails sit
 * elsewhere. The provenance beside each set says what it was fitted to and how
 * well, and the caveats a roll's trace carries.
 *
 * None of the fitted sets is a regulated instrument as Welte would have
 * delivered it: the drawing instruments were out of regulation, and run through
 * Welte's own Skalarolle the consensus misses its controls by up to three
 * quarters of a second. The **regulated** instrument is that: the consensus with
 * the six constants Welte's screws and bores set turned until the Skalarolle's
 * controls pass, and everything else, the shape of every movement, kept. It is
 * its own kind, `RegulatedInstrument`, because it answers a different question
 * from the fitted ones — not what an instrument did, but what Welte's regulation
 * asked of it — and its `regulation` says which roll it was regulated to and how
 * each requirement is met, where a fitted instrument's `provenance` says what it
 * was fitted to. `regulation.ts` holds the procedure and `scripts/regulate.ts`
 * reruns it.
 */

import { CONSENSUS_DATA, PRESET_DATA } from "./instruments.data.ts";
import { REGULATED_DATA } from "./regulated.data.ts";
import type { HalfProvenance } from "../core/provenance.ts";
import type { Half } from "../core/types.ts";
import type { Parameters } from "../core/types.ts";
import type { Requirement } from "./regulation.ts";

export type { HalfProvenance };

export type Provenance = {
  readonly druid?: string;
  readonly performer?: string;
  readonly title?: string;
  /** Which tracing round the fit was made on. */
  readonly traces: string;
  readonly seeds: number;
  /** Summed held-out RMSE difference between the seed runs: the error bar on the search. */
  readonly seedSpread?: number;
  readonly bass: HalfProvenance;
  readonly treble: HalfProvenance;
  /** For the consensus: the presets it was fitted across, and its held-out score on each. */
  readonly pooled?: Readonly<Record<string, Record<Half, number>>>;
  readonly note?: string;
};

export type Instrument = {
  readonly name: string;
  readonly bass: Parameters;
  readonly treble: Parameters;
  readonly provenance: Provenance;
};

/** What a regulated instrument rests on, in place of a fit's provenance. */
export type Regulation = {
  /** The fitted instrument whose shapes it keeps. */
  readonly over: "consensus";
  /** The roll whose controls it was regulated to. */
  readonly roll: string;
  /** The paper speed the controls were run at, in mm/s. */
  readonly speed: number;
  /** Every constant a screw or bore sets, per half: where the instrument it starts from has it, and where it was turned to. */
  readonly screws: Readonly<Record<Half, Readonly<Record<string, { readonly from: number; readonly to: number }>>>>;
  /** Every requirement, as the regulated constants meet it. */
  readonly requirements: Readonly<Record<Half, readonly Requirement[]>>;
  /** Summed squared misses, in tolerances. */
  readonly shortfall: Readonly<Record<Half, number>>;
  readonly note?: string;
};

export type RegulatedInstrument = {
  readonly name: string;
  readonly bass: Parameters;
  readonly treble: Parameters;
  readonly regulation: Regulation;
};

export type RollNumber = keyof typeof PRESET_DATA;

export const PRESETS: Readonly<Record<RollNumber, Instrument>> = PRESET_DATA;
export const CONSENSUS: Instrument = CONSENSUS_DATA;
export const REGULATED: RegulatedInstrument = REGULATED_DATA;

export type InstrumentChoice =
  | "consensus"
  | "regulated"
  | { readonly preset: RollNumber }
  | { readonly parameters: Parameters; readonly over?: "consensus" | "regulated" | RollNumber };

export function instrumentOf(choice: "regulated"): RegulatedInstrument;
export function instrumentOf(choice: "consensus" | RollNumber): Instrument;
export function instrumentOf(choice: "consensus" | "regulated" | RollNumber): Instrument | RegulatedInstrument;
export function instrumentOf(choice: "consensus" | "regulated" | RollNumber): Instrument | RegulatedInstrument {
  if (choice === "regulated") return REGULATED;
  return choice === "consensus" ? CONSENSUS : PRESETS[choice];
}

/** The constants one keyboard half runs on, in bellows travel. */
export function instrumentParameters(half: Half, choice: InstrumentChoice = "consensus"): Parameters {
  if (choice === "consensus" || choice === "regulated") return instrumentOf(choice)[half];
  if ("preset" in choice) return PRESETS[choice.preset][half];
  return { ...instrumentOf(choice.over ?? "consensus")[half], ...choice.parameters };
}
