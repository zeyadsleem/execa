import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {setImmediate} from 'node:timers/promises';
import test from 'node:test';
import {incrementMaxListeners} from '../../lib/utils/max-listeners.js';

test('incrementMaxListeners restores the original limit on abort', async () => {
	const eventEmitter = new EventEmitter();
	const controller = new AbortController();
	incrementMaxListeners(eventEmitter, 5, controller.signal);
	assert.equal(eventEmitter.getMaxListeners(), 15);
	controller.abort();
	await setImmediate();
	assert.equal(eventEmitter.getMaxListeners(), 10);
});

test('incrementMaxListeners does not throw when the limit is reset to 0 before abort', async () => {
	const eventEmitter = new EventEmitter();
	const controller = new AbortController();
	incrementMaxListeners(eventEmitter, 5, controller.signal);
	eventEmitter.setMaxListeners(0);
	controller.abort();
	await setImmediate();
	assert.equal(eventEmitter.getMaxListeners(), 0);
});

test('incrementMaxListeners keeps an externally lowered limit on abort', async () => {
	const eventEmitter = new EventEmitter();
	const controller = new AbortController();
	incrementMaxListeners(eventEmitter, 5, controller.signal);
	eventEmitter.setMaxListeners(2);
	controller.abort();
	await setImmediate();
	assert.equal(eventEmitter.getMaxListeners(), 2);
});
