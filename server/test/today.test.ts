import { afterEach, expect, test } from "bun:test";
import { today } from "../src/lib/schedule.js";

const EVENING = new Date("2026-12-23T02:00:00Z"); // 6 pm on Dec 22 in Los Angeles

const zone = process.env.HOME_TIME_ZONE;
afterEach(() => {
  if (zone === undefined) delete process.env.HOME_TIME_ZONE;
  else process.env.HOME_TIME_ZONE = zone;
});

test("the zone comes from HOME_TIME_ZONE", () => {
  process.env.HOME_TIME_ZONE = "America/Los_Angeles";
  expect(today(EVENING)).toBe("2026-12-22");
});

test("today is the home's date, not UTC's", () => {
  expect(today(EVENING, "America/Los_Angeles")).toBe("2026-12-22");
  expect(today(new Date("2026-12-22T12:00:00Z"), "Pacific/Kiritimati")).toBe("2026-12-23");
});

test("without a time zone, or with an unknown one, today is UTC's date", () => {
  expect(today(EVENING, "")).toBe("2026-12-23");
  expect(today(EVENING, "Mars/Olympus")).toBe("2026-12-23");
});
