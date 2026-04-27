import chokidar from "chokidar";
import config from "../config/config.json" with { type: "json" };
import { triggerBackup } from "./sessionManager";

export const watcher = () => {
  return chokidar
    .watch(config.source, {
      ignoreInitial: true,
    })
    .on("all", (event, path) => {
      // Here call a TriggerFuunction
      triggerBackup(event, path);
      console.log(event, path);
    });
};
