import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDownloadManifest,
  computeDownloadStep,
  computeOverallTrailerProgress,
  computeTiltAngles,
  formatShortSha,
  getNextSceneIndex,
  getPrevSceneIndex,
  getReleaseArtifact,
  getThemePalette,
  RELEASE_ARTIFACTS,
} from './promoLogic';

test('trailer scene cycling wraps forward and backward', () => {
  assert.equal(getNextSceneIndex(0, 4), 1);
  assert.equal(getNextSceneIndex(3, 4), 0);
  assert.equal(getPrevSceneIndex(0, 4), 3);
  assert.equal(getPrevSceneIndex(2, 4), 1);
});

test('overall trailer progress maps scene index and local progress cleanly', () => {
  assert.equal(computeOverallTrailerProgress(0, 0, 4), 0);
  assert.equal(computeOverallTrailerProgress(1, 50, 4), 37.5);
  assert.equal(computeOverallTrailerProgress(3, 100, 4), 100);
  assert.equal(computeOverallTrailerProgress(99, 150, 4), 100);
});

test('3D tilt angle math clamps to normalized bounds', () => {
  const center = computeTiltAngles(0, 0, 8);
  assert.deepEqual(center, { rotateX: 0, rotateY: 0, glareX: 50, glareY: 50 });

  const corner = computeTiltAngles(2, -2, 6);
  assert.equal(corner.rotateY, 6);
  assert.equal(corner.rotateX, 6);
  assert.equal(corner.glareX, 100);
  assert.equal(corner.glareY, 0);
});

test('download progress increases monotonically and hits 100%', () => {
  const p0 = computeDownloadStep(0, 0);
  const p1 = computeDownloadStep(p0, 600);
  const p2 = computeDownloadStep(p1, 1600);
  const p3 = computeDownloadStep(p2, 2600);
  assert.equal(p0, 0);
  assert.ok(p1 > 0 && p1 < 100);
  assert.ok(p2 > p1 && p2 <= 100);
  assert.equal(p3, 100);
});

test('release artifacts have valid 64-char hex SHA-256 checksums and manifest formatting', () => {
  for (const variant of ['portable', 'installer'] as const) {
    const art = getReleaseArtifact(variant);
    assert.match(art.sha256, /^[a-f0-9]{64}$/);
    const manifest = buildDownloadManifest(art);
    assert.ok(manifest.includes(art.fileName));
    assert.ok(manifest.includes(art.sha256));
  }
  assert.notEqual(RELEASE_ARTIFACTS.portable.sha256, RELEASE_ARTIFACTS.installer.sha256);
  assert.equal(formatShortSha(RELEASE_ARTIFACTS.portable.sha256, 8, 6).length, 15);
});

test('theme palette lookup returns expected accent tokens', () => {
  assert.equal(getThemePalette('cyber-slate').accent, '#00f0ff');
  assert.equal(getThemePalette('amber-triage').accent, '#ffb020');
  assert.equal(getThemePalette('ice-telemetry').accent, '#7dd3fc');
});
