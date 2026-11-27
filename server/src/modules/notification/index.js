import { registerCycleListeners } from "./cycle.listeners.js";
import { registerEmployeeListeners } from "./employee.listeners.js";
import { registerManagerListeners } from "./manager.listeners.js";

let registered = false;

export const registerEventListeners = () => {
  if (registered) return;
  registerManagerListeners();
  registerEmployeeListeners();
  registerCycleListeners();
  registered = true;
};
