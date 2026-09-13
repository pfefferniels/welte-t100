import type { DerivedPair, GenuineRoll, WelteT98Instrument } from "./instruments.ts";
export declare const GENUINE_DATA: Readonly<Partial<Record<GenuineRoll | "consensus", WelteT98Instrument>>>;
export declare const DERIVED_DATA: Readonly<Partial<Record<DerivedPair, WelteT98Instrument>>>;
