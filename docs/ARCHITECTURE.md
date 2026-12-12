<!-- SPDX-FileCopyrightText: 2026 Sebastien Rousseau -->
<!-- SPDX-License-Identifier: Apache-2.0 OR MIT -->

# Architecture

`@sebastienrousseau/sine-wave-generator` renders animated sine waves on an HTML5 Canvas element with optional Web Audio synchronisation and React hook integration.

## Layout

- `src/sine-wave-generator.js`: core Canvas 2D wave renderer and animation loop.
- `src/audio-sync.js`: Web Audio API analyser integration.
- `src/use-sine-wave-generator.js`: React hook wrapper.
- `index.d.ts`: public TypeScript declarations.
- `__tests__/`: Jest unit, SSR, and example smoke tests.
