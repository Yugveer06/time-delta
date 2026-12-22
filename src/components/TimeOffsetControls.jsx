import React, { useId, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRotateLeft, faCopy, faCheck } from "@fortawesome/free-solid-svg-icons";
import { motion as m } from "framer-motion";
import { offsetUnits, getDisplayUnits, toggleDisplayUnit, formatOffset } from "../lib/timeOffset";

const TimeOffsetControls = ({
	userSettings,
	setUserSettings,
	offsetTimeBy,
	setOffsetTimeBy,
}) => {
	const id = useId();
	const [inputValues, setInputValues] = useState({});
	const [copyFeedback, setCopyFeedback] = useState("");
	const displayUnits = getDisplayUnits(userSettings.offsetDisplayUnits);
	const result = formatOffset(offsetTimeBy, displayUnits);

	const toggleUnit = key => {
		setCopyFeedback("");
		setUserSettings({
			...userSettings,
			offsetDisplayUnits: toggleDisplayUnit(displayUnits, key),
		});
	};

	const copyResult = async () => {
		try {
			await navigator.clipboard.writeText(result);
			setCopyFeedback("Copied");
		} catch {
			setCopyFeedback("Copy failed");
		}
	};

	const updateOffset = changes => {
		setCopyFeedback("");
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
					onClick={() => {
						setInputValues({});
						updateOffset({
							days: 0,
							hours: 0,
							minutes: 0,
							seconds: 0,
							sign: 1,
						});
					}}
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
				{offsetUnits.map(({ key: field, label }) => {
					const inputId = `${id}-${field}`;
					const isDays = field === "days";
					const value = inputValues[field] ?? offsetTimeBy[field];

					return (
						<div key={field} className='offsetTimeInputGroup'>
							<label htmlFor={inputId}>{label}</label>
							<input
								id={inputId}
								type='number'
								className='offsetTimeInput'
								min={0}
								value={value}
								step={isDays ? 1 : "any"}
								onFocus={e => e.target.select()}
								onChange={e => {
									const rawValue = e.target.value;
									const amount = Number(rawValue);
									if (!Number.isFinite(amount) || amount < 0 || (isDays && !Number.isInteger(amount))) {
										return;
									}
									setInputValues(prev => ({ ...prev, [field]: rawValue }));
									updateOffset({ [field]: amount });
								}}
							/>
						</div>
					);
				})}
			</div>
			<div className='offsetTimeTotal'>
				<div className='offsetTimeTotalRow'>
					<span id={`${id}-total-label`}>Show total as</span>
					<div className='offsetTimeUnitToggles' role='group' aria-labelledby={`${id}-total-label`}>
						{offsetUnits.map(({ key, label }) => (
							<button
								key={key}
								type='button'
								aria-pressed={displayUnits.includes(key)}
								aria-disabled={displayUnits.length === 1 && displayUnits.includes(key)}
								onClick={() => toggleUnit(key)}
							>
								{label}
							</button>
						))}
					</div>
				</div>
				<div className='offsetTimeResult' hidden={!result}>
					<output
						className='offsetTimeEquivalent'
						htmlFor={offsetUnits.map(({ key }) => `${id}-${key}`).join(" ")}
						aria-live='polite'
					>
						{result}
					</output>
					<button
						type='button'
						className='copyOffsetButton'
						aria-label='Copy total offset'
						onClick={copyResult}
					>
						<FontAwesomeIcon icon={copyFeedback === "Copied" ? faCheck : faCopy} />
						<span role='status'>{copyFeedback || "Copy"}</span>
					</button>
				</div>
			</div>
		</m.section>
	);
};

export default TimeOffsetControls;
