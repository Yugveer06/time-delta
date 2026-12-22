export const offsetUnits = [
	{ key: "days", label: "Days", singular: "day", seconds: 86400 },
	{ key: "hours", label: "Hours", singular: "hour", seconds: 3600 },
	{ key: "minutes", label: "Minutes", singular: "minute", seconds: 60 },
	{ key: "seconds", label: "Seconds", singular: "second", seconds: 1 },
];

const defaultUnits = ["hours", "minutes"];

export function getDisplayUnits(selection) {
	const units = Array.isArray(selection)
		? offsetUnits.filter(unit => selection.includes(unit.key)).map(unit => unit.key)
		: [];
	return units.length ? units : defaultUnits;
}

export function toggleDisplayUnit(selection, key) {
	const units = getDisplayUnits(selection);
	if (units.includes(key)) {
		return units.length === 1 ? units : units.filter(unit => unit !== key);
	}
	return getDisplayUnits([...units, key]);
}

export function totalOffsetSeconds(offset) {
	return offsetUnits.reduce((total, unit) => total + (offset[unit.key] ?? 0) * unit.seconds, 0);
}

export function formatOffset(offset, selection, locale) {
	const total = totalOffsetSeconds(offset);
	if (!total || !Number.isFinite(total)) return "";

	const selected = getDisplayUnits(selection);
	const units = offsetUnits.filter(unit => selected.includes(unit.key));
	const smallest = units[units.length - 1];
	// Round only at the smallest selected unit's precision, then decompose.
	// This also carries a rounded 60 minutes into the selected hours unit.
	const exact = Math.abs(total) * 100 / smallest.seconds;
	const rounded = Math.round(exact);
	const approximate = Math.abs(exact - rounded) > Number.EPSILON * Math.max(1, exact);
	let remaining = rounded;
	const parts = [];

	for (const unit of units) {
		const ratio = unit.seconds / smallest.seconds * 100;
		const value = unit === smallest
			? remaining / 100
			: Math.floor(remaining / ratio);
		remaining -= value * ratio;
		if (value || (unit === smallest && !parts.length)) {
			parts.push(`${value.toLocaleString(locale, { maximumFractionDigits: 2 })} ${unit.singular}${value === 1 ? "" : "s"}`);
		}
	}

	return `${approximate ? "≈ " : ""}${total < 0 ? "-" : ""}${parts.join(" ")}`;
}

export function getRequestedDate(date, offset) {
	const seconds = totalOffsetSeconds(offset);
	if (!seconds || !Number.isFinite(seconds)) return null;
	const requested = new Date(date.getTime() + seconds * 1000 * offset.sign);
	return Number.isNaN(requested.getTime()) ? null : requested;
}
