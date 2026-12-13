// Shapes of the editable JSON files in src/data. See src/data/SCHEMA.md.

export type Criterion = "tax" | "reg" | "restrict";
export type Role = "prime" | "co";
export type Session = "2026" | "2027";
export type SessionFilter = "all" | Session;
export type BillStatus = "active" | "signed" | "failed";
export type Outcome = "killed" | "signed" | "vetoed" | "override" | "interim-study" | "unconfirmed" | "lsr-filed" | "withdrawn" | "other";

export interface Evidence {
  /** Verbatim quote from bill text, fiscal note, or LSR title. */
  q: string;
  /** Where the quote comes from, e.g. "Bill text, sec. 1 (RSA 78-A:6, I)". */
  src: string;
}

export interface Sponsor {
  /** Legislator id (official General Court person id). Must exist in legislators.json. */
  id: string;
  role: Role;
}

export interface Flag {
  id: string;
  session: Session;
  provisional: boolean;
  num: string;
  /**
   * Optional LSR id (e.g. "2027-0047") kept on a bill that started as an LSR and later got an official
   * bill number. The flag's `id` stays the LSR id so links keep working. See SCHEMA.md.
   */
  lsr?: string;
  title: string;
  town: string;
  county: string;
  criteria: Criterion[];
  sponsors: Sponsor[];
  evidence: Evidence[];
  fiscal: string;
  status: string;
  outcome: Outcome;
  /** Normalized status bucket for the map filter: active | signed | failed. */
  billStatus: BillStatus;
  /** Optional label, e.g. "status unconfirmed" or "2027 LSR, pre-filing". */
  statusNote?: string;
  textUrl: string;
  statusUrl: string;
  note?: string;
  /** Optional short note for a rule that applies only in one place, e.g. "applies only in public areas of state buildings". */
  placeNote?: string;
}

export interface Legislator {
  id: string;
  last: string;
  first: string;
  honor: string;
  /** Copied verbatim from the official roster. Displayed as a plain field only. */
  party: string;
  chamber: "House" | "Senate";
  district: string;
  towns: string;
  /** Official count of HB + SB filed as prime sponsor in the 2026 session, or null if unverified. */
  y2026: number | null;
  /** Official count of 2027 LSRs filed as prime sponsor, or null if unverified. */
  y2027: number | null;
  pageUrl: string;
}
