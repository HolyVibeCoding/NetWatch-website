#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const REPO_OWNER = 'HolyVibeCoding';
const REPO_NAME = 'NetWatch';
const LATEST_RELEASE_API = `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/releases/latest`;
const ALLOWED_DOWNLOAD_PREFIX = `https://github.com/${REPO_OWNER}/${REPO_NAME}/releases/download/`;

const TAG_RE = /^v\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;
const SHA256_RE = /^[a-f0-9]{64}$/i;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const SAFE_FILENAME_RE = /^[A-Za-z0-9._-]+\.exe$/i;

const VARIANT_MATCHERS = {
  compact: (name) => /compact/i.test(name) && name.toLowerCase().endsWith('.exe'),
  setup: (name) => /setup/i.test(name) && name.toLowerCase().endsWith('.exe'),
  winre: (name) => /winre/i.test(name) && name.toLowerCase().endsWith('.exe'),
};

const isDryRun = process.argv.includes('--dry-run');

function formatMegabytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    throw new Error(`Invalid asset size: ${String(bytes)}`);
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parseSha256Sums(text) {
  const map = new Map();
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    // Format 1: "<64-hex>  filename" or "<64-hex> *filename"
    // Format 2: "SHA256 (filename) = <64-hex>"
    const gnuMatch = /^([a-fA-F0-9]{64})\s+\*?(.+)$/.exec(line);
    const bsdMatch = /^SHA256\s*\(([^)]+)\)\s*=\s*([a-fA-F0-9]{64})$/i.exec(line);

    const hash = gnuMatch
      ? gnuMatch[1].toLowerCase()
      : bsdMatch
        ? bsdMatch[2].toLowerCase()
        : null;
    const rawName = gnuMatch ? gnuMatch[2] : bsdMatch ? bsdMatch[1] : null;
    if (!hash || !rawName) continue;

    const fileName = path.basename(rawName.trim());
    if (SAFE_FILENAME_RE.test(fileName) && SHA256_RE.test(hash)) {
      map.set(fileName, hash);
    }
  }
  return map;
}

function assertAllowedDownloadUrl(rawUrl, tag) {
  const parsed = new URL(rawUrl);
  if (parsed.protocol !== 'https:' || parsed.hostname !== 'github.com') {
    throw new Error(`Refusing unexpected download origin: ${rawUrl}`);
  }
  const expectedPrefix = `${ALLOWED_DOWNLOAD_PREFIX}${encodeURIComponent(tag)}/`;
  const rawExpectedPrefix = `${ALLOWED_DOWNLOAD_PREFIX}${tag}/`;
  if (!rawUrl.startsWith(expectedPrefix) && !rawUrl.startsWith(rawExpectedPrefix)) {
    throw new Error(`Download URL does not match release ${tag}: ${rawUrl}`);
  }
  return rawUrl;
}

async function fetchJson(url) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'NetWatch-Website-Release-Sync',
  };
  if (process.env.GITHUB_TOKEN && url.startsWith('https://api.github.com/')) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  const res = await fetch(url, {
    headers,
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) {
    throw new Error(`Request failed (${res.status}) for ${url}`);
  }
  return res.json();
}

async function fetchText(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'NetWatch-Website-Release-Sync' },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) {
    throw new Error(`Request failed (${res.status}) for ${url}`);
  }
  return res.text();
}

function updateLuxuryMotionSource(source, tag, releaseDate, artifacts) {
  const releaseUrl = `https://github.com/${REPO_OWNER}/${REPO_NAME}/releases/tag/${tag}`;
  const sumsUrl = `${ALLOWED_DOWNLOAD_PREFIX}${tag}/SHA256SUMS.txt`;

  let next = source;

  next = next.replace(
    /export const V4_RELEASE_TAG = '[^']+';/,
    `export const V4_RELEASE_TAG = '${tag}';`
  );
  next = next.replace(
    /export const V4_RELEASE_URL = '[^']+';/,
    `export const V4_RELEASE_URL = '${releaseUrl}';`
  );
  next = next.replace(
    /export const V4_SHA256SUMS_URL =\s*'[^']+';/,
    `export const V4_SHA256SUMS_URL =\n  '${sumsUrl}';`
  );

  for (const variant of ['compact', 'setup', 'winre']) {
    const item = artifacts[variant];
    const blockRe = new RegExp(
      `(${escapeRegExp(variant)}:\\s*\\{[\\s\\S]*?\\n\\s*\\},)`,
      'm'
    );
    if (!blockRe.test(next)) {
      throw new Error(`Could not locate '${variant}' block in src/utils/luxuryMotion.ts`);
    }
    next = next.replace(blockRe, (block) => {
      let updated = block;
      updated = updated.replace(/fileName:\s*'[^']+'/, `fileName: '${item.fileName}'`);
      updated = updated.replace(/sizeLabel:\s*'[^']+'/, `sizeLabel: '${item.sizeLabel}'`);
      updated = updated.replace(/sha256:\s*'[^']+'/, `sha256: '${item.sha256}'`);
      updated = updated.replace(/date:\s*'[^']+'/, `date: '${releaseDate}'`);
      updated = updated.replace(
        /downloadUrl:\s*(?:\n\s*)?'[^']+'/,
        `downloadUrl:\n      '${item.downloadUrl}'`
      );
      return updated;
    });
  }

  return next;
}

function updateIndexHtmlSource(source, tag, artifacts) {
  const versionNumber = tag.replace(/^v/, '');
  const releaseUrl = `https://github.com/${REPO_OWNER}/${REPO_NAME}/releases/tag/${tag}`;

  let next = source;
  next = next.replace(
    /"softwareVersion":\s*"[^"]+"/,
    `"softwareVersion": "${versionNumber}"`
  );
  next = next.replace(
    new RegExp(`https://github\\.com/${REPO_OWNER}/${REPO_NAME}/releases/tag/v[^"\\s<]+`, 'g'),
    releaseUrl
  );
  next = next.replace(
    /релізу v\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?/g,
    `релізу ${tag}`
  );
  next = next.replace(
    /NetWatch v\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)? на GitHub/g,
    `NetWatch ${tag} на GitHub`
  );
  next = next.replace(
    /Compact \(\d+(?:\.\d+)? MB\)/g,
    `Compact (${artifacts.compact.sizeLabel})`
  );
  next = next.replace(
    /Setup \(\d+(?:\.\d+)? MB\)/g,
    `Setup (${artifacts.setup.sizeLabel})`
  );
  next = next.replace(
    /WinRE \(\d+(?:\.\d+)? MB\)/g,
    `WinRE (${artifacts.winre.sizeLabel})`
  );
  return next;
}

async function main() {
  const release = await fetchJson(LATEST_RELEASE_API);
  const tag = String(release.tag_name ?? '').trim();
  if (!TAG_RE.test(tag)) {
    throw new Error(`Invalid release tag: "${tag}"`);
  }

  const publishedAtRaw = String(release.published_at ?? '').slice(0, 10);
  if (!DATE_RE.test(publishedAtRaw)) {
    throw new Error(`Invalid published_at date: "${publishedAtRaw}"`);
  }

  const assets = Array.isArray(release.assets) ? release.assets : [];
  const sumsAsset = assets.find((a) => String(a?.name ?? '') === 'SHA256SUMS.txt');
  if (!sumsAsset) {
    throw new Error(`Release ${tag} is missing SHA256SUMS.txt`);
  }
  const sumsUrl = assertAllowedDownloadUrl(String(sumsAsset.browser_download_url ?? ''), tag);
  const shaMap = parseSha256Sums(await fetchText(sumsUrl));

  const artifacts = {};
  for (const variant of ['compact', 'setup', 'winre']) {
    const asset = assets.find((a) => VARIANT_MATCHERS[variant](String(a?.name ?? '')));
    if (!asset) {
      throw new Error(`Release ${tag} is missing '${variant}' .exe asset`);
    }
    const fileName = String(asset.name).trim();
    if (!SAFE_FILENAME_RE.test(fileName)) {
      throw new Error(`Unsafe asset filename: "${fileName}"`);
    }
    const sha256 = shaMap.get(fileName);
    if (!sha256 || !SHA256_RE.test(sha256)) {
      throw new Error(`SHA256SUMS.txt does not contain a valid SHA-256 for ${fileName}`);
    }
    const downloadUrl = assertAllowedDownloadUrl(String(asset.browser_download_url ?? ''), tag);
    artifacts[variant] = {
      fileName,
      sizeLabel: formatMegabytes(Number(asset.size)),
      sha256,
      downloadUrl,
    };
  }

  const motionPath = path.join(ROOT_DIR, 'src/utils/luxuryMotion.ts');
  const indexPath = path.join(ROOT_DIR, 'index.html');

  const motionBefore = fs.readFileSync(motionPath, 'utf8');
  const indexBefore = fs.readFileSync(indexPath, 'utf8');

  const motionAfter = updateLuxuryMotionSource(motionBefore, tag, publishedAtRaw, artifacts);
  const indexAfter = updateIndexHtmlSource(indexBefore, tag, artifacts);

  const motionChanged = motionBefore !== motionAfter;
  const indexChanged = indexBefore !== indexAfter;

  console.log(`Release: ${tag} (${publishedAtRaw})`);
  for (const variant of ['compact', 'setup', 'winre']) {
    const a = artifacts[variant];
    console.log(`  - ${variant}: ${a.fileName} (${a.sizeLabel}) ${a.sha256}`);
  }

  if (!motionChanged && !indexChanged) {
    console.log('Already up to date. No files modified.');
    return;
  }

  if (isDryRun) {
    console.log('[dry-run] Would update:');
    if (motionChanged) console.log('  - src/utils/luxuryMotion.ts');
    if (indexChanged) console.log('  - index.html');
    return;
  }

  if (motionChanged) {
    fs.writeFileSync(motionPath, motionAfter, 'utf8');
    console.log('Updated src/utils/luxuryMotion.ts');
  }
  if (indexChanged) {
    fs.writeFileSync(indexPath, indexAfter, 'utf8');
    console.log('Updated index.html');
  }
}

main().catch((err) => {
  console.error(`sync-release failed: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
