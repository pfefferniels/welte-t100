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
import { geometryInMm, ROWS_PER_MM } from "../core/aperture.js";
import { Grid } from "../core/grid.js";
import { aperturePorts } from "./codes.js";
import { pneumaticModel } from "./model.js";
/** The roll's own speed test, 3-A: 2239.9 mm between the two X in one minute at tempo 80, in mm/s. */
export const SKALA_SPEED = 2239.9 / 60;
/** Welte's norm applied to the Licensee's scale instead: 1C to c1, 1025.5 mm, in half a minute. */
export const WELTE_NORM_SPEED = 1025.5 / 30;
/** The scan's average hole width, 23.62 px at 300.25 rows per inch. */
export const LICENSEE_PUNCH_MM = 23.62 / ROWS_PER_MM;
export const SKALAROLLE = {
    /**
     * Booklet §3. The crescendo is set with the mezzoforte, and the pin must just
     * touch the hook when c3 sounds; then the crescendo is cancelled and the
     * bellows must be back at rest when C sounds, where the mezzoforte is also
     * cancelled.
     */
    crescendo: {
        treble: {
            test: "4",
            half: "treble",
            fromMm: 3050,
            toMm: 3405,
            holes: [
                ["mezzoforte", "on", 3072.2, 6.1],
                ["crescendo", "on", 3079.9, 9.6],
                ["crescendo", "off", 3250.5, 8.0],
                ["mezzoforte", "off", 3355.8, 7.0],
            ],
            tones: [3173.8, 3356.9],
        },
        bass: {
            test: "4",
            half: "bass",
            fromMm: 3405,
            toMm: 3745,
            holes: [
                ["mezzoforte", "on", 3410.2, 9.0],
                ["crescendo", "on", 3418.0, 13.3],
                ["crescendo", "off", 3590.7, 8.0],
                ["mezzoforte", "off", 3694.6, 7.1],
            ],
            tones: [3508.3, 3694.5],
        },
    },
    /**
     * Booklet §4, Forzando-Forte: four movements, each a crescendo and a sforzando
     * set together and cancelled together a few mm later. No mezzoforte: the
     * bellows must come "gerade in Höhe des Mezzoforte-Hakens" on its own, and
     * return to rest between movements.
     */
    sforzando: {
        treble: {
            test: "5",
            half: "treble",
            fromMm: 3815,
            toMm: 3985,
            holes: [
                ["sforzando", "on", 3834.2, 6.1],
                ["crescendo", "on", 3834.2, 6.0],
                ["crescendo", "off", 3840.8, 8.0],
                ["sforzando", "off", 3840.9, 7.9],
                ["crescendo", "on", 3869.7, 5.5],
                ["sforzando", "on", 3869.9, 5.3],
                ["sforzando", "off", 3874.9, 9.6],
                ["crescendo", "off", 3874.9, 9.6],
                ["crescendo", "on", 3905.3, 6.3],
                ["sforzando", "on", 3905.4, 6.3],
                ["sforzando", "off", 3911.4, 9.0],
                ["crescendo", "off", 3911.4, 8.9],
                ["sforzando", "on", 3941.2, 5.4],
                ["crescendo", "on", 3941.2, 5.4],
                ["crescendo", "off", 3946.2, 9.7],
                ["sforzando", "off", 3946.3, 9.7],
            ],
            tones: [],
        },
        bass: {
            test: "5",
            half: "bass",
            fromMm: 4210,
            toMm: 4380,
            holes: [
                ["sforzando", "on", 4229.6, 5.4],
                ["crescendo", "on", 4229.7, 5.3],
                ["sforzando", "off", 4234.8, 9.5],
                ["crescendo", "off", 4234.9, 9.5],
                ["crescendo", "on", 4265.5, 5.4],
                ["sforzando", "on", 4265.5, 5.4],
                ["sforzando", "off", 4270.7, 9.0],
                ["crescendo", "off", 4270.8, 8.9],
                ["sforzando", "on", 4302.2, 5.5],
                ["crescendo", "on", 4302.3, 5.4],
                ["sforzando", "off", 4307.6, 9.0],
                ["crescendo", "off", 4307.6, 9.0],
                ["sforzando", "on", 4337.8, 4.5],
                ["crescendo", "on", 4337.9, 4.4],
                ["sforzando", "off", 4342.9, 8.7],
                ["crescendo", "off", 4343.0, 8.6],
            ],
            tones: [],
        },
    },
    /**
     * Licensee test 6, "another test of 4 and 6 on, and 3 and 5 off": two
     * movements with punches about twice as long. Neither Welte's booklet nor
     * Hagmann has a control in this place, and the sheet states no requirement.
     */
    longSforzando: {
        treble: {
            test: "6",
            half: "treble",
            fromMm: 3985,
            toMm: 4095,
            holes: [
                ["crescendo", "on", 3992.5, 11.3],
                ["sforzando", "on", 3992.6, 11.2],
                ["crescendo", "off", 4003.5, 11.5],
                ["sforzando", "off", 4003.6, 11.4],
                ["sforzando", "on", 4047.2, 10.7],
                ["crescendo", "on", 4047.2, 10.7],
                ["crescendo", "off", 4057.7, 11.6],
                ["sforzando", "off", 4057.8, 11.4],
            ],
            tones: [],
        },
        bass: {
            test: "6",
            half: "bass",
            fromMm: 4380,
            toMm: 4490,
            holes: [
                ["sforzando", "on", 4388.9, 9.7],
                ["crescendo", "on", 4389.0, 9.6],
                ["sforzando", "off", 4399.3, 10.6],
                ["crescendo", "off", 4399.4, 10.5],
                ["sforzando", "on", 4443.0, 9.9],
                ["crescendo", "on", 4443.1, 9.8],
                ["crescendo", "off", 4452.6, 12.4],
                ["sforzando", "off", 4452.6, 12.4],
            ],
            tones: [],
        },
    },
    /**
     * Booklet §5, "Übergang von Fortissimo zu Pianissimo": a long sforzando with
     * the crescendo, cancelled together; of the four tones the first must sound
     * fortissimo and the three after it pianissimo, the second "ein Weniges
     * stärker" than the third and fourth.
     */
    fortePiano: {
        treble: {
            test: "7",
            half: "treble",
            fromMm: 4090,
            toMm: 4200,
            holes: [
                ["sforzando", "on", 4100.7, 18.1],
                ["crescendo", "on", 4100.7, 18.0],
                ["crescendo", "off", 4124.5, 15.1],
                ["sforzando", "off", 4124.6, 15.0],
            ],
            tones: [4122.2, 4140.5, 4157.1, 4175.4],
        },
        bass: {
            test: "7",
            half: "bass",
            fromMm: 4490,
            toMm: 4600,
            holes: [
                ["sforzando", "on", 4496.3, 18.2],
                ["crescendo", "on", 4496.4, 18.2],
                ["sforzando", "off", 4520.4, 11.4],
                ["crescendo", "off", 4520.5, 11.3],
            ],
            tones: [4520.1, 4538.2, 4556.6, 4575.0],
        },
    },
    /**
     * Hagmann's control 2b, on the Monteur-Rolle only: mezzoforte, crescendo and
     * sforzando set together, all three cancelled together, twice; of each three
     * c2 (C in the bass) the first sounds mezzoforte and the next two piano, and
     * piano must be reached between the first two.
     */
    mezzofortePiano: {
        treble: {
            test: "8",
            half: "treble",
            fromMm: 4610,
            toMm: 4900,
            holes: [
                ["mezzoforte", "on", 4632.8, 6.3],
                ["sforzando", "on", 4632.9, 10.6],
                ["crescendo", "on", 4632.9, 6.3],
                ["crescendo", "off", 4690.4, 8.1],
                ["sforzando", "off", 4690.4, 15.0],
                ["mezzoforte", "off", 4690.4, 8.0],
                ["mezzoforte", "on", 4770.0, 6.3],
                ["sforzando", "on", 4770.1, 11.5],
                ["crescendo", "on", 4770.1, 6.3],
                ["crescendo", "off", 4826.9, 7.1],
                ["mezzoforte", "off", 4826.9, 7.1],
                ["sforzando", "off", 4827.0, 13.1],
            ],
            tones: [4680.5, 4710.1, 4733.2, 4815.4, 4844.7, 4868.6],
        },
        bass: {
            test: "8",
            half: "bass",
            fromMm: 4940,
            toMm: 5230,
            holes: [
                ["sforzando", "on", 4962.1, 11.5],
                ["mezzoforte", "on", 4962.2, 6.3],
                ["crescendo", "on", 4962.2, 6.3],
                ["sforzando", "off", 5016.0, 11.3],
                ["mezzoforte", "off", 5016.0, 6.1],
                ["crescendo", "off", 5016.0, 6.1],
                ["mezzoforte", "on", 5096.8, 6.3],
                ["crescendo", "on", 5096.8, 6.3],
                ["sforzando", "on", 5096.8, 12.2],
                ["mezzoforte", "off", 5150.7, 5.3],
                ["crescendo", "off", 5150.7, 5.3],
                ["sforzando", "off", 5150.7, 12.2],
            ],
            tones: [5008.1, 5037.3, 5060.8, 5143.5, 5173.7, 5198.4],
        },
    },
    /**
     * Booklet §6: six short forzando punches, then a cancel. The technician holds
     * the mezzoforte bellows down by hand and counts: at the sixth the pin must
     * just touch the hook, and if the fifth already does, bore 20 is too small.
     * The bass carries five; see the header.
     */
    sixSteps: {
        treble: {
            test: "10",
            half: "treble",
            fromMm: 5475,
            toMm: 5700,
            holes: [
                ["sforzando", "on", 5490.6, 2.8],
                ["sforzando", "on", 5519.7, 2.8],
                ["sforzando", "on", 5554.2, 2.8],
                ["sforzando", "on", 5584.8, 2.8],
                ["sforzando", "on", 5607.4, 2.7],
                ["sforzando", "on", 5631.4, 2.9],
                ["sforzando", "off", 5661.3, 10.5],
            ],
            tones: [],
        },
        bass: {
            test: "10",
            half: "bass",
            fromMm: 5690,
            toMm: 5875,
            holes: [
                ["sforzando", "on", 5703.7, 2.9],
                ["sforzando", "on", 5732.4, 2.8],
                ["sforzando", "on", 5764.9, 2.8],
                ["sforzando", "on", 5794.1, 2.8],
                ["sforzando", "on", 5817.4, 2.9],
                ["sforzando", "off", 5844.7, 9.7],
            ],
            tones: [],
        },
    },
    /**
     * Licensee test 11, "a quick, short repetition of the expression pneumatic":
     * sforzando on and off in quick pairs, fourteen in each half, each cancel
     * starting 3 to 7 mm after its set. Hagmann's 6c has nine pairs hold the
     * bellows at mezzoforte; the sheet asks only that it repeat.
     */
    repetition: {
        treble: {
            test: "11",
            half: "treble",
            fromMm: 5870,
            toMm: 6075,
            holes: [
                [5881.9, 4.5, 5885.2, 4.6], [5895.4, 4.5, 5898.8, 4.5], [5909.0, 4.5, 5912.3, 4.7],
                [5922.8, 4.6, 5926.2, 4.6], [5936.6, 4.7, 5940.1, 4.7], [5951.6, 4.7, 5956.0, 4.7],
                [5962.3, 4.6, 5966.6, 4.6], [5971.9, 4.5, 5977.0, 4.6], [5981.4, 4.6, 5986.4, 4.6],
                [5992.6, 4.6, 5997.7, 4.6], [6002.8, 4.6, 6007.1, 4.6], [6013.1, 4.6, 6017.4, 4.5],
                [6022.5, 4.6, 6027.6, 4.5], [6032.7, 4.5, 6037.8, 4.6],
            ].flatMap(pair),
            tones: [],
        },
        bass: {
            test: "11",
            half: "bass",
            fromMm: 6095,
            toMm: 6300,
            holes: [
                [6109.5, 3.7, 6112.2, 3.7], [6123.4, 3.7, 6127.7, 3.6], [6136.9, 3.7, 6141.3, 3.6],
                [6150.6, 3.6, 6153.3, 3.6], [6164.4, 3.6, 6167.8, 3.6], [6179.1, 3.6, 6184.2, 3.7],
                [6189.5, 3.6, 6195.6, 3.7], [6199.0, 3.6, 6205.1, 3.7], [6209.5, 3.7, 6216.5, 3.7],
                [6220.0, 3.7, 6226.2, 3.7], [6230.5, 3.7, 6237.4, 3.7], [6240.9, 3.6, 6247.0, 3.7],
                [6250.5, 3.6, 6257.3, 3.6], [6260.6, 3.6, 6266.6, 3.6],
            ].flatMap(pair),
            tones: [],
        },
    },
    /**
     * Hagmann's 6b, Licensee test 12, "quick repetition with expression pneumatic
     * collapsed": a long sforzando closes the bellows, then five short ones, and
     * "trotz des automatischen Eintritts der Decrescendo-Bewegung müssen die Bälge
     * immer wieder die Forte-Stellung erreichen", then the cancel.
     */
    collapsed: {
        treble: {
            test: "12",
            half: "treble",
            fromMm: 6320,
            toMm: 6490,
            holes: [
                ["sforzando", "on", 6332.6, 9.9],
                ["sforzando", "on", 6343.2, 2.8],
                ["sforzando", "on", 6346.7, 2.8],
                ["sforzando", "on", 6350.2, 12.3],
                ["sforzando", "on", 6373.4, 3.6],
                ["sforzando", "on", 6386.2, 3.6],
                ["sforzando", "on", 6400.6, 3.6],
                ["sforzando", "on", 6413.3, 3.6],
                ["sforzando", "on", 6427.9, 3.7],
                ["sforzando", "off", 6442.6, 6.3],
                ["sforzando", "off", 6449.5, 2.9],
                ["sforzando", "off", 6453.0, 5.5],
            ],
            tones: [],
        },
        bass: {
            test: "12",
            half: "bass",
            fromMm: 6495,
            toMm: 6670,
            holes: [
                ["sforzando", "on", 6504.3, 10.5],
                ["sforzando", "on", 6515.4, 2.8],
                ["sforzando", "on", 6518.7, 2.9],
                ["sforzando", "on", 6522.2, 9.6],
                ["sforzando", "on", 6542.6, 3.6],
                ["sforzando", "on", 6557.2, 3.6],
                ["sforzando", "on", 6570.2, 3.7],
                ["sforzando", "on", 6584.0, 3.8],
                ["sforzando", "on", 6596.5, 3.7],
                ["sforzando", "off", 6613.9, 15.1],
            ],
            tones: [],
        },
    },
    /**
     * Booklet §7 and Hagmann's 7, Licensee test 13: mezzoforte, crescendo and
     * sforzando set together close the bellows quickly as far as the hook; the
     * mezzoforte is then released, and Hagmann has the bellows move "rasch in die
     * Forte-Stellung", the booklet only the hook fall back while the pin presses
     * on it. Both halves at once, as on Welte's roll.
     */
    mezzoforteRelease: {
        treble: {
            test: "13",
            half: "treble",
            fromMm: 6680,
            toMm: 6830,
            holes: [
                ["mezzoforte", "on", 6692.2, 7.1],
                ["sforzando", "on", 6692.3, 7.2],
                ["crescendo", "on", 6692.3, 7.1],
                ["mezzoforte", "off", 6740.2, 8.8],
                ["sforzando", "off", 6789.2, 10.3],
                ["crescendo", "off", 6789.2, 10.3],
            ],
            tones: [],
        },
        bass: {
            test: "13",
            half: "bass",
            fromMm: 6680,
            toMm: 6830,
            holes: [
                ["sforzando", "on", 6693.8, 10.7],
                ["crescendo", "on", 6693.8, 10.6],
                ["mezzoforte", "on", 6693.9, 10.5],
                ["mezzoforte", "off", 6741.9, 8.0],
                ["sforzando", "off", 6790.7, 9.5],
                ["crescendo", "off", 6790.8, 9.5],
            ],
            tones: [],
        },
    },
};
/** A sforzando set and its cancel, as test 11 punches them. */
function pair([onMm, onLength, offMm, offLength]) {
    return [
        ["sforzando", "on", onMm, onLength],
        ["sforzando", "off", offMm, offLength],
    ];
}
/** Runs a half's constants over one section of the roll, the bellows starting at rest. */
export function runSection(section, params, options = {}) {
    const speed = options.speed ?? SKALA_SPEED;
    const rowOf = (mm) => (mm - section.fromMm) * ROWS_PER_MM;
    const length = Math.ceil(rowOf(section.toMm)) + 1;
    const grid = new Grid(0, Float64Array.from({ length }, (_, row) => row / ROWS_PER_MM / speed));
    const punches = section.holes.map(([control, action, fromMm, lengthMm]) => ({
        half: section.half,
        control,
        action,
        rowOn: rowOf(fromMm),
        rowOff: rowOf(fromMm + lengthMm),
    }));
    const ports = aperturePorts(grid, punches, geometryInMm(options.punchMm ?? LICENSEE_PUNCH_MM));
    const travel = pneumaticModel.run({ grid, half: section.half, ports }, params);
    const indexOf = (mm) => Math.min(Math.max(Math.round(rowOf(mm)), 0), length - 1);
    const placeOf = (index) => section.fromMm + index / ROWS_PER_MM;
    const span = (fromMm, toMm) => travel.subarray(indexOf(fromMm), indexOf(toMm) + 1);
    return {
        section,
        speed,
        travel,
        levelAt: (mm) => travel[indexOf(mm)],
        secondsBetween: (fromMm, toMm) => (toMm - fromMm) / speed,
        firstWhere: (fromMm, toMm, holds) => {
            for (let index = indexOf(fromMm); index <= indexOf(toMm); index += 1) {
                if (holds(travel[index]))
                    return placeOf(index);
            }
            return undefined;
        },
        highest: (fromMm, toMm) => Math.max(...span(fromMm, toMm)),
        lowest: (fromMm, toMm) => Math.min(...span(fromMm, toMm)),
        peakAt: (fromMm, toMm) => {
            const values = span(fromMm, toMm);
            const top = values.reduce((best, value, index) => (value > values[best] ? index : best), 0);
            return placeOf(indexOf(fromMm) + top);
        },
        span,
    };
}
/** The places at which a section punches one control and action, in order. */
export function placesOf(section, control, action) {
    return section.holes
        .filter(([c, a]) => c === control && a === action)
        .map(([, , fromMm]) => fromMm)
        .toSorted((a, b) => a - b);
}
/** The same section with more holes punched into it, which is how a technician's hand on a bellows is stated. */
export function withHoles(section, holes) {
    return { ...section, holes: [...section.holes, ...holes] };
}
/** The same punches read by the other half's stack. */
export function onHalf(section, half) {
    return { ...section, half };
}
