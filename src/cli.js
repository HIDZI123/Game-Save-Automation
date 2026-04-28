import fs from "fs-extra";
import path from "path";
import { fileURLToPath } from "url";
import { watcher } from "./watcher.js";
import { decisionEngine } from "./decisionEngine.js";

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

const writePid = async (pid) => {
  await fs.ensureDir(path.dirname(pidPath));
  await fs.writeFile(pidPath, String(pid));
};

const removePid = async () => {
  if (await fs.pathExists(pidPath)) {
    await fs.remove(pidPath);
  }
};

const start = async () => {
  const existingPid = await readPid();
  if (existingPid && isPidRunning(existingPid)) {
    console.error("Manual session already running.");
    process.exit(1);
  }

  if (existingPid) {
    await removePid();
  }

  await writePid(process.pid);

  const watcherInstance = await watcher();
  let closing = false;

  const shutdown = async () => {
    if (closing) {
      return;
    }

    closing = true;
    try {
      if (watcherInstance?.close) {
        await watcherInstance.close();
      }

      await decisionEngine({ minCommitIntervalMs: 60 * 1000 });
    } catch (error) {
      console.error("Error while stopping manual session", error);
    } finally {
      await removePid();
      process.exit(0);
    }
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
  process.on("exit", removePid);

  console.log("Manual session started. Press Ctrl+C to stop.");
};

const stop = async () => {
  const pid = await readPid();
  if (!pid) {
    console.error("No manual session PID found.");
    process.exit(1);
  }

  if (!isPidRunning(pid)) {
    await removePid();
    console.error("Stale PID removed. No running manual session.");
    process.exit(1);
  }

  try {
    process.kill(pid, "SIGINT");
    console.log(`Sent SIGINT to ${pid}`);
  } catch (error) {
    console.error("Failed to stop manual session", error);
    process.exit(1);
  }
};

const command = process.argv[2];

try {
  if (command === "start") {
    await start();
  } else if (command === "stop") {
    await stop();
  } else {
    console.log("Usage: node src/cli.js <start|stop>");
    process.exit(1);
  }
} catch (error) {
  console.error("CLI failure", error);
  process.exit(1);
}
