import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRotateLeft } from "@fortawesome/free-solid-svg-icons";
import { motion as m } from "framer-motion";
import * as Tooltip from "@radix-ui/react-tooltip";
import SelectMenu from "./SelectMenu";

const TimeOffsetControls = ({
	userSettings,
	setUserSettings,
	offsetTimeBy,
	setOffsetTimeBy,
}) => {
	return (
		<m.div layout='position' className='offsetTime'>
			<div className='left'>
				<span>
					What {offsetTimeBy.sign === 1 ? "will be" : "was"} the time
				</span>
				<SelectMenu
					userSettings={userSettings}
					setUserSettings={setUserSettings}
					Items={["after", "before"]}
					offsetTimeBy={offsetTimeBy}
					setOffsetTimeBy={setOffsetTimeBy}
				/>
				{["day", "hour", "minute", "second"].map(unit => {
					const field = `${unit}s`;
					const value = offsetTimeBy[field];

					return (
						<label
							key={field}
							className={`offsetTimeInputGroup ${field}`}
						>
							<m.input
								type='number'
								className='offsetTimeInput'
								min={0}
								value={value.toString()}
								onFocus={e => e.target.select()}
								onChange={e => {
									const amount = Number(e.target.value);
									if (
										unit === "day" &&
										(!Number.isInteger(amount) || amount < 0)
									) {
										return;
									}

									setOffsetTimeBy(prev => ({
										...prev,
										[field]: amount,
									}));
									setUserSettings({
										...userSettings,
										offsetTimeBy: {
											...offsetTimeBy,
											[field]: amount,
										},
									});
								}}
								animate={{
									width: `${value.toString().length + 5}ch`,
								}}
							/>
							<span>
								{value === 1 ? unit : field}
								{unit === "second" ? "?" : ""}
							</span>
						</label>
					);
				})}
			</div>
			<div className='right'>
				<Tooltip.Provider>
					<Tooltip.Root>
						<Tooltip.Trigger asChild>
							<button
								className='resetOffsetButton'
								onClick={() => {
									const resetOffset = {
										days: 0,
										hours: 0,
										minutes: 0,
										seconds: 0,
										sign: 1,
									};
									setOffsetTimeBy(resetOffset);
									setUserSettings({
										...userSettings,
										offsetTimeBy: resetOffset,
									});
								}}
							>
								<FontAwesomeIcon icon={faArrowRotateLeft} />
							</button>
						</Tooltip.Trigger>
						<Tooltip.Portal>
							<Tooltip.Content
								className='TooltipContent'
								sideOffset={5}
							>
								Reset offset time settings
								<Tooltip.Arrow className='TooltipArrow' />
							</Tooltip.Content>
						</Tooltip.Portal>
					</Tooltip.Root>
				</Tooltip.Provider>
			</div>
		</m.div>
	);
};

export default TimeOffsetControls;
