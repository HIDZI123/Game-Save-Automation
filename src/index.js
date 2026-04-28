import { cronService, watcher } from "./watcher.js";
import fs from "fs-extra";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const pidPath = path.resolve(__dirname, "../state/session.pid");

const readPid = async () => {
  if (!(await fs.pathExists(pidPath))) {
    return null;
  }

  const raw = (await fs.readFile(pidPath, "utf8")).trim();
  const pid = Number.parseInt(raw, 10);
  return Number.isFinite(pid) ? pid : null;
};

const isPidRunning = (pid) => {
  if (!pid) {
    return false;
  }

  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};

async function GameBackup() {
  const existingPid = await readPid();
  if (existingPid && isPidRunning(existingPid)) {
    console.error("Manual session active; auto mode will not start.");
    process.exit(1);
  }

  if (existingPid) {
    await fs.remove(pidPath);
  }

  console.log("startig Backup Cron Service with watcher Layer");
  await watcher();
  await cronService();
  console.log("Completed Backup till Now : ", new Date().toLocaleString());
}

GameBackup().catch(console.error);
