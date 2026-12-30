'use strict';
// Gets the Forge page ready for a build. Run it with:  node scripts/prepare.js
//   reads  page/index.html (the Forge page you upload; that one file is all a new release needs)
//   checks it is JDK Forge and finds its version in the page itself
//   writes app/index.html, app/page.json (version, sha256, size), app/config.json (the GitHub repository the app updates from)
//   writes release-files/latest.json (what installed apps read) and release-files/notes.md, and prints the version
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = path.join(__dirname, '..');
const src = path.join(root, 'page', 'index.html');
if (!fs.existsSync(src)) { console.error('page/index.html is missing: upload the Forge page there.'); process.exit(1); }
const buf = fs.readFileSync(src), txt = buf.toString('utf8');
const m = /var FORGE_VERSION = '(\d+\.\d+\.\d+)'/.exec(txt);
if (!/<title>JDK Forge/.test(txt) || !m) { console.error('page/index.html does not look like the JDK Forge page (no title or no FORGE_VERSION).'); process.exit(1); }
if (buf.length < 200000) { console.error('page/index.html is too small to be the whole Forge page (' + buf.length + ' bytes).'); process.exit(1); }
const version = m[1], sha256 = crypto.createHash('sha256').update(buf).digest('hex');
// the title of the newest change-log entry, for the release notes
let title = ''; const c = /CHG_DATA_BEGIN\*\/\[\s*\{\s*"v":\s*"([^"]+)",\s*"title":\s*"((?:[^"\\]|\\.)*)"/.exec(txt); if (c && c[1] === version) { try { title = JSON.parse('"' + c[2] + '"'); } catch (e) { title = ''; } }
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')), needs = (pkg.jdkForge && pkg.jdkForge.pageNeedsShellApi) || 1;
fs.mkdirSync(path.join(root, 'app'), { recursive: true }); fs.mkdirSync(path.join(root, 'release-files'), { recursive: true });
fs.writeFileSync(path.join(root, 'app', 'index.html'), buf);
fs.writeFileSync(path.join(root, 'app', 'page.json'), JSON.stringify({ version, sha256, size: buf.length }));
const repo = process.env.GITHUB_REPOSITORY || process.env.JDK_FORGE_REPO; if (repo) fs.writeFileSync(path.join(root, 'app', 'config.json'), JSON.stringify({ repo }));
fs.writeFileSync(path.join(root, 'release-files', 'latest.json'), JSON.stringify({ version, sha256, size: buf.length, minShellApi: needs, released: new Date().toISOString().slice(0, 10), notes: title }, null, 2) + '\n');
fs.writeFileSync(path.join(root, 'release-files', 'notes.md'), 'JDK Forge ' + version + (title ? ': ' + title : '') + '\n\nInstall: download the file for your computer below (Windows: JDK-Forge-Setup, Mac: the .dmg for your chip, Linux: the .AppImage). Copies that are already installed offer this version by themselves.\n');
if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, 'version=' + version + '\ntitle=' + title.replace(/[\r\n]/g, ' ') + '\n');
console.log('page ' + version + ', ' + buf.length + ' bytes, sha256 ' + sha256.slice(0, 12) + '..., needs shell api ' + needs + (title ? ', "' + title + '"' : ''));
