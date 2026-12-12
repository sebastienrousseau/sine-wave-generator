# SPDX-FileCopyrightText: 2026 Sebastien Rousseau <sebastian.rousseau@gmail.com>
# SPDX-License-Identifier: Apache-2.0 OR MIT

.PHONY: all test lint build sbom clean

all:
	$(MAKE) test
	$(MAKE) lint

test:
	npm test

lint:
	npm run lint
	npm run typecheck

build:
	npm run build

sbom:
	npm sbom --sbom-format cyclonedx --omit dev > sbom.cdx.json
	@echo 'wrote sbom.cdx.json'

clean:
	rm -rf node_modules coverage dist lib sbom.cdx.json
