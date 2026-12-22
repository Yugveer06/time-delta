import test from "node:test";
import assert from "node:assert/strict";
import { formatOffset, getRequestedDate, getDisplayUnits, toggleDisplayUnit, totalOffsetSeconds } from "../src/lib/timeOffset.js";

const format = (offset, units) => formatOffset(offset, units, "en-US");

test("converts the entire mixed offset into any selected unit combination", () => {
	const offset = { days: 4, hours: 4, minutes: 30 };
	assert.equal(format(offset, ["hours"]), "100.5 hours");
	assert.equal(format(offset, ["hours", "minutes"]), "100 hours 30 minutes");
	assert.equal(format(offset, ["days", "minutes"]), "4 days 270 minutes");
	assert.equal(format(offset, ["minutes", "days", "hours"]), "4 days 4 hours 30 minutes");
	assert.equal(format({ days: 4, hours: 4 }, ["hours"]), "100 hours");
});

test("shows every selected unit, including zero components", () => {
	assert.equal(format({ days: 5, hours: 5 }, ["hours", "minutes"]), "125 hours 0 minutes");
	assert.equal(format({ minutes: 1 }, ["days", "hours", "minutes", "seconds"]), "0 days 0 hours 1 minute 0 seconds");
	assert.equal(format({ seconds: 1 }, ["hours", "minutes"]), "≈ 0 hours 0.02 minutes");
	assert.equal(format({ days: 1 }, ["days", "seconds"]), "1 day 0 seconds");
	assert.equal(format({}, ["days", "hours", "minutes", "seconds"]), "");
});

test("overflow inputs are converted without mutation", () => {
	const offset = Object.freeze({ hours: 100, minutes: 90, seconds: 120 });
	assert.equal(format(offset, ["days", "hours", "minutes"]), "4 days 5 hours 32 minutes");
	assert.equal(format(offset, ["minutes"]), "6,092 minutes");
	assert.equal(totalOffsetSeconds(offset), 365520);
	assert.equal(offset.hours, 100);
	assert.equal(offset.minutes, 90);
});

test("rounds only the smallest selected unit and marks approximations", () => {
	assert.equal(format({ hours: 1, seconds: 1 }, ["hours", "minutes"]), "≈ 1 hour 0.02 minutes");
	assert.equal(format({ seconds: 1 }, ["hours"]), "≈ 0 hours");
	assert.equal(format({ seconds: 3618 }, ["hours"]), "≈ 1.01 hours");
	assert.equal(format({ seconds: 3599.9 }, ["hours", "minutes"]), "≈ 1 hour 0 minutes");
	assert.equal(format({ seconds: 30 }, ["minutes"]), "0.5 minutes");
	assert.equal(format({ seconds: 60 }, ["minutes"]), "1 minute");
	assert.equal(format({ seconds: 7200 }, ["hours"]), "2 hours");
	assert.equal(format({ minutes: 1, seconds: 1 }, ["minutes", "seconds"]), "1 minute 1 second");
});

test("zero offset hides the result and selections always retain at least one unit", () => {
	assert.equal(format({}, ["hours"]), "");
	assert.equal(getRequestedDate(new Date(), { sign: 1 }), null);
	assert.deepEqual(getDisplayUnits(undefined), ["hours", "minutes"]);
	assert.deepEqual(getDisplayUnits([]), ["hours", "minutes"]);
	assert.deepEqual(getDisplayUnits(["minutes", "days"]), ["days", "minutes"]);
	assert.deepEqual(toggleDisplayUnit(["hours"], "hours"), ["hours"]);
	assert.deepEqual(toggleDisplayUnit(["hours"], "days"), ["days", "hours"]);
	assert.deepEqual(toggleDisplayUnit(["days", "hours"], "days"), ["hours"]);
});

test("one day is exactly 24 elapsed hours across spring and fall DST in multiple zones", () => {
	const wallTime = (date, timeZone) => new Intl.DateTimeFormat("en-GB", {
		timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23",
	}).format(date);

	for (const [zone, spring, fall] of [
		["Europe/Berlin", "2026-03-28T11:00:00Z", "2026-10-24T10:00:00Z"],
		["America/New_York", "2026-03-07T17:00:00Z", "2026-10-31T16:00:00Z"],
	]) {
		for (const [iso, expected] of [[spring, "13:00"], [fall, "11:00"]]) {
			const base = new Date(iso);
			const after = getRequestedDate(base, { days: 1, sign: 1 });
			assert.equal(after - base, 86400000);
			assert.equal(wallTime(base, zone), "12:00");
			assert.equal(wallTime(after, zone), expected);
			assert.equal(getRequestedDate(after, { days: 1, sign: -1 }).getTime(), base.getTime());
			assert.equal(getRequestedDate(base, { hours: 24, sign: 1 }).getTime(), after.getTime());
		}
	}
});
