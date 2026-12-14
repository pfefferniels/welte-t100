/**
 * Welte's Skalarolle T 100, as tests.
 *
 * The roll is `skalarolle.ts`, the readings `controls.ts`, the requirements and
 * the search `regulation.ts`. Each control states a relation between the
 * bellows and the paper, so it can be run against any set of constants; here it
 * is run against two. **The consensus** is what the six drawing instruments did
 * on average, and it fails several controls, which these tests record with
 * their numbers rather than assert away, as the T-98's own controls test does:
 * a regulated instrument and the instruments that drew the lines are not the
 * same instrument, and how far apart they are is a finding. **The regulated
 * instrument** is the consensus with Welte's screws turned until the controls
 * pass, and for it the controls are a gate.
 *
 * Quotations are from Welte's booklet to the T-100 roll (§ numbers) and from
 * Hagmann's Anhang 12 (control numbers), as `skalarolle.ts` cites them.
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import { HALVES, type Half } from "../core/types.ts";
import {
  collapsedControl,
  crescendoControl,
  fortePianoControl,
  hookOf,
  mezzofortePianoControl,
  mezzoforteReleaseControl,
  repetitionControl,
  sforzandoControl,
  sixStepsControl,
  stepsToHook,
} from "./controls.ts";
import { CONSENSUS, REGULATED } from "./instruments.ts";
import { missOf, passes, requirements, SCREWS } from "./regulation.ts";
import { runSection, SKALA_SPEED, SKALAROLLE, WELTE_NORM_SPEED } from "./skalarolle.ts";
import { DEFAULT_PUNCH_MM } from "../core/aperture.ts";

const near = (actual: number | undefined, expected: number, tolerance: number, what: string): void => {
  assert.ok(actual !== undefined && Math.abs(actual - expected) <= tolerance, `${what}: ${actual} against ${expected} ± ${tolerance}`);
};

test("the roll runs at its own speed test, which is the red roll's time carried over", () => {
  // Licensee sheet, 3-A: "With tempo set at 80, one minute should elapse between
  // notes X and X." Welte's norm for the red roll is half a minute from 1C to c1
  // (booklet §1b), 1462.7 mm on Stanford's red copy, and Licensee re-cuts are
  // laid out at 0.77 of the red length.
  near(SKALA_SPEED * 60, 2239.9, 0.01, "mm a minute");
  const red = (1462.7 / 30) * 0.77;
  assert.ok(Math.abs(SKALA_SPEED / red - 1) < 0.006, `the red norm at 0.77 gives ${red.toFixed(2)} mm/s`);
  // The scale itself was laid out at 0.70, so Welte's norm read off it is slower.
  near(WELTE_NORM_SPEED / SKALA_SPEED, 0.916, 0.002, "the Licensee scale's own 30 s");
});

test("every section of the fixture holds its holes and tones", () => {
  Object.values(SKALAROLLE).forEach((halves) =>
    HALVES.forEach((half) => {
      const section = halves[half];
      assert.equal(section.half, half);
      section.holes.forEach(([, , from, length]) => assert.ok(from > section.fromMm && from + length < section.toMm, `test ${section.test} ${half}`));
      section.tones.forEach((tone) => assert.ok(tone > section.fromMm && tone < section.toMm, `test ${section.test} ${half}`));
    }),
  );
});

test("§3: the consensus misses the slow crescendo, by three quarters of a second in the treble", () => {
  // "Der Nuancierbalg muß sich so langsam nach dem Mezzoforte-Haken hin bewegen,
  // daß sein Stift ihn gerade berührt, wenn der Ton in der Skala-Rolle anschlägt
  // … [er] muß in seine Ruhe-Stellung zurückgekehrt sein, wenn der nächste Ton
  // in der Skala-Rolle anschlägt." Throttle 98 trims the first, bore 100 the
  // second. The consensus treble arrives late and both halves return early, the
  // bass by more than a second: the drawing instruments' slow decrescendo was
  // faster than Welte's.
  const treble = crescendoControl(CONSENSUS.treble, "treble");
  const bass = crescendoControl(CONSENSUS.bass, "bass");
  near(treble.touch, 0.77, 0.03, "treble touch");
  near(treble.rest, -0.22, 0.03, "treble rest");
  near(bass.touch, -0.35, 0.03, "bass touch");
  near(bass.rest, -1.16, 0.03, "bass rest");
});

test("§4: the consensus forzando movements fall short of the hook", () => {
  // "Bei jeder der vier Bewegungen muß der Nuancierbalg gerade in Höhe des
  // Mezzoforte-Hakens kommen und jedesmal durch eine Forzando-P-Lochung der
  // Notenrolle in seine ursprüngliche Ruhe-Stellung zurückkehren." All eight stop
  // short, by 0.06 to 0.22 of the travel; all return.
  HALVES.forEach((half) => {
    const movements = sforzandoControl(CONSENSUS[half], half);
    movements.forEach((movement) => assert.ok(movement.peak < -0.05 && movement.peak > -0.25, `${half} ${movement.peak}`));
    movements.forEach((movement) => assert.ok(movement.settled <= 0, `${half} back at rest`));
  });
});

test("§6: with the consensus the fifth short forzando already touches the hook", () => {
  // "Bei der sechsten muß der Stift des Nuancierbalges den Mezzoforte-Haken gerade
  // berühren … Trifft schon die fünfte an den Haken, so macht man das
  // Entziehungsloch der Membrane des Forzando-Ventils größer." Bore 20 of the
  // consensus is too small in both halves, by about one step.
  HALVES.forEach((half) => assert.equal(stepsToHook(sixStepsControl(CONSENSUS[half], half)), 5, half));
});

test("the regulated instrument passes every requirement of the Skalarolle", () => {
  HALVES.forEach((half) => {
    requirements(REGULATED[half], half).forEach((requirement) =>
      assert.ok(passes(requirement), `${half} ${requirement.control}, ${requirement.asks}: ${requirement.value} (${missOf(requirement).toFixed(2)} tolerances)`),
    );
  });
});

test("and the consensus does not", () => {
  HALVES.forEach((half) => {
    const failed = requirements(CONSENSUS[half], half).filter((requirement) => !passes(requirement));
    const controls = [...new Set(failed.map((requirement) => requirement.control))].sort();
    assert.deepEqual(controls, ["§3 Crescendo-F", "§3 Crescendo-P", "§4 Forzando-F", "§6"], half);
  });
});

test("regulated, the pin touches at c3 and the bellows is at rest at C", () => {
  HALVES.forEach((half) => {
    const reading = crescendoControl(REGULATED[half], half);
    near(reading.touch, 0, 0.02, `${half} touch`);
    near(reading.rest, 0, 0.02, `${half} rest`);
  });
});

test("regulated, the sixth short forzando touches the hook held down by hand, in six rising steps", () => {
  HALVES.forEach((half) => {
    const steps = sixStepsControl(REGULATED[half], half);
    assert.equal(stepsToHook(steps), 6, `${half}: ${steps.map((step) => step.toFixed(3)).join(" ")}`);
    steps.forEach((step, index) => index > 0 && assert.ok(step > steps[index - 1]!, `${half} step ${index + 1} rose`));
  });
});

test("regulated, the bass's own five punches stop just short of the hook", () => {
  // The Licensee punched five in the bass where its sheet and the treble have six.
  // Run as punched, the regulated bass comes within a hundredth of the hook at the
  // fifth and does not touch it, which is what six punches would ask of five.
  const steps = sixStepsControl(REGULATED.bass, "bass", { asPunched: true });
  assert.equal(steps.length, 5);
  assert.equal(stepsToHook(steps), undefined);
  near(steps[4], -0.015, 0.015, "the fifth");
});

test("Hagmann's 2b and Welte's §5 pass on both instruments: the quick returns to piano are in time", () => {
  // 2b: "Wird die Piano-Stellung nicht im vorgeschriebenen Zeitraum zwischen den
  // ersten beiden Kontrolltönen erreicht, Verstellung von 96." §5: "Die erste Note
  // muß im Fortissimo anschlagen. Die drei folgenden im Pianissimo." Both pass with
  // room to spare, so neither constrains throttle 96 from this roll.
  [CONSENSUS, REGULATED].forEach((instrument) =>
    HALVES.forEach((half) => {
      mezzofortePianoControl(instrument[half], half).forEach((run) => {
        near(run.first, 0, 0.01, `${instrument.name} ${half} mezzoforte at the first tone`);
        assert.ok(run.second <= 0, `${instrument.name} ${half} piano at the second`);
      });
      const levels = fortePianoControl(instrument[half], half);
      assert.ok(levels[0]! > 0.99, `${instrument.name} ${half} fortissimo`);
      assert.ok(levels[1]! < 0.01 && levels[2]! < 0.01 && levels[3]! < 0.01, `${instrument.name} ${half} pianissimo`);
    }),
  );
});

test("Hagmann's 6b passes on both: every short forzando brings the closed bellows back to forte", () => {
  // "Trotz des automatischen Eintritts der Decrescendo-Bewegung müssen die Bälge
  // immer wieder die Forte-Stellung erreichen." Between punches the bellows sags by
  // 0.1 to 0.2 and each punch closes it again.
  [CONSENSUS, REGULATED].forEach((instrument) =>
    HALVES.forEach((half) => {
      const reading = collapsedControl(instrument[half], half);
      reading.peaks.forEach((peak) => assert.ok(peak > 0.99, `${instrument.name} ${half} ${peak}`));
      reading.dips.forEach((dip) => assert.ok(dip > 0.75 && dip < 0.95, `${instrument.name} ${half} dip ${dip}`));
    }),
  );
});

test("Hagmann's 4a asks the forzando to fall as fast as it rose, and it falls three times faster", () => {
  // "… wobei Oeffnung und Schliessung in gleicher Geschwindigkeit zu erfolgen
  // haben. Bei Unterschieden in der Geschwindigkeit Verstellung von 99 (Sforzando)
  // oder 96 (Sforzando ab)." Welte's booklet asks only that each movement return to
  // rest before the next, and that is what the regulation holds the instrument to.
  // Read Hagmann's way, both instruments fail: the fall takes about a third of the
  // rise, which is the drawn lines' "fall is four times the rise" surviving the
  // regulation, since no requirement of the booklet moves throttle 96 against it.
  // It could: regulated to Hagmann's reading as well (`regulate`'s `also`), both
  // halves meet it with every requirement of the booklet still met, throttle 96
  // falling from 54 to 9.7 /s in the treble and from 13 to 4.7 /s in the bass, and
  // the bass's trip coming to rest on its bound of 0.6.
  [CONSENSUS, REGULATED].forEach((instrument) =>
    HALVES.forEach((half) =>
      sforzandoControl(instrument[half], half).forEach((movement) => {
        const ratio = (movement.fall ?? Number.POSITIVE_INFINITY) / movement.rise;
        assert.ok(ratio > 0.25 && ratio < 0.6, `${instrument.name} ${half} fall/rise ${ratio.toFixed(2)}`);
      }),
    ),
  );
});

test("Licensee 11: quick sforzando pairs make the bellows repeat between rest and below the hook", () => {
  // The sheet: "a quick, short repetition of the expression pneumatic". Hagmann's
  // 6c has nine pairs hold the bellows at mezzoforte instead. Neither instrument
  // holds it there: it rises to between half and four fifths of the way to the
  // hook and falls back to rest between pairs. Nor can it be regulated to: held
  // to a mean at the hook as well, both halves still miss it by a fifth of the
  // travel and break §4 or §6 on the way. So either test 11 is not 6c, or the per-pulse sforzando
  // cannot do what 6c asks; the roll cannot settle which.
  [CONSENSUS, REGULATED].forEach((instrument) =>
    HALVES.forEach((half) => {
      const band = repetitionControl(instrument[half], half);
      const hook = hookOf(instrument[half]);
      assert.ok(band.low < 0.01, `${instrument.name} ${half} back to rest`);
      assert.ok(band.high > 0.4 * hook && band.high < hook, `${instrument.name} ${half} up to ${band.high.toFixed(2)}`);
    }),
  );
});

test("§7: held at the hook, the released bellows only creeps on, where Hagmann has it close rapidly", () => {
  // Hagmann 7: "Anschliessend Auslösung des Mezzoforte: Die Nuancierbälge bewegen
  // sich rasch in die Forte-Stellung." The roll punches the sforzando as a 7 to
  // 11 mm hole with the set, and by the release 1.3 s later the model's sforzando,
  // which acts per pulse (docs/sources.md §4), has long since closed, so only the
  // crescendo carries the bellows on: a few hundredths in half a second. A
  // sforzando that held until its cancel would close it rapidly. This is a
  // question of the relay's structure, not of any screw, and it is the one
  // control the regulated instrument does not meet. Welte's own §7 asks only that
  // the hook fall back while the pin presses on it, which it does.
  [CONSENSUS, REGULATED].forEach((instrument) =>
    HALVES.forEach((half) => {
      const reading = mezzoforteReleaseControl(instrument[half], half);
      near(reading.held, 0, 0.005, `${instrument.name} ${half} held at the hook`);
      assert.ok(reading.touch! < 0.25, `${instrument.name} ${half} closes quickly to the hook`);
      assert.ok(reading.risen > 0 && reading.risen < 0.06, `${instrument.name} ${half} rose ${reading.risen.toFixed(3)}`);
    }),
  );
});

test("the regulated instrument is the consensus with only the screws turned", () => {
  HALVES.forEach((half: Half) => {
    const turned = Object.keys(CONSENSUS[half]).filter((name) => CONSENSUS[half][name] !== REGULATED[half][name]);
    assert.deepEqual(turned.sort(), Object.keys(SCREWS).sort(), half);
    Object.entries(REGULATED.regulation.screws[half]).forEach(([name, { from, to }]) => {
      assert.equal(from, CONSENSUS[half][name], `${half} ${name} from`);
      assert.equal(to, REGULATED[half][name], `${half} ${name} to`);
    });
  });
});

test("the regulation recorded beside it is what its constants do", () => {
  // `regulated.data.ts` is generated; this keeps it in step with the fixture and
  // the readings, so that a change to either fails here until it is regenerated.
  HALVES.forEach((half) => {
    const now = requirements(REGULATED[half], half);
    const recorded = REGULATED.regulation.requirements[half];
    assert.equal(now.length, recorded.length, half);
    now.forEach((requirement, index) => {
      assert.equal(requirement.asks, recorded[index]!.asks);
      near(requirement.value, recorded[index]!.value, 1e-9, `${half} ${requirement.asks}`);
    });
  });
  near(REGULATED.regulation.speed, SKALA_SPEED, 1e-12, "speed");
});

test("on red paper, the regulated forzando takes a smaller first step than the consensus, and ignores a bare hole", () => {
  // The bore-20 pair was regulated on the Licensee's 2.8 mm punches, 75 ms at the
  // roll's speed. On a red roll at Welte's 2.925 m/min, the shortest impulse
  // Gottschewski gives (2.8 mm ≈ 0.056 s) moves the regulated bellows a quarter
  // to two fifths of the way from rest, nearer Schmitz's "etwa 1/6" per minimum
  // hole than the consensus's half, and a single round hole of 1.8 mm moves the
  // regulated bass not at all: Hagmann's 4b, "Eingabe von sechs noch kürzeren
  // Perforationen Sforzando an: Die Nuancierbälge 90 dürfen sich nicht bewegen".
  const red = 2925 / 60;
  const step = (instrument: typeof CONSENSUS | typeof REGULATED, half: Half, lengthMm: number): number => {
    const section = { test: "red", half, fromMm: 0, toMm: 120, holes: [["sforzando", "on", 10, lengthMm]] as const, tones: [] };
    return runSection(section, instrument[half], { speed: red, punchMm: DEFAULT_PUNCH_MM }).highest(0, 120);
  };
  HALVES.forEach((half) => {
    assert.ok(step(REGULATED, half, 2.8) < step(CONSENSUS, half, 2.8) - 0.05, `${half} a smaller first step`);
    assert.ok(step(REGULATED, half, 2.8) > 0.2 && step(REGULATED, half, 2.8) < 0.4, `${half} ${step(REGULATED, half, 2.8)}`);
  });
  assert.equal(step(REGULATED, "bass", 1.8), 0);
});

test("on Welte's norm read off the Licensee scale instead, the same constants run a quarter second early", () => {
  // The clock is the fixture's largest single assumption. Paper 8.4 % slower makes
  // every movement Welte marks 9 % too quick against its tone.
  HALVES.forEach((half) => {
    const reading = crescendoControl(REGULATED[half], half, { speed: WELTE_NORM_SPEED });
    near(reading.touch, -0.23, 0.03, `${half} touch`);
    near(reading.rest, -0.26, 0.03, `${half} rest`);
  });
});
