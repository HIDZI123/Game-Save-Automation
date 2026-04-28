import state from "../state/state.json" with { type: "json" };
import config from "../config/config.json" with { type: "json" };
import crypto from "crypto";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs-extra";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const statePath = path.resolve(__dirname, "../state/state.json");
const configPath = path.resolve(__dirname, "../config/config.json");
const ignoredDirs = new Set(["AMD", "NVIDIA", "Microsoft"]);

const isIgnoredPath = (rootDir, candidatePath) => {
  const rel = path.relative(rootDir, candidatePath);
  if (!rel || rel.startsWith("..")) {
    return false;
  }

  const parts = path.normalize(rel).split(path.sep);
  return parts.some((part) => ignoredDirs.has(part));
};

export const backupEngine = async () => {
  // Needs to return a Hash value
  const config = await fs.readJson(configPath);
  const val = await hashFunction(config.source, config.source);
  console.log("Created Hash");

  return val;
};

const hashFunction = async (rootDir, dir) => {
  console.log("Creating Hash");

  const files = await fs.readdir(dir);
  files.sort();
  // Sort to always get the same order and same hash

  let hash = crypto.createHash("sha256");

  for (const file of files) {
    const filePath = path.join(dir, file);
    if (isIgnoredPath(rootDir, filePath)) {
      continue;
    }

    const fileStat = await fs.stat(filePath);

    // Check if Directory
    if (fileStat.isDirectory()) {
      const nestedPath = await hashFunction(rootDir, filePath);
      hash.update(nestedPath);
    } else {
      const rel = path.relative(rootDir, filePath);
      hash.update(rel);
      const data = await fs.readFile(filePath);
      hash.update(data);
    }
  }

  return hash.digest("hex");
};

export const copyBackup = async () => {
  console.log("Creating Copy of file in the Savefile folder");
  const config = await fs.readJson(configPath);
  await fs.copy(config.source, config.backup, {
    filter: (src) => !isIgnoredPath(config.source, src),
  });
};
