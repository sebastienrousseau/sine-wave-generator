const {
	computeSpatialGains,
	computeStereoGains,
	generateMultiChannelSine,
} = require("../src/multi-channel");

describe("multi-channel audio synthesis", () => {
	test("computes equal-power stereo panning gains", () => {
		const [lC, rC] = computeStereoGains(0);
		expect(lC).toBeCloseTo(Math.SQRT1_2, 6);
		expect(rC).toBeCloseTo(Math.SQRT1_2, 6);
		expect(lC * lC + rC * rC).toBeCloseTo(1, 6);

		const [lL, rL] = computeStereoGains(-1);
		expect(lL).toBeCloseTo(1, 6);
		expect(rL).toBeCloseTo(0, 6);

		const [lR, rR] = computeStereoGains(1);
		expect(lR).toBeCloseTo(0, 6);
		expect(rR).toBeCloseTo(1, 6);

		// Clamps out-of-range pan values
		expect(computeStereoGains(-5)[0]).toBeCloseTo(1, 6);
		expect(computeStereoGains(5)[1]).toBeCloseTo(1, 6);
		expect(() => computeStereoGains(NaN)).toThrow(RangeError);
	});

	test("computes spatial gains for mono, stereo, and surround", () => {
		expect(computeSpatialGains(45, 1)).toEqual([1]);

		const stereoRight = computeSpatialGains(90, 2, 0);
		expect(stereoRight[1]).toBeGreaterThan(stereoRight[0]);

		const quad = computeSpatialGains(0, 4, 0);
		expect(quad).toHaveLength(4);
		const quadEnergy = quad.reduce((acc, g) => acc + g * g, 0);
		expect(quadEnergy).toBeCloseTo(1, 6);

		const elevated = computeSpatialGains(90, 2, 60);
		expect(elevated[1]).toBeLessThan(stereoRight[1]);

		expect(() => computeSpatialGains(Infinity, 2)).toThrow(RangeError);
		expect(() => computeSpatialGains(0, 2, NaN)).toThrow(RangeError);
		expect(() => computeSpatialGains(0, 0)).toThrow(RangeError);
	});

	test("generates multi-channel sine buffers with phase control", () => {
		const res = generateMultiChannelSine({
			frequency: 440,
			sampleRate: 8000,
			duration: 0.01,
			amplitude: 0.5,
			channelCount: 4,
			phaseOffsets: [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2],
		});
		expect(res.channelCount).toBe(4);
		expect(res.frameCount).toBe(80);
		expect(res.channels).toHaveLength(4);
		expect(res.channels[0][0]).toBeCloseTo(0, 6);
		expect(res.channels[1][0]).toBeCloseTo(0.25, 6);
		expect(res.channels[2][0]).toBeCloseTo(0, 6);
		expect(res.channels[3][0]).toBeCloseTo(-0.25, 6);
	});

	test("generates default stereo and spatial buffers", () => {
		const def = generateMultiChannelSine();
		expect(def.channelCount).toBe(2);
		expect(def.frameCount).toBe(44100);

		const spatial = generateMultiChannelSine({
			azimuthDeg: 90,
			channelCount: 2,
			duration: 0.01,
			phaseOffset: 0,
		});
		expect(spatial.gains[1]).toBeGreaterThan(spatial.gains[0]);
	});

	test("validates input arguments", () => {
		expect(() => generateMultiChannelSine({ frequency: 0 })).toThrow(
			RangeError,
		);
		expect(() => generateMultiChannelSine({ sampleRate: -1 })).toThrow(
			RangeError,
		);
		expect(() => generateMultiChannelSine({ duration: NaN })).toThrow(
			RangeError,
		);
		expect(() => generateMultiChannelSine({ amplitude: -0.1 })).toThrow(
			RangeError,
		);
		expect(() => generateMultiChannelSine({ channelCount: 1.5 })).toThrow(
			RangeError,
		);
	});
});
