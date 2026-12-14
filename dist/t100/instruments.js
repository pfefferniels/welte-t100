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
import { CONSENSUS_DATA, PRESET_DATA } from "./instruments.data.js";
import { REGULATED_DATA } from "./regulated.data.js";
export const PRESETS = PRESET_DATA;
export const CONSENSUS = CONSENSUS_DATA;
export const REGULATED = REGULATED_DATA;
export function instrumentOf(choice) {
    if (choice === "regulated")
        return REGULATED;
    return choice === "consensus" ? CONSENSUS : PRESETS[choice];
}
/** The constants one keyboard half runs on, in bellows travel. */
export function instrumentParameters(half, choice = "consensus") {
    if (choice === "consensus" || choice === "regulated")
        return instrumentOf(choice)[half];
    if ("preset" in choice)
        return PRESETS[choice.preset][half];
    return { ...instrumentOf(choice.over ?? "consensus")[half], ...choice.parameters };
}
