import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildV4Manifest,
  clamp01,
  computeExplodedLayers,
  computeExplodedPointerTilt,
  computeExplodedRigAngle,
  computeHero3D,
  computeSectionProgress,
  computeShowcaseCardScale,
  computeV4DownloadProgress,
  formatPositionCounter,
  INSPECTOR_IDS,
  pickRandomHoverSide,
  resolveSwipeDelta,
  V4_ARTIFACTS,
  V4_REPO_URL,
  wrapCarouselIndex,
} from './luxuryMotion';

test('clamp01 bounds values cleanly', () => {
  assert.equal(clamp01(-0.5), 0);
  assert.equal(clamp01(0.45), 0.45);
  assert.equal(clamp01(1.8), 1);
  assert.equal(clamp01(Number.NaN), 0);
});

test('section progress calculates scroll fraction inside sticky container', () => {
  assert.equal(computeSectionProgress(200, 2400, 900), 0);
  assert.equal(computeSectionProgress(-750, 2400, 900), 0.5);
  assert.equal(computeSectionProgress(-2000, 2400, 900), 1);
});

test('hero 3D transform responds to pointer and scroll with gentler mobile tilt', () => {
  const rest = computeHero3D(0, 0, 0, false);
  const moved = computeHero3D(1, -1, 1, false);
  const mobileMoved = computeHero3D(1, -1, 1, true);
  assert.equal(rest.scale, 1);
  assert.ok(moved.rotateX > rest.rotateX);
  assert.ok(moved.scale < rest.scale);
  assert.ok(moved.translateY < rest.translateY);
  assert.ok(Math.abs(mobileMoved.rotateX) < Math.abs(moved.rotateX));
  assert.ok(Math.abs(mobileMoved.rotateY) < Math.abs(moved.rotateY));
});

test('exploded 3D view separates 4 layers symmetrically along Z and Y', () => {
  const collapsed = computeExplodedLayers(0, 4);
  assert.equal(collapsed.length, 4);
  assert.equal(collapsed[0].translateZ, 0);
  assert.equal(collapsed[3].translateZ, 0);

  const open = computeExplodedLayers(1, 4);
  assert.ok(open[0].translateZ > open[1].translateZ);
  assert.ok(open[1].translateZ > open[2].translateZ);
  assert.ok(open[2].translateZ > open[3].translateZ);
  assert.equal(open[0].translateZ, -open[3].translateZ);

  const eightLayers = computeExplodedLayers(1, 8);
  assert.equal(eightLayers.length, 8);
  assert.equal(eightLayers[0].translateZ, -eightLayers[7].translateZ);
  assert.ok(eightLayers[0].translateZ > eightLayers[3].translateZ);
  assert.ok(eightLayers[4].translateZ > eightLayers[7].translateZ);
  const leftWing = eightLayers.slice(0, 4);
  const rightWing = eightLayers.slice(4, 8);
  assert.ok(leftWing.every((l) => l.translateX <= -250));
  assert.ok(rightWing.every((l) => l.translateX >= 250));
  assert.ok(Math.abs(leftWing[0].translateY - leftWing[1].translateY) >= 80);
  assert.ok(Math.abs(rightWing[0].translateZ - rightWing[1].translateZ) >= 120);

  assert.equal(pickRandomHoverSide(() => 0.1), 'left');
  assert.equal(pickRandomHoverSide(() => 0.9), 'right');

  const tilt = computeExplodedPointerTilt(1, -1);
  assert.ok(tilt.tiltX > 0 && tilt.tiltY > 0);
  assert.equal(V4_REPO_URL, 'https://github.com/HolyVibeCoding/NetWatch');

  const rigStart = computeExplodedRigAngle(0);
  const rigEnd = computeExplodedRigAngle(1);
  assert.ok(rigEnd.rotateX > rigStart.rotateX);
  assert.ok(rigEnd.rotateZ < rigStart.rotateZ);
});

test('showcase card scale peaks at 1 at center and scales down to 0.9 at edge', () => {
  const center = computeShowcaseCardScale(450, 900);
  const edge = computeShowcaseCardScale(1250, 900);
  assert.equal(center.scale, 1);
  assert.equal(center.opacity, 1);
  assert.equal(edge.scale, 0.9);
  assert.ok(edge.textParallaxY < 0);
});

test('download progress reaches 100 and artifacts carry valid SHA-256 and GitHub release URLs', () => {
  assert.equal(computeV4DownloadProgress(0), 0);
  const mid = computeV4DownloadProgress(900);
  assert.ok(mid > 0 && mid < 100);
  assert.equal(computeV4DownloadProgress(2200), 100);

  for (const variant of ['compact', 'setup', 'winre'] as const) {
    const art = V4_ARTIFACTS[variant];
    assert.match(art.sha256, /^[a-f0-9]{64}$/);
    assert.match(
      art.downloadUrl,
      /^https:\/\/github\.com\/HolyVibeCoding\/NetWatch\/releases\/download\/v4\.0\.3\/NetWatch-v4.*\.exe$/
    );
    const manifest = buildV4Manifest(art);
    assert.ok(manifest.includes(art.fileName));
    assert.ok(manifest.includes(art.sha256));
  }
});

test('carousel wrapping and counter formatting handle boundaries cleanly', () => {
  assert.equal(wrapCarouselIndex(0, -1, 6), 5);
  assert.equal(wrapCarouselIndex(5, 1, 6), 0);
  assert.equal(wrapCarouselIndex(2, 1, 6), 3);
  assert.equal(formatPositionCounter(0, 6), '01 / 06');
  assert.equal(formatPositionCounter(5, 6), '06 / 06');
  assert.equal(resolveSwipeDelta(200, 120, 42), 1);
  assert.equal(resolveSwipeDelta(120, 200, 42), -1);
  assert.equal(resolveSwipeDelta(120, 130, 42), 0);
});

test('inspector covers all 8 required UI elements', () => {
  assert.deepEqual([...INSPECTOR_IDS], [
    'tcp-udp',
    'scanner-21',
    'snapshots-diff',
    'ads',
    'hosts',
    'timeline',
    'safe-mode',
    'winre-efi',
  ]);
});

