import { cronService, watcher } from "./watcher.js";

async function GameBackup() {
  console.log("startig Backup Cron Service with watcher Layer");
  await watcher();
  await cronService();
  console.log("Completed Backup till Now : ", new Date().toLocaleString());
}

GameBackup().catch(console.error);
