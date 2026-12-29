import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildV4Manifest,
  clamp01,
  computeDownloadProgress,
  computeExplodedLayerTransform,
  computeTiltAngles,
  getV4Artifact,
  getV4Theme,
  V4_RELEASE_ARTIFACTS,
} from './v4Logic';

test('clamp01 bounds normal, negative, overflowing and NaN values', () => {
  assert.equal(clamp01(-0.5), 0);
  assert.equal(clamp01(0.42), 0.42);
  assert.equal(clamp01(1.8), 1);
  assert.equal(clamp01(Number.NaN), 0);
});

test('computeTiltAngles normalizes zero without -0', () => {
  const center = computeTiltAngles(0, 0, 6);
  assert.deepEqual(center, { rotateX: 0, rotateY: 0, shineX: 50, shineY: 50 });

  const edge = computeTiltAngles(3, -3, 5);
  assert.equal(edge.rotateX, 5);
  assert.equal(edge.rotateY, 5);
  assert.equal(edge.shineX, 100);
  assert.equal(edge.shineY, 0);
});

test('computeExplodedLayerTransform separates layers monotonically with scroll progress', () => {
  const collapsed0 = computeExplodedLayerTransform(0, 4, 0);
  const collapsed3 = computeExplodedLayerTransform(3, 4, 0);
  assert.equal(collapsed0.translateY, 0);
  assert.equal(collapsed3.translateY, 0);
  assert.equal(collapsed0.rotateX, 0);

  const open0 = computeExplodedLayerTransform(0, 4, 1);
  const open3 = computeExplodedLayerTransform(3, 4, 1);
  assert.ok(open0.translateY < open3.translateY);
  assert.ok(open0.translateZ > open3.translateZ);
  assert.equal(open0.rotateX, 11);
});

test('computeDownloadProgress eases monotonically to 100%', () => {
  assert.equal(computeDownloadProgress(0), 0);
  const mid = computeDownloadProgress(800, 2200);
  assert.ok(mid > 0 && mid < 100);
  assert.equal(computeDownloadProgress(2200, 2200), 100);
  assert.equal(computeDownloadProgress(4000, 2200), 100);
});

test('release artifacts expose distinct 64-char SHA-256 digests and valid manifests', () => {
  for (const variant of ['portable', 'installer'] as const) {
    const art = getV4Artifact(variant);
    assert.match(art.sha256, /^[a-f0-9]{64}$/);
    const manifest = buildV4Manifest(art);
    assert.ok(manifest.includes(art.fileName));
    assert.ok(manifest.includes(art.sha256));
  }
  assert.notEqual(V4_RELEASE_ARTIFACTS.portable.sha256, V4_RELEASE_ARTIFACTS.installer.sha256);
});

test('theme lookup returns light and dark studio palettes correctly', () => {
  assert.equal(getV4Theme('light-studio').isLight, true);
  assert.equal(getV4Theme('cyber-slate').isLight, false);
  assert.equal(getV4Theme('amber-triage').accent, '#f59e0b');
});
