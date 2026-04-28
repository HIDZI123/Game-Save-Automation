import fs from "fs-extra";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const statePath = path.resolve(__dirname, "../state/state.json");

export const readState = async () => fs.readJson(statePath);

export const updateState = async (patchOrUpdater) => {
  const current = await readState();
  const patch =
    typeof patchOrUpdater === "function"
      ? patchOrUpdater(current)
      : patchOrUpdater;
  const next = { ...current, ...patch };
  await fs.writeJson(statePath, next);
  return next;
};
