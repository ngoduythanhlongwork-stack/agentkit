import { cac } from 'cac';
import { readFile } from 'node:fs/promises';
import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { resolveProfiles, listProfiles, profileHasTemplates } from './profiles.js';
import { runWizard } from './wizard.js';
import { installOnce } from './execute.js';
import { runDoctor } from './doctor.js';
import { printIntro, printPlan, printNextSteps } from './ux.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PKG = JSON.parse(await readFile(path.join(HERE, '..', 'package.json'), 'utf8')) as { version: string };

const cli = cac('agentkit');

cli
  .command('[...profiles]', 'Install Claude Code dev config into the current directory')
  .option('--dry-run', 'Print the plan; write nothing')
  .option('--force', 'Overwrite conflicts')
  .option('--no-prompts', 'CI mode: profile required, no wizard')
  .option('--list', 'List profiles and exit')
  .option('--doctor', 'Health-check an installed setup and exit')
  .action(async (profileArgs: string[], flags: Record<string, unknown>) => {
    if (flags.list) {
      for (const p of listProfiles()) console.log(`  ${p.name.padEnd(16)} ${p.description}`);
      return;
    }
    if (flags.doctor) {
      const { code, findings } = await runDoctor(process.cwd());
      findings.forEach((f) => console.log(`  ${f}`));
      process.exit(code);
    }

    let names = profileArgs ?? [];
    if (names.length === 0) {
      if (flags.prompts === false || !process.stdin.isTTY) {
        console.error('Error: a profile is required (e.g. `agentkit next`).');
        process.exit(2);
      }
      printIntro(PKG.version);
      names = await runWizard();
    } else {
      printIntro(PKG.version);
    }

    let profiles;
    try { profiles = resolveProfiles(names); }
    catch (e) { console.error(`Error: ${(e as Error).message}`); process.exit(2); }

    for (const p of profiles) {
      if (!profileHasTemplates(p)) {
        console.error(`  Warning: profile "${p.name}" has no stack templates yet (Milestone 1 ships: next). Installing shared config only.`);
      }
    }

    const cwd = process.cwd();
    if (flags.dryRun) {
      // Dry run: compute ops without writing by reusing installOnce's planning is overkill;
      // for M1 we simply state intent. (Full plan-preview lands in M2.)
      console.log(`  (dry-run) would install: ${profiles.map((p) => p.name).join(', ')}`);
      return;
    }

    const ops = await installOnce(cwd, profiles.map((p) => p.name), flags.force ? 'overwrite' : 'ask');
    printPlan(ops);
    printNextSteps(profiles.map((p) => p.name).join(', '));
  });

cli.help();
cli.version(PKG.version);

const isMain = (() => {
  try {
    const entry = process.argv[1];
    return !!entry && realpathSync(fileURLToPath(import.meta.url)) === realpathSync(entry);
  } catch { return false; }
})();
if (isMain) cli.parse();
