/**
 * What a technician reads off the Nuancierbalg while the Skalarolle plays: one
 * function per control, each returning the quantities its requirement is
 * stated in, so that a test can say whether a set of constants passes and a fit
 * can say by how much it misses.
 *
 * Two places on the bellows carry every requirement. **Rest** is the open rail,
 * which the bellows reaches in finite time because both halves' release target
 * lies beyond it. **The hook** is where the pin of the Nuancierbalg touches the
 * Mezzoforte hook coming up from below, which in the model is the rising rest of
 * `core/stop.ts`, half the pin's thickness above `mezzoforte`. Welte states
 * every mezzoforte requirement as that touch — "daß sein Stift ihn gerade
 * berührt" (booklet §3), "bei der sechsten muß der Stift des Nuancierbalges den
 * Mezzoforte-Haken gerade berühren" (§6) — and the four forzando movements of §4
 * as coming "gerade in Höhe des Mezzoforte-Hakens", which is the same height
 * with the hook withdrawn.
 *
 * Times are seconds of paper at the roll's own speed, after (+) or before (−)
 * the tone that marks them; levels are the bellows' own scale, which for every
 * shipped instrument is its travel.
 */

import { MF_THICKNESS } from "../core/stop.ts";
import type { Half, Parameters } from "../core/types.ts";
import {
  onHalf,
  placesOf,
  runSection,
  SKALAROLLE,
  withHoles,
  type Run,
  type RunOptions,
  type Section,
} from "./skalarolle.ts";

/** Within this of the open rail the bellows is at rest. */
export const REST = 0.005;

/** Within this of the hook's face the pin touches it. */
export const TOUCH = 0.005;

/** The height at which the pin touches the hook from below. */
export const hookOf = (params: Parameters): number => (params.mezzoforte ?? 0.5) + MF_THICKNESS / 2;

const restOf = (params: Parameters): number => (params.piano ?? 0) + REST;

/** The first of a section's places for a control, which every section has. */
const firstOf = (section: Section, control: "crescendo" | "sforzando" | "mezzoforte", action: "on" | "off"): number =>
  placesOf(section, control, action)[0]!;

export type CrescendoReading = {
  /** When the pin touched the hook, against c3; undefined if it never did before the crescendo was cancelled. */
  readonly touch: number | undefined;
  /** How far short of the hook it stood when c3 sounded. */
  readonly shortAtTone: number;
  /** When the bellows was back at rest, against C; undefined if it was not by the end of the section. */
  readonly rest: number | undefined;
  /** How far above rest it stood when C sounded. */
  readonly aboveRestAtTone: number;
};

/** Booklet §3: the slow crescendo to the hook against c3, and the slow decrescendo back to rest against C. */
export function crescendoControl(params: Parameters, half: Half, options?: RunOptions): CrescendoReading {
  const section = SKALAROLLE.crescendo[half];
  const run = runSection(section, params, options);
  const on = firstOf(section, "crescendo", "on");
  const off = firstOf(section, "crescendo", "off");
  const [c3, c] = section.tones as readonly [number, number];
  const hook = hookOf(params);
  const rest = restOf(params);

  const touched = run.firstWhere(on, off, (level) => level >= hook - TOUCH);
  const rested = run.firstWhere(off, section.toMm, (level) => level <= rest);
  return {
    touch: touched === undefined ? undefined : run.secondsBetween(c3, touched),
    shortAtTone: hook - run.levelAt(c3),
    rest: rested === undefined ? undefined : run.secondsBetween(c, rested),
    aboveRestAtTone: run.levelAt(c) - rest,
  };
}

export type MovementReading = {
  /** The highest the bellows came, against the hook. */
  readonly peak: number;
  /** Seconds from leaving rest to the peak, and from the peak back to rest. */
  readonly rise: number;
  readonly fall: number | undefined;
  /** The lowest it fell before the next movement, against rest. */
  readonly settled: number;
};

function movements(run: Run, params: Parameters): MovementReading[] {
  const section = run.section;
  const ons = placesOf(section, "sforzando", "on");
  const offs = placesOf(section, "sforzando", "off");
  const hook = hookOf(params);
  const rest = restOf(params);
  return ons.map((on, index) => {
    const next = ons[index + 1] ?? section.toMm;
    const off = offs.find((place) => place > on) ?? next;
    const peakAt = run.peakAt(on, next);
    const left = run.firstWhere(on - 5, peakAt, (level) => level > rest) ?? on;
    const back = run.firstWhere(peakAt, next, (level) => level <= rest);
    return {
      peak: run.levelAt(peakAt) - hook,
      rise: run.secondsBetween(left, peakAt),
      fall: back === undefined ? undefined : run.secondsBetween(peakAt, back),
      settled: run.lowest(off, next) - rest,
    };
  });
}

/** Booklet §4, Forzando-Forte: each of the four movements up to the hook's height and back to rest. */
export function sforzandoControl(params: Parameters, half: Half, options?: RunOptions): MovementReading[] {
  return movements(runSection(SKALAROLLE.sforzando[half], params, options), params);
}

/** Licensee test 6: the same with punches about twice as long. */
export function longSforzandoControl(params: Parameters, half: Half, options?: RunOptions): MovementReading[] {
  return movements(runSection(SKALAROLLE.longSforzando[half], params, options), params);
}

export type StepsOptions = RunOptions & {
  /**
   * Whether the mezzoforte bellows is held down by hand, as §6 has the
   * technician do; without it the hook is withdrawn and a step may pass it.
   */
  readonly pressed?: boolean;
  /** Read the bass's own five punches rather than the treble's six. */
  readonly asPunched?: boolean;
};

/**
 * Booklet §6: the height each short forzando punch brings the bellows to,
 * against the hook. Both halves run the treble's six punches unless
 * `asPunched` asks for the bass's five.
 */
export function sixStepsControl(params: Parameters, half: Half, options: StepsOptions = {}): number[] {
  const own = SKALAROLLE.sixSteps[half];
  const punched = options.asPunched ? own : onHalf(SKALAROLLE.sixSteps.treble, half);
  const section = options.pressed === false ? punched : withHoles(punched, [["mezzoforte", "on", punched.fromMm + 2, 3]]);
  const run = runSection(section, params, options);
  const ons = placesOf(section, "sforzando", "on");
  const off = firstOf(section, "sforzando", "off");
  const hook = hookOf(params);
  return ons.map((on, index) => run.highest(on, ons[index + 1] ?? off) - hook);
}

/** The number of the punch at which the pin first touches the hook, or undefined if none does. */
export function stepsToHook(steps: readonly number[]): number | undefined {
  const index = steps.findIndex((step) => step >= -TOUCH);
  return index < 0 ? undefined : index + 1;
}

export type MezzofortePianoReading = {
  /** At the first tone, against the hook. */
  readonly first: number;
  /** At the second and third, against rest. */
  readonly second: number;
  readonly third: number;
};

/** Hagmann's 2b: mezzoforte at the first tone of each run, piano by the second. */
export function mezzofortePianoControl(params: Parameters, half: Half, options?: RunOptions): MezzofortePianoReading[] {
  const section = SKALAROLLE.mezzofortePiano[half];
  const run = runSection(section, params, options);
  const hook = hookOf(params);
  const rest = restOf(params);
  return [0, 3].map((first) => {
    const [a, b, c] = section.tones.slice(first, first + 3) as [number, number, number];
    return { first: run.levelAt(a) - hook, second: run.levelAt(b) - rest, third: run.levelAt(c) - rest };
  });
}

/** Booklet §5: the bellows at each of the four tones, on its own scale. */
export function fortePianoControl(params: Parameters, half: Half, options?: RunOptions): number[] {
  const section = SKALAROLLE.fortePiano[half];
  const run = runSection(section, params, options);
  return section.tones.map((tone) => run.levelAt(tone));
}

export type CollapsedReading = {
  /** Where the long punch has brought the bellows when the first short one arrives. */
  readonly held: number;
  /** The highest after each short punch and the lowest before the next. */
  readonly peaks: readonly number[];
  readonly dips: readonly number[];
  /** Seconds from the cancel to rest. */
  readonly toRest: number | undefined;
};

/** Hagmann's 6b, Licensee 12: five short forzando punches with the bellows closed. */
export function collapsedControl(params: Parameters, half: Half, options?: RunOptions): CollapsedReading {
  const section = SKALAROLLE.collapsed[half];
  const run = runSection(section, params, options);
  // The long punch is a chain of four holes; the five that follow it are the control.
  const short = placesOf(section, "sforzando", "on").slice(-5);
  const off = firstOf(section, "sforzando", "off");
  const rested = run.firstWhere(off, section.toMm, (level) => level <= restOf(params));
  return {
    held: run.levelAt(short[0]!),
    peaks: short.map((on, index) => run.highest(on, short[index + 1] ?? off)),
    dips: short.map((on, index) => run.lowest(run.peakAt(on, short[index + 1] ?? off), short[index + 1] ?? off)),
    toRest: rested === undefined ? undefined : run.secondsBetween(off, rested),
  };
}

export type RepetitionReading = { readonly low: number; readonly high: number; readonly mean: number };

/** Licensee 11: the band the bellows moves in once the quick pairs have got it going, from the fourth pair on. */
export function repetitionControl(params: Parameters, half: Half, options?: RunOptions): RepetitionReading {
  const section = SKALAROLLE.repetition[half];
  const run = runSection(section, params, options);
  const ons = placesOf(section, "sforzando", "on");
  const from = ons[3]!;
  const to = ons.at(-1)!;
  const values = run.span(from, to);
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  return { low: run.lowest(from, to), high: run.highest(from, to), mean };
}

export type ReleaseReading = {
  /** Seconds from the set to the pin touching the hook. */
  readonly touch: number | undefined;
  /** Where it stood when the mezzoforte was released, against the hook. */
  readonly held: number;
  /** How far it rose in the half second after the release. */
  readonly risen: number;
};

/** Booklet §7 and Hagmann's 7: held at the hook, then released. */
export function mezzoforteReleaseControl(params: Parameters, half: Half, options?: RunOptions): ReleaseReading {
  const section = SKALAROLLE.mezzoforteRelease[half];
  const run = runSection(section, params, options);
  const on = firstOf(section, "mezzoforte", "on");
  const released = firstOf(section, "mezzoforte", "off");
  const hook = hookOf(params);
  const touched = run.firstWhere(on, released, (level) => level >= hook - TOUCH);
  return {
    touch: touched === undefined ? undefined : run.secondsBetween(on, touched),
    held: run.levelAt(released) - hook,
    risen: run.levelAt(released + 0.5 * run.speed) - run.levelAt(released),
  };
}
