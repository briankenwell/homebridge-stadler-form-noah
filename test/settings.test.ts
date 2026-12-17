import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

import { PLUGIN_VERSION, toFirmwareRevision } from '../dist/settings.js';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as { version: string };

describe('plugin version', () => {
  it('matches package.json', () => {
    assert.equal(PLUGIN_VERSION, pkg.version);
  });

  it('formats a HomeKit firmware revision', () => {
    assert.equal(toFirmwareRevision('0.1.6'), '0.1.6');
    assert.equal(toFirmwareRevision('0.2.0-beta.1'), '0.2.0');
    assert.equal(toFirmwareRevision('1.0.0+build.5'), '1.0.0');
    assert.equal(toFirmwareRevision('garbage'), '0.0.0');
  });
});
