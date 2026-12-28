// npm run publish – veröffentlicht die Seite auf GitHub Pages, ohne GitHub Actions.
// Ablauf: sauberer Arbeitsstand → npm run check (inkl. Build) → dist/ in den Zweig gh-pages → Push.
// GitHub Pages: Settings → Pages → Source „Deploy from a branch“ → gh-pages / (root).
import { execSync } from "node:child_process";
import { cpSync, rmSync, writeFileSync, readdirSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { assertReleaseHead, parseRemoteRef } from "./release-guard.mjs";

const sh = (c, opt = {}) => execSync(c, { stdio: ["ignore", "pipe", "inherit"], ...opt }).toString().trim();
const laut = (c, opt = {}) => execSync(c, { stdio: "inherit", ...opt });

const commit = sh("git rev-parse HEAD"), zweig = sh("git branch --show-current");
const remoteRef = ref => parseRemoteRef(sh(`git ls-remote --exit-code origin ${ref}`), ref);
const verifyHead = () => assertReleaseHead({branch:zweig, head:commit, remoteMain:remoteRef("refs/heads/main"), dirty:!!sh("git status --porcelain")});
verifyHead();
const pagesHead = remoteRef("refs/heads/gh-pages");

laut("npm run test:unit");
laut("node scripts/check.mjs --webkit");
laut("node scripts/check.mjs");          // bricht bei Fehlern ab, baut dist/

// A failed fetch is not proof that the deployment branch does not exist.
verifyHead();
laut("git fetch --depth=1 origin gh-pages");
if (sh("git rev-parse FETCH_HEAD") !== pagesHead) throw new Error("gh-pages changed during validation; retry from current refs");
const wt = mkdtempSync(join(tmpdir(), "gh-pages-"));
laut(`git worktree add --detach "${wt}" FETCH_HEAD`);
try {
  for (const f of readdirSync(wt)) if (f !== ".git") rmSync(join(wt, f), { recursive: true, force: true });
  cpSync("dist", wt, { recursive: true });
  writeFileSync(join(wt, ".nojekyll"), "");  // GitHub Pages liefert die Dateien unverändert aus
  laut("git add -A", { cwd: wt });
  if (!sh("git status --porcelain", { cwd: wt })) console.log("✓ gh-pages ist schon aktuell");
  else {
    laut(`git commit -q -m "Veröffentlichung ${commit.slice(0, 7)} (${zweig})"`, { cwd: wt });
    verifyHead();
    if (remoteRef("refs/heads/gh-pages") !== pagesHead) throw new Error("gh-pages changed during build; retry");
    laut("git -c push.negotiate=true push origin HEAD:refs/heads/gh-pages", { cwd: wt });
    console.log(`✓ veröffentlicht: Commit ${commit.slice(0, 7)} → gh-pages (online nach ca. 1 Minute)`);
  }
} finally {
  laut(`git worktree remove --force "${wt}"`);
}
