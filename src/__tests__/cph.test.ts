import { describe, expect, test } from "vitest";
import CPH, { cphRegex, isValidCPH } from "../cph";

describe("CPH parsing and metadata", () => {
  test("recognises valid CPH format", () => {
    expect(cphRegex.test("10/123/4567")).toBe(true);
    expect(isValidCPH("10/123/4567")).toBe(true);
    expect(CPH.isValid("10/123/4567")).toBe(true);
  });

  test("rejects invalid CPH format", () => {
    const invalidSamples = ["10-123-4567", "101/123/4567", "10/12/4567", "10/123/456", "", "  "];
    for (const sample of invalidSamples) {
      expect(isValidCPH(sample)).toBe(false);
      expect(CPH.isValid(sample)).toBe(false);
      const parsed = CPH.parse(sample);
      expect(parsed.isValid()).toBe(false);
      expect(parsed.toString()).toBe("Invalid CPH");
    }
  });

  test("provides county and parish details for England CPH", () => {
    const cph = CPH.parse("10/100/1234");
    expect(cph.isValid()).toBe(true);
    expect(cph.region).toBe("England");
    expect(cph.countyCode).toBe("10");
    expect(cph.countyName).toBe("DEVON");
    expect(cph.parishCode).toBe("100");
    expect(cph.parishName).toBe("MANATON");
    expect(cph.holdingNumber).toBe("1234");
    expect(cph.toString()).toBe("10/100/1234");

    const details = cph.details();

    expect(details).not.toBeNull();
    expect(details).toMatchObject({
      region: "England",
      countyCode: "10",
      parishCode: "100",
      countyName: "DEVON",
      parishName: "MANATON",
      holdingNumber: "1234",
    });
  });

  test("handles English CPH with missing parish entry gracefully", () => {
    const cph = CPH.parse("10/999/1234");
    expect(cph.isValid()).toBe(true);
    expect(cph.region).toBe("England");
    expect(cph.countyName).toBe("DEVON");
    expect(cph.parishName).toBeUndefined();
  });

  test("understands Welsh and Scottish prefixes", () => {
    const welsh = CPH.parse("52/123/4567");
    expect(welsh.isValid()).toBe(true);
    expect(welsh.region).toBe("Wales");
    expect(welsh.countyName).toBeUndefined();

    const scottish = CPH.parse("61/123/4567");
    expect(scottish.isValid()).toBe(true);
    expect(scottish.region).toBe("Scotland");
    expect(scottish.countyName).toBeUndefined();
  });

  test("supports legacy leading zero county codes when data exists", () => {
    const cph = CPH.parse("01/001/5678");
    expect(cph.isValid()).toBe(true);
    expect(cph.region).toBe("England");
    expect(cph.countyName).toBe("BEDFORD");
    expect(cph.parishName).toBe("FLITTON AND GREENFIELD");
  });
});
