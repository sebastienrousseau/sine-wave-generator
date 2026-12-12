/**
 * Multi-channel sine wave synthesis options.
 */
export interface MultiChannelSineOptions {
	frequency?: number;
	sampleRate?: number;
	duration?: number;
	amplitude?: number;
	channelCount?: number;
	pan?: number;
	phaseOffset?: number;
	phaseOffsets?: number[];
	azimuthDeg?: number;
	elevationDeg?: number;
}

/**
 * Generated multi-channel PCM buffer result.
 */
export interface MultiChannelSineResult {
	sampleRate: number;
	channelCount: number;
	frameCount: number;
	gains: number[];
	channels: Float32Array[];
}

export function computeStereoGains(pan?: number): [number, number];
export function computeSpatialGains(
	azimuthDeg: number,
	channelCount?: number,
	elevationDeg?: number,
): number[];
export function generateMultiChannelSine(
	options?: MultiChannelSineOptions,
): MultiChannelSineResult;
