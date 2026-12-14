/**
 * Welte's Skalarolle T 100 as a fixture: the punches and control tones of the
 * regulation controls of a red Welte, so that any set of constants can be run
 * through them the way a technician runs an instrument through the roll.
 *
 * Every control of the Skalarolle states a time as a distance on the paper: a
 * movement of the Nuancierbalg must be complete when a marker tone sounds, or
 * must arrive at the Mezzoforte hook in a given number of punches. Welte's
 * booklet ("Beschreibung der verschiedenen Funktionen der Welte-Mignon-Skala-
 * Rolle 100", pp. 1, 4–15 surviving) gives the requirement and the screw that
 * trims it, Hagmann's Anhang 12 (pp. 180–185) the same for both the Monteur- and
 * the Besitzer-Rolle. Neither prints a duration, and `docs/sources.md` §11 lists
 * "any duration in seconds for a nuancing movement of a regulated T-100" among
 * what no source gives. The roll is where the durations are.
 *
 * **No scan of a red Skalarolle carries them.** Stanford's red test roll (Condon
 * Collection, Craig Sapp's `redwelte-test_roll`) is a Monteur-Rolle "modified" and
 * captioned "This roll cannot be used to adjust the Mignon expression
 * mechanism": it carries control 1, the silent function check, control 2a and
 * the rewind, and is cut before control 3. What survives is the same roll laid
 * out for the Welte-Mignon (Licensee), Sapp's `licensee-welte_mignon_test_roll`
 * from the same collection, with its one-page instruction sheet. The sheet's
 * tests 4 to 13 are Welte's controls in Welte's order, and the punches here are
 * read off Sapp's hole analysis of that scan (10 January 2018, 300.25 rows per
 * inch, tracks assigned by fitting the 33.471 px hole separation).
 *
 * | here | Licensee sheet | booklet | Hagmann (Monteur / Besitzer) |
 * | --- | --- | --- | --- |
 * | `crescendo` | 4 up, 4 down | §3 | 3 / 3 |
 * | `sforzando` | 5 | §4, Forzando-Forte | 4a / 4a |
 * | `longSforzando` | 6 | (§4) | – |
 * | `fortePiano` | 7 | §5 | 5 / 5 |
 * | `mezzofortePiano` | 8 | – | 2b / – |
 * | `sixSteps` | 10 | §6 | 4b / 6 |
 * | `repetition` | 11 | – | (6c) |
 * | `collapsed` | 12 | – | 6b |
 * | `mezzoforteRelease` | 13 | §7 | 7 / 7 |
 *
 * Positions are millimetres of Licensee paper from the leading edge of the
 * roll's first hole, and lengths are the lengths of the ink. A control tone is
 * the onset of its hole.
 *
 * **The clock.** The roll states its own: test 3-A, "With tempo set at 80, one
 * minute should elapse between notes X and X", and the two X are printed at the
 * c3 that sounds with 1C (718.1 mm) and at the control tone ending the scale
 * (2958.0 mm, a hole taped over beside it). That is 2239.9 mm a minute, or
 * 37.33 mm/s, and it agrees within half a percent with Welte's own norm for the
 * red roll, 1462.7 mm in 30 s on the Stanford copy, carried over at the 0.77 to
 * which Licensee re-cuts are laid out (2.252 m/min against 2.240). So the
 * Licensee test roll keeps the red roll's time at its own tempo, and the
 * controls are run at that speed, constant, for the same reason as the T-98's
 * synthetic roll: each control states a relation within a few hundred mm of
 * paper, over which the spool's acceleration is a fraction of a percent. Welte's
 * norm applied to the Licensee's own scale instead (1C to c1, 1025.5 mm, in
 * 30 s) would run it 8.4 % slower; the scale itself was laid out at 0.70 and not
 * 0.77, so it is the weaker of the two readings, and `WELTE_NORM_SPEED` keeps it
 * for comparison.
 *
 * **What is the Licensee's and not Welte's.** The two halves run one after the
 * other where Welte's roll runs them together, and the hole lengths are the
 * Licensee's punches: the six short forzando holes of test 10 are 2.8 mm, or
 * 75 ms at this speed, where Gottschewski gives 2.8 mm ≈ 0.056 s as the shortest
 * impulse of a red roll (1996, p. 30 n. 32). The bass of test 10 carries five of
 * them where the treble and the sheet have six; the scan shows five holes and
 * not a missed sixth. And the punch is the Licensee's 2.0 mm, from the scan's
 * average hole width, read through the T-100's own tracker bore. A scan of a red
 * Skalarolle would replace all of this, and the regulated instrument would be
 * refitted to it.
 */
import type { Half, Parameters } from "../core/types.ts";
import { type Action, type Control } from "./codes.ts";
/** The roll's own speed test, 3-A: 2239.9 mm between the two X in one minute at tempo 80, in mm/s. */
export declare const SKALA_SPEED: number;
/** Welte's norm applied to the Licensee's scale instead: 1C to c1, 1025.5 mm, in half a minute. */
export declare const WELTE_NORM_SPEED: number;
/** The scan's average hole width, 23.62 px at 300.25 rows per inch. */
export declare const LICENSEE_PUNCH_MM: number;
/** One perforation of a section: what it operates, where its ink starts, and how long it runs. */
export type Hole = readonly [control: Control, action: Action, fromMm: number, lengthMm: number];
/** One stretch of the roll that carries one control for one half. */
export type Section = {
    /** The test's number on the Licensee roll and its instruction sheet. */
    readonly test: string;
    readonly half: Half;
    /** Where the bellows is first watched and where it is last, in mm from the first hole. */
    readonly fromMm: number;
    readonly toMm: number;
    readonly holes: readonly Hole[];
    /** Onsets of the control tones, in order. */
    readonly tones: readonly number[];
};
export declare const SKALAROLLE: {
    /**
     * Booklet §3. The crescendo is set with the mezzoforte, and the pin must just
     * touch the hook when c3 sounds; then the crescendo is cancelled and the
     * bellows must be back at rest when C sounds, where the mezzoforte is also
     * cancelled.
     */
    readonly crescendo: {
        readonly treble: {
            readonly test: "4";
            readonly half: "treble";
            readonly fromMm: 3050;
            readonly toMm: 3405;
            readonly holes: readonly [readonly ["mezzoforte", "on", 3072.2, 6.1], readonly ["crescendo", "on", 3079.9, 9.6], readonly ["crescendo", "off", 3250.5, 8], readonly ["mezzoforte", "off", 3355.8, 7]];
            readonly tones: readonly [3173.8, 3356.9];
        };
        readonly bass: {
            readonly test: "4";
            readonly half: "bass";
            readonly fromMm: 3405;
            readonly toMm: 3745;
            readonly holes: readonly [readonly ["mezzoforte", "on", 3410.2, 9], readonly ["crescendo", "on", 3418, 13.3], readonly ["crescendo", "off", 3590.7, 8], readonly ["mezzoforte", "off", 3694.6, 7.1]];
            readonly tones: readonly [3508.3, 3694.5];
        };
    };
    /**
     * Booklet §4, Forzando-Forte: four movements, each a crescendo and a sforzando
     * set together and cancelled together a few mm later. No mezzoforte: the
     * bellows must come "gerade in Höhe des Mezzoforte-Hakens" on its own, and
     * return to rest between movements.
     */
    readonly sforzando: {
        readonly treble: {
            readonly test: "5";
            readonly half: "treble";
            readonly fromMm: 3815;
            readonly toMm: 3985;
            readonly holes: readonly [readonly ["sforzando", "on", 3834.2, 6.1], readonly ["crescendo", "on", 3834.2, 6], readonly ["crescendo", "off", 3840.8, 8], readonly ["sforzando", "off", 3840.9, 7.9], readonly ["crescendo", "on", 3869.7, 5.5], readonly ["sforzando", "on", 3869.9, 5.3], readonly ["sforzando", "off", 3874.9, 9.6], readonly ["crescendo", "off", 3874.9, 9.6], readonly ["crescendo", "on", 3905.3, 6.3], readonly ["sforzando", "on", 3905.4, 6.3], readonly ["sforzando", "off", 3911.4, 9], readonly ["crescendo", "off", 3911.4, 8.9], readonly ["sforzando", "on", 3941.2, 5.4], readonly ["crescendo", "on", 3941.2, 5.4], readonly ["crescendo", "off", 3946.2, 9.7], readonly ["sforzando", "off", 3946.3, 9.7]];
            readonly tones: readonly [];
        };
        readonly bass: {
            readonly test: "5";
            readonly half: "bass";
            readonly fromMm: 4210;
            readonly toMm: 4380;
            readonly holes: readonly [readonly ["sforzando", "on", 4229.6, 5.4], readonly ["crescendo", "on", 4229.7, 5.3], readonly ["sforzando", "off", 4234.8, 9.5], readonly ["crescendo", "off", 4234.9, 9.5], readonly ["crescendo", "on", 4265.5, 5.4], readonly ["sforzando", "on", 4265.5, 5.4], readonly ["sforzando", "off", 4270.7, 9], readonly ["crescendo", "off", 4270.8, 8.9], readonly ["sforzando", "on", 4302.2, 5.5], readonly ["crescendo", "on", 4302.3, 5.4], readonly ["sforzando", "off", 4307.6, 9], readonly ["crescendo", "off", 4307.6, 9], readonly ["sforzando", "on", 4337.8, 4.5], readonly ["crescendo", "on", 4337.9, 4.4], readonly ["sforzando", "off", 4342.9, 8.7], readonly ["crescendo", "off", 4343, 8.6]];
            readonly tones: readonly [];
        };
    };
    /**
     * Licensee test 6, "another test of 4 and 6 on, and 3 and 5 off": two
     * movements with punches about twice as long. Neither Welte's booklet nor
     * Hagmann has a control in this place, and the sheet states no requirement.
     */
    readonly longSforzando: {
        readonly treble: {
            readonly test: "6";
            readonly half: "treble";
            readonly fromMm: 3985;
            readonly toMm: 4095;
            readonly holes: readonly [readonly ["crescendo", "on", 3992.5, 11.3], readonly ["sforzando", "on", 3992.6, 11.2], readonly ["crescendo", "off", 4003.5, 11.5], readonly ["sforzando", "off", 4003.6, 11.4], readonly ["sforzando", "on", 4047.2, 10.7], readonly ["crescendo", "on", 4047.2, 10.7], readonly ["crescendo", "off", 4057.7, 11.6], readonly ["sforzando", "off", 4057.8, 11.4]];
            readonly tones: readonly [];
        };
        readonly bass: {
            readonly test: "6";
            readonly half: "bass";
            readonly fromMm: 4380;
            readonly toMm: 4490;
            readonly holes: readonly [readonly ["sforzando", "on", 4388.9, 9.7], readonly ["crescendo", "on", 4389, 9.6], readonly ["sforzando", "off", 4399.3, 10.6], readonly ["crescendo", "off", 4399.4, 10.5], readonly ["sforzando", "on", 4443, 9.9], readonly ["crescendo", "on", 4443.1, 9.8], readonly ["crescendo", "off", 4452.6, 12.4], readonly ["sforzando", "off", 4452.6, 12.4]];
            readonly tones: readonly [];
        };
    };
    /**
     * Booklet §5, "Übergang von Fortissimo zu Pianissimo": a long sforzando with
     * the crescendo, cancelled together; of the four tones the first must sound
     * fortissimo and the three after it pianissimo, the second "ein Weniges
     * stärker" than the third and fourth.
     */
    readonly fortePiano: {
        readonly treble: {
            readonly test: "7";
            readonly half: "treble";
            readonly fromMm: 4090;
            readonly toMm: 4200;
            readonly holes: readonly [readonly ["sforzando", "on", 4100.7, 18.1], readonly ["crescendo", "on", 4100.7, 18], readonly ["crescendo", "off", 4124.5, 15.1], readonly ["sforzando", "off", 4124.6, 15]];
            readonly tones: readonly [4122.2, 4140.5, 4157.1, 4175.4];
        };
        readonly bass: {
            readonly test: "7";
            readonly half: "bass";
            readonly fromMm: 4490;
            readonly toMm: 4600;
            readonly holes: readonly [readonly ["sforzando", "on", 4496.3, 18.2], readonly ["crescendo", "on", 4496.4, 18.2], readonly ["sforzando", "off", 4520.4, 11.4], readonly ["crescendo", "off", 4520.5, 11.3]];
            readonly tones: readonly [4520.1, 4538.2, 4556.6, 4575];
        };
    };
    /**
     * Hagmann's control 2b, on the Monteur-Rolle only: mezzoforte, crescendo and
     * sforzando set together, all three cancelled together, twice; of each three
     * c2 (C in the bass) the first sounds mezzoforte and the next two piano, and
     * piano must be reached between the first two.
     */
    readonly mezzofortePiano: {
        readonly treble: {
            readonly test: "8";
            readonly half: "treble";
            readonly fromMm: 4610;
            readonly toMm: 4900;
            readonly holes: readonly [readonly ["mezzoforte", "on", 4632.8, 6.3], readonly ["sforzando", "on", 4632.9, 10.6], readonly ["crescendo", "on", 4632.9, 6.3], readonly ["crescendo", "off", 4690.4, 8.1], readonly ["sforzando", "off", 4690.4, 15], readonly ["mezzoforte", "off", 4690.4, 8], readonly ["mezzoforte", "on", 4770, 6.3], readonly ["sforzando", "on", 4770.1, 11.5], readonly ["crescendo", "on", 4770.1, 6.3], readonly ["crescendo", "off", 4826.9, 7.1], readonly ["mezzoforte", "off", 4826.9, 7.1], readonly ["sforzando", "off", 4827, 13.1]];
            readonly tones: readonly [4680.5, 4710.1, 4733.2, 4815.4, 4844.7, 4868.6];
        };
        readonly bass: {
            readonly test: "8";
            readonly half: "bass";
            readonly fromMm: 4940;
            readonly toMm: 5230;
            readonly holes: readonly [readonly ["sforzando", "on", 4962.1, 11.5], readonly ["mezzoforte", "on", 4962.2, 6.3], readonly ["crescendo", "on", 4962.2, 6.3], readonly ["sforzando", "off", 5016, 11.3], readonly ["mezzoforte", "off", 5016, 6.1], readonly ["crescendo", "off", 5016, 6.1], readonly ["mezzoforte", "on", 5096.8, 6.3], readonly ["crescendo", "on", 5096.8, 6.3], readonly ["sforzando", "on", 5096.8, 12.2], readonly ["mezzoforte", "off", 5150.7, 5.3], readonly ["crescendo", "off", 5150.7, 5.3], readonly ["sforzando", "off", 5150.7, 12.2]];
            readonly tones: readonly [5008.1, 5037.3, 5060.8, 5143.5, 5173.7, 5198.4];
        };
    };
    /**
     * Booklet §6: six short forzando punches, then a cancel. The technician holds
     * the mezzoforte bellows down by hand and counts: at the sixth the pin must
     * just touch the hook, and if the fifth already does, bore 20 is too small.
     * The bass carries five; see the header.
     */
    readonly sixSteps: {
        readonly treble: {
            readonly test: "10";
            readonly half: "treble";
            readonly fromMm: 5475;
            readonly toMm: 5700;
            readonly holes: readonly [readonly ["sforzando", "on", 5490.6, 2.8], readonly ["sforzando", "on", 5519.7, 2.8], readonly ["sforzando", "on", 5554.2, 2.8], readonly ["sforzando", "on", 5584.8, 2.8], readonly ["sforzando", "on", 5607.4, 2.7], readonly ["sforzando", "on", 5631.4, 2.9], readonly ["sforzando", "off", 5661.3, 10.5]];
            readonly tones: readonly [];
        };
        readonly bass: {
            readonly test: "10";
            readonly half: "bass";
            readonly fromMm: 5690;
            readonly toMm: 5875;
            readonly holes: readonly [readonly ["sforzando", "on", 5703.7, 2.9], readonly ["sforzando", "on", 5732.4, 2.8], readonly ["sforzando", "on", 5764.9, 2.8], readonly ["sforzando", "on", 5794.1, 2.8], readonly ["sforzando", "on", 5817.4, 2.9], readonly ["sforzando", "off", 5844.7, 9.7]];
            readonly tones: readonly [];
        };
    };
    /**
     * Licensee test 11, "a quick, short repetition of the expression pneumatic":
     * sforzando on and off in quick pairs, fourteen in each half, each cancel
     * starting 3 to 7 mm after its set. Hagmann's 6c has nine pairs hold the
     * bellows at mezzoforte; the sheet asks only that it repeat.
     */
    readonly repetition: {
        readonly treble: {
            readonly test: "11";
            readonly half: "treble";
            readonly fromMm: 5870;
            readonly toMm: 6075;
            readonly holes: Hole[];
            readonly tones: readonly [];
        };
        readonly bass: {
            readonly test: "11";
            readonly half: "bass";
            readonly fromMm: 6095;
            readonly toMm: 6300;
            readonly holes: Hole[];
            readonly tones: readonly [];
        };
    };
    /**
     * Hagmann's 6b, Licensee test 12, "quick repetition with expression pneumatic
     * collapsed": a long sforzando closes the bellows, then five short ones, and
     * "trotz des automatischen Eintritts der Decrescendo-Bewegung müssen die Bälge
     * immer wieder die Forte-Stellung erreichen", then the cancel.
     */
    readonly collapsed: {
        readonly treble: {
            readonly test: "12";
            readonly half: "treble";
            readonly fromMm: 6320;
            readonly toMm: 6490;
            readonly holes: readonly [readonly ["sforzando", "on", 6332.6, 9.9], readonly ["sforzando", "on", 6343.2, 2.8], readonly ["sforzando", "on", 6346.7, 2.8], readonly ["sforzando", "on", 6350.2, 12.3], readonly ["sforzando", "on", 6373.4, 3.6], readonly ["sforzando", "on", 6386.2, 3.6], readonly ["sforzando", "on", 6400.6, 3.6], readonly ["sforzando", "on", 6413.3, 3.6], readonly ["sforzando", "on", 6427.9, 3.7], readonly ["sforzando", "off", 6442.6, 6.3], readonly ["sforzando", "off", 6449.5, 2.9], readonly ["sforzando", "off", 6453, 5.5]];
            readonly tones: readonly [];
        };
        readonly bass: {
            readonly test: "12";
            readonly half: "bass";
            readonly fromMm: 6495;
            readonly toMm: 6670;
            readonly holes: readonly [readonly ["sforzando", "on", 6504.3, 10.5], readonly ["sforzando", "on", 6515.4, 2.8], readonly ["sforzando", "on", 6518.7, 2.9], readonly ["sforzando", "on", 6522.2, 9.6], readonly ["sforzando", "on", 6542.6, 3.6], readonly ["sforzando", "on", 6557.2, 3.6], readonly ["sforzando", "on", 6570.2, 3.7], readonly ["sforzando", "on", 6584, 3.8], readonly ["sforzando", "on", 6596.5, 3.7], readonly ["sforzando", "off", 6613.9, 15.1]];
            readonly tones: readonly [];
        };
    };
    /**
     * Booklet §7 and Hagmann's 7, Licensee test 13: mezzoforte, crescendo and
     * sforzando set together close the bellows quickly as far as the hook; the
     * mezzoforte is then released, and Hagmann has the bellows move "rasch in die
     * Forte-Stellung", the booklet only the hook fall back while the pin presses
     * on it. Both halves at once, as on Welte's roll.
     */
    readonly mezzoforteRelease: {
        readonly treble: {
            readonly test: "13";
            readonly half: "treble";
            readonly fromMm: 6680;
            readonly toMm: 6830;
            readonly holes: readonly [readonly ["mezzoforte", "on", 6692.2, 7.1], readonly ["sforzando", "on", 6692.3, 7.2], readonly ["crescendo", "on", 6692.3, 7.1], readonly ["mezzoforte", "off", 6740.2, 8.8], readonly ["sforzando", "off", 6789.2, 10.3], readonly ["crescendo", "off", 6789.2, 10.3]];
            readonly tones: readonly [];
        };
        readonly bass: {
            readonly test: "13";
            readonly half: "bass";
            readonly fromMm: 6680;
            readonly toMm: 6830;
            readonly holes: readonly [readonly ["sforzando", "on", 6693.8, 10.7], readonly ["crescendo", "on", 6693.8, 10.6], readonly ["mezzoforte", "on", 6693.9, 10.5], readonly ["mezzoforte", "off", 6741.9, 8], readonly ["sforzando", "off", 6790.7, 9.5], readonly ["crescendo", "off", 6790.8, 9.5]];
            readonly tones: readonly [];
        };
    };
};
export type ControlName = keyof typeof SKALAROLLE;
/** Where the bellows stood over a section, and when. */
export type Run = {
    readonly section: Section;
    readonly speed: number;
    readonly travel: Float64Array;
    /** The bellows at a place on the paper. */
    levelAt(mm: number): number;
    /** Seconds the paper takes from one place to another. */
    secondsBetween(fromMm: number, toMm: number): number;
    /** The first place in [fromMm, toMm] at which `holds` is true of the bellows. */
    firstWhere(fromMm: number, toMm: number, holds: (level: number) => boolean): number | undefined;
    /** The highest and the lowest the bellows stood in [fromMm, toMm]. */
    highest(fromMm: number, toMm: number): number;
    lowest(fromMm: number, toMm: number): number;
    /** Where in [fromMm, toMm] it stood highest. */
    peakAt(fromMm: number, toMm: number): number;
    /** The bellows over [fromMm, toMm], row by row. */
    span(fromMm: number, toMm: number): Float64Array;
};
export type RunOptions = {
    /** Paper speed in mm/s; the roll's own by default. */
    readonly speed?: number;
    /** Diameter of the punches, in mm; the Licensee's by default. */
    readonly punchMm?: number;
};
/** Runs a half's constants over one section of the roll, the bellows starting at rest. */
export declare function runSection(section: Section, params: Parameters, options?: RunOptions): Run;
/** The places at which a section punches one control and action, in order. */
export declare function placesOf(section: Section, control: Control, action: Action): number[];
/** The same section with more holes punched into it, which is how a technician's hand on a bellows is stated. */
export declare function withHoles(section: Section, holes: readonly Hole[]): Section;
/** The same punches read by the other half's stack. */
export declare function onHalf(section: Section, half: Half): Section;
