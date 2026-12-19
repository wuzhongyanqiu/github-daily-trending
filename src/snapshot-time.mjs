const formatter = new Intl.DateTimeFormat('zh-CN', {
  timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hour12: false,
});

/** @param {string} value */
export function formatDate(value) {
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) ? formatter.format(timestamp) : '时间未知';
}

/** @param {string} value */
export function snapshotTime(value, now = Date.now()) {
  const timestamp = Date.parse(value);
  const hours = (now - timestamp) / 3_600_000;
  if (!Number.isFinite(timestamp) || timestamp > now) {
    return { label: '时间待核验', warning: '快照时间缺失或异常' };
  }
  return {
    label: formatDate(value),
    warning: hours > 30 ? `已 ${Math.floor(hours)} 小时未刷新` : '',
  };
}

/** Normalize only the old generated template. Never rewrite reviewed or draft copy.
 * @param {import('./types').TrendRepository} repo
 */
export function snapshotCopy(repo) {
  const { chinese } = repo;
  if (chinese.status !== 'metadata') return repo;
  return { ...repo, chinese: {
    ...chinese,
    summary: chinese.summary.replace('。该项目进入了今日 GitHub Trending，', '。该项目进入了当日 GitHub Trending，'),
    highlights: chinese.highlights.map(item => item.replace(/^今日新增 /, '当日新增 ').replace('，当前累计 ', '，快照累计 ')),
  } };
}
