import { AnimatePresence, Reorder } from "framer-motion";
import AddedTimeZoneItem from "./AddedTimeZoneItem";
import LoadingSpinner from "./LoadingSpinner";
import SystemClockDisplay from "./SystemClockDisplay";
import moment from "moment-timezone";

const AddedTimeZonesList = ({
	userSettings,
	setUserSettings,
	currentTimeZone,
	hourFormat,
	offsetTimeBy,
	addedTimeZones,
	setAddedTimeZones,
	isFetchingTimeZone,
	spinnerText,
	date,
	globalTimeOverride,
	handleGlobalTimeChange,
	systemTimezoneData,
}) => {
	function convertTimeZone(date, fromTimeZone, toTimeZone) {
		// If source and target are the same, just return the date
		if (fromTimeZone === toTimeZone) {
			return date;
		}

		// Use moment-timezone for accurate timezone conversion
		// Get the absolute time as a moment object in the source timezone
		const sourceMoment = moment.tz(date, fromTimeZone);

		// Convert to target timezone and extract the local time components
		const targetMoment = sourceMoment.clone().tz(toTimeZone);

		// Create a new Date object with the target timezone's local time
		return new Date(
			targetMoment.year(),
			targetMoment.month(),
			targetMoment.date(),
			targetMoment.hours(),
			targetMoment.minutes(),
			targetMoment.seconds(),
			targetMoment.milliseconds()
		);
	}

	// Helper to get a Date object that represents the time in targetTimezone
	// but in the  local browser's timezone context (for display purposes)
	function getShiftedDate(absoluteDate, targetTimezone) {
		return new Date(
			absoluteDate.toLocaleString("en-US", { timeZone: targetTimezone })
		);
	}

	const { days, hours, minutes, seconds, sign } = offsetTimeBy;
	const hasOffset = Boolean(days || hours || minutes || seconds);

	function getRequestedDate(date) {
		if (!hasOffset) return null;

		const result = new Date(date.getTime());
		if (days) result.setDate(result.getDate() + days * sign);
		result.setHours(result.getHours() + hours * sign);
		result.setMinutes(result.getMinutes() + minutes * sign);
		result.setSeconds(result.getSeconds() + seconds * sign);
		return result;
	}

	const handleRemoveTimeZone = addedTimeZone => {
		setAddedTimeZones(prev => {
			return prev.filter(item => item !== addedTimeZone);
		});
		setUserSettings({
			...userSettings,
			addedTimeZones: addedTimeZones.filter(
				item => item !== addedTimeZone
			),
		});
	};

	const systemDate = globalTimeOverride
		? getShiftedDate(globalTimeOverride, currentTimeZone)
		: date;

	return (
		<div className='addedTimeZones'>
			<SystemClockDisplay
				currentTimeZone={currentTimeZone}
				systemTimezoneData={systemTimezoneData}
				date={systemDate}
				requestedDate={getRequestedDate(systemDate)}
				hourFormat={hourFormat}
				onDateChange={handleGlobalTimeChange}
				isCustomTime={globalTimeOverride !== null}
				sourceTimezone={currentTimeZone}
			/>

			{addedTimeZones.length > 0 && (
				<Reorder.Group
					axis='y'
					values={addedTimeZones}
					onReorder={e => {
						setAddedTimeZones(e);
						setUserSettings({ ...userSettings, addedTimeZones: e });
					}}
				>
					<AnimatePresence mode='popLayout'>
						{addedTimeZones.map((addedTimeZone, i) => {
							const timezoneKey = JSON.stringify(addedTimeZone);
							const timeZoneName =
								addedTimeZone.timezone ||
								(addedTimeZone.states &&
									addedTimeZone.states[0].cities &&
									addedTimeZone.states[0].cities[0].timezone);

							// Get the display date for this timezone
							const displayDate = globalTimeOverride
								? getShiftedDate(
										globalTimeOverride,
										timeZoneName
								  )
								: convertTimeZone(
										date,
										currentTimeZone,
										timeZoneName
								  );

							return (
								<AddedTimeZoneItem
									key={timezoneKey}
									addedTimeZone={addedTimeZone}
									date={displayDate}
									requestedDate={getRequestedDate(displayDate)}
									hourFormat={hourFormat}
									onRemove={() =>
										handleRemoveTimeZone(addedTimeZone)
									}
									onDateChange={handleGlobalTimeChange}
									isCustomTime={globalTimeOverride !== null}
									sourceTimezone={timeZoneName}
								/>
							);
						})}
					</AnimatePresence>
				</Reorder.Group>
			)}

			{isFetchingTimeZone && <LoadingSpinner spinnerText={spinnerText} />}
		</div>
	);
};

export default AddedTimeZonesList;
