import React from "react";
import { AnimatePresence, motion as m } from "framer-motion";
import TimelineDisplay from "./TimelineDisplay";
import TimeEditPopover from "./TimeEditPopover";
import TimezoneAdditionalInfo from "./TimezoneAdditionalInfo";

const SystemClockDisplay = ({
	currentTimeZone,
	systemTimezoneData,
	date,
	requestedDate,
	hourFormat,
	onDateChange,
	isCustomTime,
	sourceTimezone,
}) => {
	return (
		<div className='default timezone'>
			<div className='top'>
				<div className='label'>System Clock</div>
			</div>
			<div className='bottom'>
				<div className='left'>
					<h2 className='timeZoneNameOfDefaultTimeZone'>
						{currentTimeZone}
					</h2>
					<div className='timeAndDate current'>
						<div
							style={{
								display: "flex",
								justifyContent: "space-between",
								alignItems: "flex-start",
							}}
						>
							<div>
								<span className='label'>
									{isCustomTime
										? "Custom Time and Date: "
										: "Current Time and Date: "}
								</span>
								<span className='time'>
									{date
										.toLocaleTimeString([], {
											hour: "2-digit",
											minute: "2-digit",
											second: "2-digit",
											hour12: hourFormat === 12,
										})
										.replace(
											hourFormat === 12 ? /^00/ : /^24/,
											hourFormat === 12 ? "12" : "00"
										)}
								</span>
								<span className='date'>
									{", " +
										date.toLocaleDateString([], {
											weekday: "long",
											year: "numeric",
											month: "long",
											day: "numeric",
										})}
								</span>
							</div>
							<div style={{ display: "flex", gap: "6px" }}>
								{systemTimezoneData && (
									<TimezoneAdditionalInfo
										addedTimeZone={systemTimezoneData}
									/>
								)}
								<TimeEditPopover
									currentDate={date}
									onDateChange={onDateChange}
									isCustomTime={isCustomTime}
									sourceTimezone={sourceTimezone}
								/>
							</div>
						</div>
						<TimelineDisplay date={date} />
					</div>
					<AnimatePresence mode='wait'>
						{requestedDate && (
							<m.div
								initial={{
									opacity: 0,
									height: 0,
									marginTop: 0,
								}}
								animate={{
									opacity: 1,
									height: "auto",
									marginTop: 16,
								}}
								exit={{ opacity: 0, height: 0, marginTop: 0 }}
								className='timeAndDate requested'
							>
								<span className='label'>
									Requested Time and Date:{" "}
								</span>
								<span className='time'>
									{requestedDate
										.toLocaleTimeString([], {
											timeZone: currentTimeZone,
											hour: "2-digit",
											minute: "2-digit",
											second: "2-digit",
											hour12: hourFormat === 12,
										})
										.replace(
											hourFormat === 12 ? /^00/ : /^24/,
											hourFormat === 12 ? "12" : "00"
										)}
								</span>
								<span className='date'>
									{", " +
										requestedDate.toLocaleDateString([], {
											timeZone: currentTimeZone,
											weekday: "long",
											year: "numeric",
											month: "long",
											day: "numeric",
										})}
								</span>
								<TimelineDisplay
									date={requestedDate}
									type='requested'
									timeZone={currentTimeZone}
								/>
							</m.div>
						)}
					</AnimatePresence>
				</div>
				<div className='right'></div>
			</div>
		</div>
	);
};

export default SystemClockDisplay;
