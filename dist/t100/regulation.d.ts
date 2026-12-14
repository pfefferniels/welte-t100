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
import type { RunOptions } from "./skalarolle.ts";
/** The constants a screw or a bore sets, with the part Hagmann's Anhang 13 numbers and Welte's name for it. */
export declare const SCREWS: {
    readonly crescendoRate: "throttle 98, Crescendo-F";
    readonly releaseRate: "bore 100, Crescendo-P";
    readonly sforzandoRate: "throttle 99, Forzando-F";
    readonly sforzandoAssistRate: "throttle 96, Forzando-P";
    readonly membraneFillMs: "bore 20, the Entziehungsloch of the Forzando-F membrane, as it slows the charging";
    readonly tripThreshold: "bore 20, the same, as it raises the charge the membrane needs";
};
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
export declare function missOf(requirement: Requirement): number;
export declare const passes: (requirement: Requirement) => boolean;
/** Every requirement of the Skalarolle that the model can be held to, for one half. */
export declare function requirements(params: Parameters, half: Half, options?: RunOptions): Requirement[];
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
/**
 * Turns the screws of `over` until the Skalarolle's requirements are met as
 * nearly as they can be. The search runs in the logarithm of each constant,
 * since a screw changes a conductance by a factor and not by an amount.
 */
export declare function regulate(over: Parameters, half: Half, options?: RegulateOptions): Regulated;
