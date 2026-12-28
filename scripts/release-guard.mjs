// Pure release prerequisites; usable by both local and connector-driven publishers.
const sha = value => typeof value === 'string' && /^[a-f0-9]{40}$/.test(value);
export function assertReleaseHead({branch,head,remoteMain,dirty}) {
  if (branch !== 'main') throw new Error('Release requires main');
  if (dirty !== false) throw new Error('Release requires a clean working tree');
  if (!sha(head) || !sha(remoteMain) || head !== remoteMain) throw new Error('Release requires the exact current origin/main commit');
  return true;
}
export function parseRemoteRef(output,ref) {
  const lines=output.trim().split('\n');
  const matches=lines.map(line=>line.split(/\s+/)).filter(row=>row[1]===ref);
  if(matches.length!==1||matches[0].length!==2||!sha(matches[0][0])) throw new Error('Missing or ambiguous remote ref: '+ref);
  return matches[0][0];
}
