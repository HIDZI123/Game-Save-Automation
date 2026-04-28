import { decisionEngine } from "./decisionEngine.js";
import { updateState } from "./stateStore.js";

let sessionTimer = null;
let sessionActive = false;

// When any file change is triggered this triggerfunction will be called ,
//  this will clear the previous ongoing timeout and reset the countdown for the settimeout
//  this will keep happening until the code completes the timeout and moves to next step

export const triggerBackup = async (event, path) => {
  const time = Date.now();
  await updateState({ lastActivityTime: time });

  // Clear timer
  if (sessionTimer) {
    clearTimeout(sessionTimer);
  }

  // Set New Timer
  sessionTimer = setTimeout(
    async () => {
      await sessionEnded();
    },
    1000 * 60 * 60 * 3,
  ); // 3 hour 1000 * 60 * 60 * 3
};

const sessionEnded = async () => {
  //call desionEngine
  console.log("Session Ended");

  await decisionEngine();
};
