import { stat } from "fs-extra";
import state from "../state/state.json" with { type: "json" };

let sessionTimer = null;
let sessionActive = false;

// When any file change is triggered this triggerfunction will be called ,
//  this will clear the previous ongoing timeout and reset the countdown for the settimeout
//  this will keep happening until the code completes the timeout and moves to next step

export const triggerBackup = (event, path) => {
  // update last activity time

  const time = Date.now();
  state.lastActivityTime = time;

  // Clear timer
  if (sessionTimer) {
    clearTimeout(sessionTimer);
  }

  // Set New Timer
  sessionTimer = setTimeout(
    () => {
      sessionEnded();
    },
    1000 * 60 * 60 * 3,
  ); // 3 hour
};

const sessionEnded = () => {
  //call desionEngine
  desicionEngine();
};
