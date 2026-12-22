import React, { useId } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRotateLeft } from "@fortawesome/free-solid-svg-icons";
import { motion as m } from "framer-motion";

const TimeOffsetControls = ({
	userSettings,
	setUserSettings,
	offsetTimeBy,
	setOffsetTimeBy,
}) => {
	const id = useId();

	const updateOffset = changes => {
		setOffsetTimeBy(prev => ({ ...prev, ...changes }));
		setUserSettings({
			...userSettings,
			offsetTimeBy: { ...offsetTimeBy, ...changes },
		});
	};

	return (
		<m.section
			layout='position'
			className='offsetTime'
			aria-labelledby={`${id}-heading`}
		>
			<div className='offsetTimeHeader'>
				<h2 id={`${id}-heading`}>Time offset</h2>
				<button
					type='button'
					className='resetOffsetButton'
					aria-label='Reset time offset'
					onClick={() =>
						updateOffset({
							days: 0,
							hours: 0,
							minutes: 0,
							seconds: 0,
							sign: 1,
						})
					}
				>
					<FontAwesomeIcon icon={faArrowRotateLeft} />
					Reset
				</button>
			</div>
			<div className='offsetTimeDirection' role='group' aria-label='Offset direction'>
				{[
					{ label: "After", sign: 1 },
					{ label: "Before", sign: -1 },
				].map(({ label, sign }) => (
					<button
						key={sign}
						type='button'
						aria-pressed={offsetTimeBy.sign === sign}
						onClick={() => updateOffset({ sign })}
					>
						{label}
					</button>
				))}
			</div>
			<div className='offsetTimeFields'>
				{["Days", "Hours", "Minutes", "Seconds"].map(label => {
					const field = label.toLowerCase();
					const inputId = `${id}-${field}`;
					const isDays = field === "days";
					const value = offsetTimeBy[field];

					return (
						<div key={field} className='offsetTimeInputGroup'>
							<label htmlFor={inputId}>{label}</label>
							<input
								id={inputId}
								type='number'
								className='offsetTimeInput'
								min={0}
								value={value.toString()}
								aria-describedby={isDays ? `${id}-day-hours` : undefined}
								onFocus={e => e.target.select()}
								onChange={e => {
									const amount = Number(e.target.value);
									if (isDays && (!Number.isInteger(amount) || amount < 0)) {
										return;
									}
									updateOffset({ [field]: amount });
								}}
							/>
							{isDays && (
								<output
									id={`${id}-day-hours`}
									htmlFor={inputId}
									className='offsetTimeEquivalent'
									title='24 hours per day; calendar offsets may vary across daylight saving changes.'
								>
									= {(value * 24).toLocaleString()} hours
								</output>
							)}
						</div>
					);
				})}
			</div>
		</m.section>
	);
};

export default TimeOffsetControls;
