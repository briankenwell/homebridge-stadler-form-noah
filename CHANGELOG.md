# Changelog

All notable changes to this plugin are documented here.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and the project follows [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.1.9] - 2026-12-17

### Fixed

- Homebridge no longer crashes at startup when a device's local key is not 16 characters. The
  device is skipped with an error in the log instead, and any other devices still start. A device
  whose setup fails for any other reason is skipped the same way.
- A mistyped local key no longer removes that humidifier from HomeKit, so its room, scenes and
  automations survive until the key is corrected.

### Changed

- The Homebridge UI now flags a local key that is not exactly 16 characters.

## [0.1.8] - 2026-12-17

### Fixed

- `config.schema.json` now lists required fields in object-level `required` arrays instead of
  `"required": true` on each field, so the schema is valid JSON Schema. The Homebridge UI form
  still marks the same fields as required.
- Added the `supports-hap` keyword to `package.json` to declare HomeKit (HAP) transport support,
  as Homebridge plugin verification requires.

## [0.1.7] - 2026-12-17

### Changed

- The accessory's HomeKit firmware revision now comes from `package.json` instead of a hard-coded
  value, so it always matches the installed plugin version.
- Refreshed dependencies and now develop and test against Homebridge 2.5.1.

### Fixed

- `npm test` now runs the test files directly, so it passes on Node 22 and later.

### Added

- GitHub Actions CI that lints, builds and tests on Node 20, 22, 24 and 26.
- This changelog.

## [0.1.6] - 2026-10-09

First public release on npm.

### Added

- Homebridge dynamic platform for the Stadler Form Noah and Noah Pro, talking to the humidifier
  over the local Tuya LAN protocol (3.3, 3.4 and 3.5) via tuyapi. No cloud connection is needed
  once you have the device id and local key.
- Humidifier service with power, auto / humidify mode, target and current humidity, fan speed,
  child lock and water level.
- Filter maintenance service with filter life and a replace-filter indicator, plus a
  `filterLifeIsUsed` option for devices that report filter life used rather than remaining.
- Optional services: fan speed control, a "Display" light for display brightness
  (Normal / Dimmer / Off) and a "Water Tank" contact sensor that opens when the tank is empty.
- Automatic IP and protocol discovery, on-demand reconnects when another local client (such as the
  Stadler Form app) takes the connection, and polling as a fallback.
- `homekitRevision` option to re-publish a device as a new accessory when the Home app holds on to
  stale metadata.
- Startup log line showing the plugin version and build time, so a stale `dist/` is easy to spot.
- Homebridge UI configuration via `config.schema.json`.

### Changed

- The humidifier service is published under a new HomeKit instance id so the Home app drops the
  30–80 % target humidity range cached from pre-release builds. If you ran a build from 0.1.2 or
  earlier, scenes and automations that reference the humidifier need to be re-created once.

[Unreleased]: https://github.com/briankenwell/homebridge-stadler-form-noah/compare/v0.1.9...HEAD
[0.1.9]: https://github.com/briankenwell/homebridge-stadler-form-noah/releases/tag/v0.1.9
[0.1.8]: https://github.com/briankenwell/homebridge-stadler-form-noah/releases/tag/v0.1.8
[0.1.7]: https://github.com/briankenwell/homebridge-stadler-form-noah/releases/tag/v0.1.7
[0.1.6]: https://github.com/briankenwell/homebridge-stadler-form-noah/releases/tag/v0.1.6
