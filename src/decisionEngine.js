import config from "../config/config.json" with { type: "json" };
import { backupEngine, copyBackup } from "./backupEngine.js";
import { simpleGit } from "simple-git";
import { readState, updateState } from "./stateStore.js";

export const decisionEngine = async ({ minCommitIntervalMs } = {}) => {
  const state = await readState();
  // Check 3 things
  // 1 : IF idle -> already satisfied since reached here

  // 2 : IF hash changed
  const returnedHash = await backupEngine();
  const hashcheck = returnedHash !== state.lastHash;

  // 3 : IF interval time has exceeded
  const intervalTime = Date.now() - state.lastCommitTime;
  const minCommitIntervalTime =
    typeof minCommitIntervalMs === "number"
      ? minCommitIntervalMs
      : config.minCommitIntervalHours * 1000 * 60 * 60;

  const timeCondition = intervalTime > minCommitIntervalTime;

  if (hashcheck && timeCondition) {
    await updateState({ lastHash: returnedHash });

    // Copy the changed contents
    await copyBackup();

    // Call the Git Commit
    // For now we will try console logging it to a txt file

    await gitService(config.backup);

    console.log("Committing Changes");
  }

  console.log("Reached Here");
};

const gitService = async (dir) => {
  const git = simpleGit(dir);

  try {
    // Check Git status
    const status = await git.status();
    console.log("Git Status: ", status);

    if (status.files.length === 0) {
      console.log("No changes to commit");
      return;
    }

    // Add all the files
    await git.add(".");

    // Commit the changes
    let message = `Game Saved Backup \n Session duration : ${"3hr"} \n Files changed ${status.files.length} \n TimeStamp : ${new Date().toLocaleString()} `;
    await git.commit(message);

    await updateState({ lastCommitTime: Date.now() });

    //git push
    await git.push();

    // console log the git Logs
    const logs = await git.log();
    console.log(logs);
  } catch (error) {
    console.error("Error in simple-git", error);
  }
};
