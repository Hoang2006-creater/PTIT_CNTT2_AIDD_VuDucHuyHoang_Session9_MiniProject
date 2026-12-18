const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const APP = path.join(ROOT, 'src', 'app.js');

function runSearch(args) {
  const clone = fs.mkdtempSync(path.join(os.tmpdir(), 'search-test-'));
  fs.cpSync(path.join(ROOT, 'data'), clone, { recursive: true });
  const env = { ...process.env, APP_DATA: clone, TODAY: '2026-12-18' };
  try {
    const r = spawnSync(process.execPath, [APP, ...args], { encoding: 'utf8', env, timeout: 20000 });
    return {
      code: r.status,
      stdout: (r.stdout || '').trim(),
      stderr: (r.stderr || '').trim(),
    };
  } finally {
    fs.rmSync(clone, { recursive: true, force: true });
  }
}

test('search: tìm theo chủ đề viết thường không dấu', () => {
  const r = runSearch(['search', 'mang']);
  assert.strictEqual(r.code, 0);
  assert.strictEqual(r.stdout, 'S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3');
});

test('search: tìm theo tác giả viết thường không dấu', () => {
  const r = runSearch(['search', 'hung']);
  assert.strictEqual(r.code, 0);
  assert.strictEqual(r.stdout, 'S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2');
});

test('search: tìm sách đang hết bản', () => {
  const r = runSearch(['search', 'web']);
  assert.strictEqual(r.code, 0);
  assert.strictEqual(r.stdout, 'S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1');
});

test('search: tìm không khớp đầu sách nào', () => {
  const r = runSearch(['search', 'python']);
  assert.strictEqual(r.code, 0);
  assert.strictEqual(r.stdout, 'Không tìm thấy sách phù hợp với "python"');
});

test('search: thiếu từ khóa báo lỗi cách dùng', () => {
  const r = runSearch(['search']);
  assert.strictEqual(r.code, 1);
  assert.strictEqual(r.stdout, '');
  assert.strictEqual(r.stderr, 'Cách dùng: node src/app.js search <từ khóa>');
});
