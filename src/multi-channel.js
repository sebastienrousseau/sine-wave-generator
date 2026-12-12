/**
 * multi-channel.js v0.0.4
 *
 * Pure, dependency-free multi-channel sine wave synthesis with equal-power
 * stereo panning, per-channel phase control, and 2D/3D spatial gain mapping.
 *
 * SPDX-FileCopyrightText: 2026 Sebastien Rousseau
 * SPDX-License-Identifier: Apache-2.0 OR MIT
 */

"use strict";

const TWO_PI = 2 * Math.PI;
const DEFAULT_SAMPLE_RATE = 44100;
const DEFAULT_DURATION = 1;
const DEFAULT_FREQUENCY = 440;
const DEFAULT_AMPLITUDE = 1;
const DEFAULT_CHANNEL_COUNT = 2;

/**
 * Clamp a numeric value to [min, max].
 * @param {number} value
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
const clamp = function (value, min, max) {
	return Math.min(max, Math.max(min, value));
};

/**
 * Validate a positive finite number.
 * @param {unknown} value
 * @param {string} name
 */
const assertPositiveFinite = function (value, name) {
	if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
		throw new RangeError(`${name} must be a positive finite number`);
	}
};

/**
 * Compute equal-power stereo panning gains for pan in [-1, 1].
 * -1 is hard left, 0 is center, +1 is hard right.
 * @param {number} pan
 * @returns {[number, number]}
 */
const computeStereoGains = function (pan = 0) {
	if (typeof pan !== "number" || !Number.isFinite(pan)) {
		throw new RangeError("pan must be a finite number");
	}
	const clamped = clamp(pan, -1, 1);
	const angle = ((clamped + 1) / 2) * (Math.PI / 2);
	return [Math.cos(angle), Math.sin(angle)];
};

/**
 * Compute normalized speaker gain vector for a sound source at the given
 * azimuth (degrees, 0 = front, +90 = right, -90 = left, 180 = rear) and
 * optional elevation (degrees, -90 to +90).
 * @param {number} azimuthDeg
 * @param {number} [channelCount=2]
 * @param {number} [elevationDeg=0]
 * @returns {number[]}
 */
const computeSpatialGains = function (
	azimuthDeg,
	channelCount = DEFAULT_CHANNEL_COUNT,
	elevationDeg = 0,
) {
	if (typeof azimuthDeg !== "number" || !Number.isFinite(azimuthDeg)) {
		throw new RangeError("azimuthDeg must be a finite number");
	}
	if (typeof elevationDeg !== "number" || !Number.isFinite(elevationDeg)) {
		throw new RangeError("elevationDeg must be a finite number");
	}
	if (!Number.isInteger(channelCount) || channelCount < 1) {
		throw new RangeError("channelCount must be a positive integer");
	}
	if (channelCount === 1) {
		return [1];
	}
	const elevRad = (clamp(elevationDeg, -90, 90) * Math.PI) / 180;
	const horizScale = Math.cos(elevRad);
	if (channelCount === 2) {
		const pan = Math.sin((azimuthDeg * Math.PI) / 180) * horizScale;
		return computeStereoGains(pan);
	}
	const azRad = (azimuthDeg * Math.PI) / 180;
	const raw = [];
	let sumSq = 0;
	for (let ch = 0; ch < channelCount; ch++) {
		const speakerAz = (ch / channelCount) * TWO_PI;
		const weight = Math.max(0, 0.5 + 0.5 * Math.cos(azRad - speakerAz));
		const scaled = weight * (0.25 + 0.75 * horizScale);
		raw.push(scaled);
		sumSq += scaled * scaled;
	}
	const norm = Math.sqrt(sumSq);
	return raw.map((g) => g / norm);
};

/**
 * Generate multi-channel sine wave PCM buffers (Float32Array per channel).
 * @param {Object} [options]
 * @param {number} [options.frequency=440]
 * @param {number} [options.sampleRate=44100]
 * @param {number} [options.duration=1]
 * @param {number} [options.amplitude=1]
 * @param {number} [options.channelCount=2]
 * @param {number} [options.pan=0]
 * @param {number} [options.phaseOffset=0]
 * @param {number[]} [options.phaseOffsets]
 * @param {number} [options.azimuthDeg]
 * @param {number} [options.elevationDeg=0]
 * @returns {{ sampleRate: number, channelCount: number, frameCount: number, gains: number[], channels: Float32Array[] }}
 */
const generateMultiChannelSine = function ({
	frequency = DEFAULT_FREQUENCY,
	sampleRate = DEFAULT_SAMPLE_RATE,
	duration = DEFAULT_DURATION,
	amplitude = DEFAULT_AMPLITUDE,
	channelCount = DEFAULT_CHANNEL_COUNT,
	pan = 0,
	phaseOffset = 0,
	phaseOffsets,
	azimuthDeg,
	elevationDeg = 0,
} = {}) {
	assertPositiveFinite(frequency, "frequency");
	assertPositiveFinite(sampleRate, "sampleRate");
	assertPositiveFinite(duration, "duration");
	if (
		typeof amplitude !== "number" ||
		!Number.isFinite(amplitude) ||
		amplitude < 0
	) {
		throw new RangeError("amplitude must be a non-negative finite number");
	}
	if (!Number.isInteger(channelCount) || channelCount < 1) {
		throw new RangeError("channelCount must be a positive integer");
	}
	const frameCount = Math.max(1, Math.round(sampleRate * duration));
	let gains;
	if (typeof azimuthDeg === "number") {
		gains = computeSpatialGains(azimuthDeg, channelCount, elevationDeg);
	} else if (channelCount === 2) {
		gains = computeStereoGains(pan);
	} else {
		const equalGain = 1 / Math.sqrt(channelCount);
		gains = Array(channelCount).fill(equalGain);
	}

	const angularFreq = (TWO_PI * frequency) / sampleRate;
	const channels = [];
	for (let ch = 0; ch < channelCount; ch++) {
		const chPhase =
			Array.isArray(phaseOffsets) && typeof phaseOffsets[ch] === "number"
				? phaseOffsets[ch]
				: phaseOffset;
		const chAmp = amplitude * gains[ch];
		const buf = new Float32Array(frameCount);
		for (let i = 0; i < frameCount; i++) {
			buf[i] = chAmp * Math.sin(angularFreq * i + chPhase);
		}
		channels.push(buf);
	}

	return {
		sampleRate,
		channelCount,
		frameCount,
		gains,
		channels,
	};
};

module.exports = {
	computeSpatialGains,
	computeStereoGains,
	generateMultiChannelSine,
};
