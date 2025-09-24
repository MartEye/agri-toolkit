import { describe, expect, test } from "vitest";
import EarTag from "../eartag";

describe("eartag parsing and serialising", () => {
  test("simple tag", () => {
    let tag = EarTag.parse("UK 1701234 56789");
    expect(tag.toString()).toMatchInlineSnapshot(`"UK 1701234 56789"`);
  });
  test("dutch tag", () => {
    let tag = EarTag.parse("NL 1701234 56789");
    expect(tag.toString()).toMatchInlineSnapshot(`"NL 1701234 56789"`);
  });
  test("dutch ISO tag", () => {
    let tag = EarTag.parse("1102000528224750820315240508152013");
    expect(tag.toString()).toMatchInlineSnapshot(`"NL 2247508 20315"`);
  });
  test("french tag", () => {
    let tag = EarTag.parse("FR 1701234 56789");
    expect(tag.toString()).toMatchInlineSnapshot(`"FR 1701234 56789"`);
  });
  test("french ISO tag", () => {
    let tag = EarTag.parse("1102000250224750820315240508152013");
    expect(tag.toString()).toMatchInlineSnapshot(`"FR 2247508 20315"`);
  });
  test("deutsch tag", () => {
    let tag = EarTag.parse("DE 1701234 56789");
    expect(tag.toString()).toMatchInlineSnapshot(`"DE 1701234 56789"`);
  });
  test("deutsch ISO tag", () => {
    let tag = EarTag.parse("1102000276224750820315240508152013");
    expect(tag.toString()).toMatchInlineSnapshot(`"DE 2247508 20315"`);
  });
  test("belgian tag", () => {
    let tag = EarTag.parse("BE 1701234 56789");
    expect(tag.toString()).toMatchInlineSnapshot(`"BE 1701234 56789"`);
  });
  test("belgian ISO tag", () => {
    let tag = EarTag.parse("1102000056224750820315240508152013");
    expect(tag.toString()).toMatchInlineSnapshot(`"BE 2247508 20315"`);
  });

  test("ni tag", () => {
    let tag = EarTag.parse("XI 1701234 56790");
    expect(tag.toString()).toMatchInlineSnapshot(`"XI 1701234 56790"`);
  });

  test("ISO 24631 with trailing characters", () => {
    let tag = EarTag.parse("1102000372224750820315240508152013");
    expect(tag.toString()).toMatchInlineSnapshot(`"IE 2247508 20315"`);
  });

  test("ISO 24631 with trailing characters and spaces", () => {
    let tag = EarTag.parse("1102000372224750820315240508152013      ");
    expect(tag.toString()).toMatchInlineSnapshot(`"IE 2247508 20315"`);
  });

  test("ISO 24631 without trailing characters", () => {
    let tag = EarTag.parse("1102000372224750820315");
    expect(tag.toString()).toMatchInlineSnapshot(`"IE 2247508 20315"`);

    let tag2 = EarTag.parse("1004000826071234512345");
    expect(tag2.toString()).toMatchInlineSnapshot(`"UK 0712345 12345"`);
  });

  test("UK ASCII15", () => {
    let tag = EarTag.parse("826930077650225");
    expect(tag.toString()).toMatchInlineSnapshot(`"UK 9300776 50225"`);
  });

  test("UK ASCII16", () => {
    //16 digits and starts with a 0 (for animals)
    let tag = EarTag.parse("0826930077650225");
    expect(tag.toString()).toMatchInlineSnapshot(`"UK 9300776 50225"`);
  });

  test("NLIS", () => {
    let tag = EarTag.parse("372 224750820315");
    expect(tag.toString()).toMatchInlineSnapshot(`"IE 2247508 20315"`);
  });

  test("straight formatting", () => {
    expect(EarTag.format("UK 1701234 56789")).toBe("UK 1701234 56789");
    expect(EarTag.format("XI 1701234 56790")).toBe("XI 1701234 56790");
    expect(EarTag.format("1102000372224750820315240508152013")).toBe("IE 2247508 20315");
    expect(EarTag.format("1102000372224750820315")).toBe("IE 2247508 20315");
    expect(EarTag.format("1004000826071234512345")).toBe("UK 0712345 12345");
    expect(EarTag.format("826930077650225")).toBe("UK 9300776 50225");
    expect(EarTag.format("0826930077650225")).toBe("UK 9300776 50225");
    expect(EarTag.format("372 224750820315")).toBe("IE 2247508 20315");
  });

  test("ISO formatting", () => {
    let t = EarTag.parse("1102000372224750820315240508152013");
    expect(t.toISO24631()).toBe("1 1 02 00 0 372 2247508 20315");
  });

  test("Handle non printable chars", () => {
    let t = EarTag.parse(
      "\x00\x01\x02\x03\x04\x05\x06\x07\x08\x09\x0A\x0B\x0C\x0D\x0E\x0F1102000372224750820315240508152013\r\n"
    );
    expect(t.toString()).toBe("IE 2247508 20315");
  });

  test("Skipping first zero", () => {
    let t = EarTag.parse("UK105574 13359");
    expect(t.toString()).toBe("UK 0105574 13359");
  });

  test("fallback to country if not specified", () => {
    let tag = EarTag.parse("930077650225", "UK");
    expect(tag.toString()).toBe("UK 9300776 50225");
  });

  test("Missing first zero and country prefix", () => {
    let t = EarTag.parse("440779 14522", "UK");
    expect(t.toString()).toBe("UK 0440779 14522");

    let tBe = EarTag.parse("170123456789", "BE");
    expect(tBe.toString()).toBe("BE 1701234 56789");

    let tIreland = EarTag.parse("224750820315", "IE");
    expect(tIreland.toString()).toBe(`IE 2247508 20315`);
  });

  test("Missing first zero and country prefix", () => {
    expect(EarTag.format("440779 14522", "UK")).toBe("UK 0440779 14522");

    expect(EarTag.format("170123456789", "BE")).toBe("BE 1701234 56789");

    expect(EarTag.format("224750820315", "IE")).toBe(`IE 2247508 20315`);
  });

  test("get countryCodesByNumber", () => {
    let countryCodesByNumber = EarTag.countryCodesByNumber;
    expect(countryCodesByNumber).toMatchObject({
      372: "IE",
      826: "UK",
      899: "XI",
    });
  });

  test("print as ISO24631", () => {
    let t = EarTag.parse("UK 0056201 35704");
    expect(t.toISO24631()).toBe("1 0 04 00 0 826 0056201 35704");
  });
});
