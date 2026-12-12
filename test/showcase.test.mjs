import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('All HTML showcase surfaces exist, render valid DOCTYPE, and have zero dummy href="#" anchors', () => {
  for (const name of ['index.html', 'capability-brief.html', 'press-kit.html']) {
    const html = fs.readFileSync(path.join(root, name), 'utf8');
    assert.ok(html.length > 20000, name + ' should be substantial');
    assert.match(html, /<!doctype html>/i);
    assert.ok(!/href=["']#["']/i.test(html), 'Zero dummy href="#" in ' + name);
  }
});

test('manifest-v10-40cuts.json and server.json parse cleanly with valid HTTPS remotes', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest-v10-40cuts.json'), 'utf8'));
  assert.ok(manifest && typeof manifest === 'object');

  const srv = JSON.parse(fs.readFileSync(path.join(root, 'server.json'), 'utf8'));
  assert.equal(srv.name, 'com.tllhouse/outwork-mcp');
  assert.ok(Array.isArray(srv.remotes) && srv.remotes[0].url === 'https://outwork.tllhouse.com/mcp');
});

test('Zero polluted redirect wrappers across all HTML and JSON files', () => {
  const badRe = new RegExp('google\\.com\\/(url|search\\?q=https)|\\?' + 'ouid=', 'i');
  for (const name of ['index.html', 'capability-brief.html', 'press-kit.html', 'manifest-v10-40cuts.json', 'server.json']) {
    const txt = fs.readFileSync(path.join(root, name), 'utf8');
    assert.ok(!badRe.test(txt), 'Clean URLs required in ' + name);
  }
});
