// The footer's facts about the site itself, read from git at build time: how many changes, and the latest one.
// CI checks out the full history for this (fetch-depth: 0 in deploy.yml); without git the footer drops the line.
import { execSync } from 'node:child_process';

const git = (args: string) => {
  try { return execSync('git ' + args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], env: { ...process.env, TZ: 'Asia/Seoul' } }).trim(); } catch { return ''; }
};
const count = +git('rev-list --count --no-merges HEAD') || 0;
// the subject without its parenthetical: "Hero wall: sharp when tilted (laid out at 2x…)" → "Hero wall: sharp when tilted"
const subject = git('log -1 --no-merges --format=%s').replace(/\s*\(.*$/, '').replace(/\.$/, '');
const date = git('log -1 --no-merges --format=%cd --date=format-local:%Y-%m-%d');
/** null on a shallow or missing checkout, where the count would be wrong. */
export const CHANGES = count > 1 && subject && date ? { count, subject, date } : null;
