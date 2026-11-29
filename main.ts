import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-frontend.ts';

interface CopyStats {
  files: number;
  bytes: number;
}

const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

const IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg']);

/** Recursively count files and bytes in a directory. */
function measureDirectory(dirPath: string): CopyStats {
  let files = 0;
  let bytes = 0;
  for (const entry of readdirSync(dirPath, { withFileTypes: true })) {
    const fullPath = join(dirPath, entry.name);
    if (entry.isDirectory()) {
      const sub = measureDirectory(fullPath);
      files += sub.files;
      bytes += sub.bytes;
    } else if (entry.isFile()) {
      files += 1;
      bytes += statSync(fullPath).size;
    }
  }
  return { files, bytes };
}

/** Format byte counts into human-readable KiB. */
function formatKiB(bytes: number): string {
  return `${(bytes / 1024).toFixed(1)} KiB`;
}

/** Verify required source artifacts exist before assembling the output directory. */
function validateSources(appDir: string, shotsDir: string): void {
  const indexHtml = join(appDir, 'index.html');
  if (!existsSync(indexHtml)) {
    throw new Error(`Missing required entrypoint: ${indexHtml}`);
  }
  if (!existsSync(shotsDir)) {
    throw new Error(`Missing required screenshots directory: ${shotsDir}`);
  }
  const images = readdirSync(shotsDir, { withFileTypes: true }).filter(
    (entry) => entry.isFile() && !entry.name.startsWith('.') && IMAGE_EXTENSIONS.has(extname(entry.name).toLowerCase()),
  );
  if (images.length < 3) {
    throw new Error(`Expected at least 3 screenshots in ${shotsDir}, found ${images.length}`);
  }
}

/** Copy a source directory into the output root and return its file/byte counts. */
function copyAssetTree(sourceDir: string, targetDir: string, label: string): CopyStats {
  rmSync(targetDir, { recursive: true, force: true });
  cpSync(sourceDir, targetDir, { recursive: true });
  const stats = measureDirectory(targetDir);
  console.log(`[handover] copied ${label}: ${stats.files} files (${formatKiB(stats.bytes)})`);
  return stats;
}

/** Build and write dossier.json using the vendored make.fun helper. */
function generateDossier(outputDir: string): number {
  const json = buildDossier(outputDir, CAPS);
  const dossierPath = join(outputDir, 'dossier.json');
  writeFileSync(dossierPath, json);
  return Buffer.byteLength(json, 'utf8');
}

function main(): void {
  const rootDir = resolve(fileURLToPath(new URL('.', import.meta.url)));
  const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
  const appSource = join(rootDir, 'app');
  const shotsSource = join(rootDir, 'screenshots');

  validateSources(appSource, shotsSource);
  mkdirSync(outputDir, { recursive: true });

  const appStats = copyAssetTree(appSource, join(outputDir, 'app'), 'app/');
  const shotStats = copyAssetTree(shotsSource, join(outputDir, 'screenshots'), 'screenshots/');

  try {
    const dossierBytes = generateDossier(outputDir);
    console.log(
      `[handover] NestLedger ready in ${outputDir}: ${appStats.files} app files, ${shotStats.files} screenshots, dossier.json (${formatKiB(dossierBytes)})`,
    );
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`[handover] dossier validation failed: ${err.message}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
}

main();
