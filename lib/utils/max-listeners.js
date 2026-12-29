import {addAbortListener} from 'node:events';

// Temporarily increase the maximum number of listeners on an eventEmitter
export const incrementMaxListeners = (eventEmitter, maxListenersIncrement, signal) => {
	const maxListeners = eventEmitter.getMaxListeners();
	if (maxListeners === 0 || maxListeners === Infinity) {
		return;
	}

	eventEmitter.setMaxListeners(maxListeners + maxListenersIncrement);
	addAbortListener(signal, () => {
		const currentMaxListeners = eventEmitter.getMaxListeners();
		// The limit may have been reset to unlimited (0/Infinity) or lowered
		// externally while the increment was active. In that case, the current
		// value is not ours to decrement: subtracting would either throw a
		// RangeError (negative result) or overwrite the external setting.
		if (currentMaxListeners === 0 || currentMaxListeners === Infinity || currentMaxListeners <= maxListenersIncrement) {
			return;
		}

		eventEmitter.setMaxListeners(currentMaxListeners - maxListenersIncrement);
	});
};
