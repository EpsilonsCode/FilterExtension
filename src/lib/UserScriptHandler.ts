import browser from "webextension-polyfill";

// export function computeScriptDifferences(
//   oldScripts: browser.UserScripts.UserScriptFilter[],
//   newScripts: browser.UserScripts.UserScriptFilter[]
// ) {
//   let scriptIdsToRemove = [];
//   let scriptsToUpdate = [];
//   let scriptsToRegister = [];

//   for (let script of oldScripts) {
//     if (!newScripts.some((s) => s.id === script.id)) {
//       // old script no longer exists. We should remove it.
//       scriptIdsToRemove.push(script.id);
//     }
//   }
//   for (let script of newScripts) {
//     let oldScript = oldScripts.find((s) => s.id === script.id);
//     if (!oldScript) {
//       scriptsToRegister.push(script);
//     } else if (!isSameRegisteredUserScript(script, oldScript)) {
//       // Script was updated, remove old one and register new one.
//       scriptsToUpdate.push(script);
//     } else {
//       // oldScript is kept when we do not update or remove it.
//     }
//   }

//   return { scriptIdsToRemove, scriptsToUpdate, scriptsToRegister };
// }
