import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { describe, it } from 'node:test';

import { StadlerFormNoahPlatform, validateDeviceConfig } from '../dist/platform.js';

// The configuration Homebridge's plugin verification starts the plugin with. Its key is not a
// real 16-character Tuya local key, which used to make tuyapi throw and crash Homebridge.
const verificationConfig = {
  platform: 'StadlerFormNoah',
  name: 'Stadler Form Noah',
  devices: [
    {
      name: 'Humidifier',
      id: 'test-value',
      key: 'test-api-key-12345',
      ip: '192.168.1.100',
      version: 'auto',
      model: 'Noah',
      pollInterval: 30,
      exposeFanControl: false,
      exposeDisplayLight: false,
      exposeWaterTankSensor: false,
      homekitRevision: 0,
      filterLifeIsUsed: false,
    },
  ],
};

function fakeLog() {
  const errors: string[] = [];
  const log = Object.assign(() => undefined, {
    info: () => undefined,
    warn: () => undefined,
    debug: () => undefined,
    success: () => undefined,
    log: () => undefined,
    error: (...args: unknown[]) => {
      errors.push(args.map(String).join(' '));
    },
  });
  return { log, errors };
}

function fakeApi() {
  const api = new EventEmitter() as EventEmitter & Record<string, unknown>;
  const registered: unknown[] = [];
  const unregistered: unknown[] = [];
  Object.assign(api, {
    hap: {
      Service: {},
      Characteristic: {},
      uuid: { generate: (s: string) => `uuid:${s}` },
    },
    platformAccessory: class {
      context: Record<string, unknown> = {};
      constructor(
        public displayName: string,
        public UUID: string,
      ) {}
    },
    registerPlatformAccessories: (_plugin: string, _platform: string, list: unknown[]) => registered.push(...list),
    unregisterPlatformAccessories: (_plugin: string, _platform: string, list: unknown[]) => unregistered.push(...list),
    updatePlatformAccessories: () => undefined,
  });
  return { api, registered, unregistered };
}

describe('validateDeviceConfig', () => {
  it('accepts an id and a 16-character key', () => {
    assert.equal(validateDeviceConfig({ id: 'bf1234567890abcdef12', key: '0123456789abcdef' }), undefined);
    assert.equal(validateDeviceConfig({ id: 'bf1234567890abcdef12', key: ' 0123456789abcdef ' }), undefined);
  });

  it('rejects a missing id or key', () => {
    assert.match(validateDeviceConfig({ key: '0123456789abcdef' }) ?? '', /"id" is missing/);
    assert.match(validateDeviceConfig({ id: 'abc', key: '' }) ?? '', /"key" is missing/);
    assert.match(validateDeviceConfig(undefined) ?? '', /not an object/);
  });

  it('rejects a key that is not 16 characters', () => {
    assert.match(validateDeviceConfig({ id: 'abc', key: 'test-api-key-12345' }) ?? '', /exactly 16 characters \(got 18\)/);
    assert.match(validateDeviceConfig({ id: 'abc', key: 'short' }) ?? '', /got 5/);
  });
});

describe('platform startup', () => {
  it('does not crash on the Homebridge verification config, and logs the bad key', () => {
    const { log, errors } = fakeLog();
    const { api, registered } = fakeApi();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    new StadlerFormNoahPlatform(log as any, verificationConfig as any, api as any);

    assert.doesNotThrow(() => api.emit('didFinishLaunching'));
    assert.equal(registered.length, 0);
    assert.equal(errors.length, 1);
    assert.match(errors[0], /Humidifier.*"key" must be exactly 16 characters/);
  });

  it('keeps a cached accessory when its key is mistyped', () => {
    const { log } = fakeLog();
    const { api, unregistered } = fakeApi();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const platform = new StadlerFormNoahPlatform(log as any, verificationConfig as any, api as any);
    const cached = { displayName: 'Humidifier', UUID: 'uuid:homebridge-stadler-form-noah:test-value', context: {} };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    platform.configureAccessory(cached as any);

    api.emit('didFinishLaunching');
    assert.equal(unregistered.length, 0);
    assert.ok(platform.accessories.has(cached.UUID));
  });
});
