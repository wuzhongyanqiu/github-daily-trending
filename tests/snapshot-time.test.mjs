import test from 'node:test';
import assert from 'node:assert/strict';
import { formatDate, snapshotCopy, snapshotTime } from '../src/snapshot-time.mjs';

test('快照按北京时间展示，超过 30 小时标注滞后', () => {
  const stamp = '2026-10-10T17:00:00Z';
  const now = Date.parse(stamp);
  assert.equal(snapshotTime(stamp, now).label, '2026/10/11 01:00');
  assert.equal(snapshotTime(stamp, now + 30 * 3600000).warning, '');
  assert.match(snapshotTime(stamp, now + 31 * 3600000).warning, /31 小时/);
});

test('未来、缺失和非法时间均不显示为正常快照', () => {
  for (const value of ['', undefined, 'bad-date', '2026-10-12T00:00:00Z']) {
    assert.ok(snapshotTime(value, Date.parse('2026-10-11T00:00:00Z')).warning);
  }
  assert.equal(formatDate('bad-date'), '时间未知');
});

test('只对旧快照的元数据自动模板校正时间，不改原文和编审层', () => {
  const repo = { description: '今日新增', chinese: { status: 'metadata', summary: '简介。该项目进入了今日 GitHub Trending，详情见原站。', highlights: ['今日新增 12 Star'] } };
  const normalized = snapshotCopy(repo);
  assert.match(normalized.chinese.summary, /当日/);
  assert.equal(normalized.chinese.highlights[0], '当日新增 12 Star');
  assert.equal(normalized.description, '今日新增');
  assert.equal(repo.chinese.highlights[0], '今日新增 12 Star');
  for (const status of ['reviewed','draft']) {
    const other = { ...repo, chinese: { ...repo.chinese, status } };
    assert.equal(snapshotCopy(other), other);
  }
});
