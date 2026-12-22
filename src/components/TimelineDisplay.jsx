import React from "react";
import { motion as m } from "framer-motion";

const TimelineDisplay = ({ date, type = "current", timeZone }) => {
	// Requested dates are absolute timestamps; use their target zone's wall clock
	// to position them on the 0–24 hour timeline, even on DST transition days.
	const parts = timeZone && new Intl.DateTimeFormat("en-US", {
		timeZone,
		hourCycle: "h23",
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit",
	}).formatToParts(date);
	const hour = parts ? Number(parts.find(part => part.type === "hour").value) : date.getHours();
	return (
		<div className={`timeline ${type}`}>
			<div className='line'>
				<div className='numbers'>
					{[...Array(25).keys()].map(e => {
						return (
							<span
								className={
									hour === e
										? "highlighted"
										: null
								}
								key={e}
							>
								{e}
							</span>
						);
					})}
				</div>
			</div>
			<m.div
				className='circle'
				animate={{
					width: (() => {
						if (parts) {
							const minute = Number(parts.find(part => part.type === "minute").value);
							const second = Number(parts.find(part => part.type === "second").value);
							return ((hour * 3600 + minute * 60 + second) / 86400) * 100 + "%";
						}
						// Get the timestamp for the current time
						const currentTime = date.getTime();
						// Create a new Date object set to the start of the day (midnight)
						const startOfDay = new Date(date);
						startOfDay.setHours(0, 0, 0, 0);
						const startOfDayTime = startOfDay.getTime();
						// Calculate seconds elapsed since midnight
						const elapsedSeconds =
							(currentTime - startOfDayTime) / 1000;
						// Calculate percentage of the day (24 * 60 * 60 = 86400 seconds in a day)
						const percentage = (elapsedSeconds / 86400) * 100;
						return percentage + "%";
					})(),
				}}
			></m.div>
		</div>
	);
};

export default TimelineDisplay;
