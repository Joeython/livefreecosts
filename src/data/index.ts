import type { Flag, Legislator } from "../types";
import flagsJson from "./flags.json";
import legislatorsJson from "./legislators.json";
import townsJson from "./towns.json";

export const FLAGS = flagsJson as Flag[];
export const LEGISLATORS = legislatorsJson as Legislator[];
/** Marker position for each flagged town: [lat, lng] (Census gazetteer internal point). */
export const TOWN_POINTS = townsJson as unknown as Record<string, [number, number]>;
