import assert from 'node:assert/strict';
import test from 'node:test';

import { loadRichMenuConfig, validateRichMenuConfig } from './config.js';

test('Rich Menu config covers a 2x2 layout with expected commands', async () => {
  const config = await loadRichMenuConfig();
  assert.equal(config.size.width, 2500);
  assert.equal(config.size.height, 1686);
  assert.equal(config.areas.length, 4);
  assert.deepEqual(config.areas.map((area) => area.action.text), [
    '找附近咖啡',
    '查看我的偏好',
    '設定我的偏好：安靜、有插座、適合工作',
    '使用說明'
  ]);
  assert.equal(config.areas.reduce((sum, area) => sum + area.bounds.width * area.bounds.height, 0), 2500 * 1686);
});

test('rejects an area outside of the image', () => {
  assert.throws(() => validateRichMenuConfig({
    size: { width: 2500, height: 1686 },
    selected: true,
    name: 'Invalid',
    chatBarText: '選單',
    areas: [{
      bounds: { x: 2400, y: 0, width: 200, height: 100 },
      action: { type: 'message', label: 'test', text: 'test' }
    }]
  }), /outside/);
});

