import englandParishData from "./data/englandParishes.json";

export const cphRegex = /^(\d{2})\/(\d{3})\/(\d{4})$/;

export type CPHRegion = "England" | "Wales" | "Scotland" | "Unknown";

export interface CPHDetails {
  countyCode: string;
  parishCode: string;
  holdingNumber: string;
  region: CPHRegion;
  countyName?: string;
  parishName?: string;
}

type EnglandParishDataset = Record<
  string,
  {
    countyName: string;
    parishes: Record<string, string>;
  }
>;

const ENGLAND_PARISHES = englandParishData as EnglandParishDataset;

export const isValidCPH = (value: string): boolean => {
  return CPH.isValid(value);
};

export default class CPH {
  static regex = cphRegex;

  static parse(value: string): CPH {
    return new CPH(value);
  }

  static isValid(value: string): boolean {
    if (typeof value !== "string") {
      return false;
    }
    const trimmed = value.trim();
    if (!trimmed) {
      return false;
    }
    return CPH.regex.test(trimmed);
  }

  static regionForCountyCode(countyCode: string): CPHRegion {
    const numeric = Number.parseInt(countyCode, 10);
    if (Number.isNaN(numeric)) {
      return "Unknown";
    }

    if (numeric >= 10 && numeric <= 51) {
      return "England";
    }

    if (numeric >= 52 && numeric <= 60) {
      return "Wales";
    }

    if (numeric >= 61 && numeric <= 98) {
      return "Scotland";
    }

    if (numeric >= 1 && numeric <= 9 && ENGLAND_PARISHES[countyCode]) {
      return "England";
    }

    return "Unknown";
  }

  private readonly _raw: string;
  private readonly _normalised: string;
  private readonly _details: CPHDetails | null;

  constructor(value: string) {
    this._raw = value;
    const trimmed = typeof value === "string" ? value.trim() : "";
    this._normalised = trimmed;

    if (!trimmed) {
      this._details = null;
      return;
    }

    const match = trimmed.match(CPH.regex);
    if (!match) {
      this._details = null;
      return;
    }

    const [, countyCode, parishCode, holdingNumber] = match;

    const region = CPH.regionForCountyCode(countyCode);
    let countyName: string | undefined;
    let parishName: string | undefined;

    if (region === "England") {
      const countyData = ENGLAND_PARISHES[countyCode];
      if (countyData) {
        countyName = countyData.countyName;
        parishName = countyData.parishes[parishCode];
      }
    }

    this._details = {
      countyCode,
      parishCode,
      holdingNumber,
      region,
      countyName,
      parishName,
    };
  }

  isValid(): boolean {
    return this._details !== null;
  }

  get raw(): string {
    return this._raw;
  }

  get normalised(): string {
    return this._normalised;
  }

  get countyCode(): string | undefined {
    return this._details?.countyCode;
  }

  get parishCode(): string | undefined {
    return this._details?.parishCode;
  }

  get holdingNumber(): string | undefined {
    return this._details?.holdingNumber;
  }

  get region(): CPHRegion | undefined {
    return this._details?.region;
  }

  get countyName(): string | undefined {
    return this._details?.countyName;
  }

  get parishName(): string | undefined {
    return this._details?.parishName;
  }

  details(): CPHDetails | null {
    return this._details;
  }

  toString(): string {
    if (!this.isValid()) {
      return "Invalid CPH";
    }
    return this._normalised;
  }
}
