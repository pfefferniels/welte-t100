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
import type { Half, Parameters } from "../core/types.ts";
import { type RunOptions } from "./skalarolle.ts";
/** Within this of the open rail the bellows is at rest. */
export declare const REST = 0.005;
/** Within this of the hook's face the pin touches it. */
export declare const TOUCH = 0.005;
/** The height at which the pin touches the hook from below. */
export declare const hookOf: (params: Parameters) => number;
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
export declare function crescendoControl(params: Parameters, half: Half, options?: RunOptions): CrescendoReading;
export type MovementReading = {
    /** The highest the bellows came, against the hook. */
    readonly peak: number;
    /** Seconds from leaving rest to the peak, and from the peak back to rest. */
    readonly rise: number;
    readonly fall: number | undefined;
    /** The lowest it fell before the next movement, against rest. */
    readonly settled: number;
};
/** Booklet §4, Forzando-Forte: each of the four movements up to the hook's height and back to rest. */
export declare function sforzandoControl(params: Parameters, half: Half, options?: RunOptions): MovementReading[];
/** Licensee test 6: the same with punches about twice as long. */
export declare function longSforzandoControl(params: Parameters, half: Half, options?: RunOptions): MovementReading[];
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
export declare function sixStepsControl(params: Parameters, half: Half, options?: StepsOptions): number[];
/** The number of the punch at which the pin first touches the hook, or undefined if none does. */
export declare function stepsToHook(steps: readonly number[]): number | undefined;
export type MezzofortePianoReading = {
    /** At the first tone, against the hook. */
    readonly first: number;
    /** At the second and third, against rest. */
    readonly second: number;
    readonly third: number;
};
/** Hagmann's 2b: mezzoforte at the first tone of each run, piano by the second. */
export declare function mezzofortePianoControl(params: Parameters, half: Half, options?: RunOptions): MezzofortePianoReading[];
/** Booklet §5: the bellows at each of the four tones, on its own scale. */
export declare function fortePianoControl(params: Parameters, half: Half, options?: RunOptions): number[];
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
export declare function collapsedControl(params: Parameters, half: Half, options?: RunOptions): CollapsedReading;
export type RepetitionReading = {
    readonly low: number;
    readonly high: number;
    readonly mean: number;
};
/** Licensee 11: the band the bellows moves in once the quick pairs have got it going, from the fourth pair on. */
export declare function repetitionControl(params: Parameters, half: Half, options?: RunOptions): RepetitionReading;
export type ReleaseReading = {
    /** Seconds from the set to the pin touching the hook. */
    readonly touch: number | undefined;
    /** Where it stood when the mezzoforte was released, against the hook. */
    readonly held: number;
    /** How far it rose in the half second after the release. */
    readonly risen: number;
};
/** Booklet §7 and Hagmann's 7: held at the hook, then released. */
export declare function mezzoforteReleaseControl(params: Parameters, half: Half, options?: RunOptions): ReleaseReading;
