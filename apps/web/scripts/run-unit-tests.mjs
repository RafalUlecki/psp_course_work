import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const webRoot = join(dirname(fileURLToPath(import.meta.url)), "..");

const collectTestFiles = (dir) => {
  const files = [];

  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);

    if (entry.isDirectory()) {
      files.push(...collectTestFiles(path));
    } else if (entry.name.endsWith(".test.ts")) {
      files.push(path);
    }
  }

  return files;
};

const extensionRoot = join(webRoot, "..", "extension");
const testRoots = [join(webRoot, "src"), join(webRoot, "app"), extensionRoot];
const testFiles = testRoots.flatMap(collectTestFiles);

if (testFiles.length === 0) {
  console.error(
    "No *.test.ts files found under apps/web/src, apps/web/app, or apps/extension/tests/",
  );
  process.exit(1);
}

const BATCH_SIZE = 20;
const batchCount = Math.ceil(testFiles.length / BATCH_SIZE);

for (let index = 0; index < testFiles.length; index += BATCH_SIZE) {
  const batchNumber = Math.floor(index / BATCH_SIZE) + 1;
  const batch = testFiles.slice(index, index + BATCH_SIZE);
  const result = spawnSync("npx", ["tsx", "--test", ...batch], {
    stdio: "inherit",
    shell: true,
  });

  if (result.status !== 0) {
    console.error(
      `\nUnit tests failed in batch ${batchNumber}/${batchCount} (${batch.length} files). Fix the failures above and re-run: npm test\n`,
    );
    process.exit(result.status === null ? 1 : result.status);
  }
}

console.log(
  `\nAll ${testFiles.length} unit test file(s) passed in ${batchCount} batch(es).\n`,
);
process.exit(0);
