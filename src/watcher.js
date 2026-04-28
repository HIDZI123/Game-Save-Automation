import chokidar from "chokidar";
import { triggerBackup } from "./sessionManager.js";
import cron from "node-cron";
import { decisionEngine } from "./decisionEngine.js";
import path from "path";
import fs from "fs-extra";
import { fileURLToPath } from "url";
import { readState, updateState } from "./stateStore.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const configPath = path.resolve(__dirname, "../config/config.json");

export const watcher = async () => {
  const config = await fs.readJson(configPath);
  return chokidar
    .watch(config.source, {
      ignoreInitial: true,
    })
    .on("all", async (event, path) => {
      // Here call a TriggerFuunction
      await triggerBackup(event, path);
      console.log(event, path);
    });
};

export const cronService = async () => {
  const state = await readState();
  if (!state.nextFallbackTime) {
    await updateState({ nextFallbackTime: nextFallbackTime() });
  }

  const config = await fs.readJson(configPath);
  cron.schedule(config.cronSchedule, async () => {
    const current = await readState();
    if (Date.now() >= current.nextFallbackTime) {
      await decisionEngine();
      await updateState({ nextFallbackTime: nextFallbackTime() });
    }
  });
};

const nextFallbackTime = () => {
  const min = 15 * 24 * 60 * 60 * 1000;
  const max = 30 * 24 * 60 * 60 * 1000;
  const delta = Math.floor(Math.random() * (max - min + 1)) + min;
  return Date.now() + delta;
};
