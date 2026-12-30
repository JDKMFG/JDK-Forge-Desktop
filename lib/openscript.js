'use strict';
// The few lines the shell runs inside the Forge page to open a file the person double-clicked.
// The file is fetched from the shell by a one-time address, wrapped in a File, and handed to the same function the page uses for drag and drop (importFiles).
function openScript(origin, token, name) {
  return '(async () => { for (let i = 0; i < 300; i++) { if (typeof importFiles === "function" && typeof A !== "undefined" && document.getElementById("modal")) break; await new Promise(r => setTimeout(r, 200)); }'
    + ' if (typeof importFiles !== "function") return "notready"; const r = await fetch(' + JSON.stringify(origin + '/__open/' + token) + '); if (!r.ok) return "nofile"; const b = await r.blob(); await importFiles([new File([b], ' + JSON.stringify(name) + ')]); return "ok"; })()';
}
module.exports = { openScript };
