import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

test('setup commands silence /dev/tty failures before opening the device', async () => {
  const setup = await readFile(new URL('../commands/setup.md', import.meta.url), 'utf8');

  assert.doesNotMatch(setup, /stty size <\/dev\/tty 2>\/dev\/null/);
  assert.equal(setup.match(/stty size 2>\/dev\/null <\/dev\/tty/g)?.length, 1);
});

test('setup only offers the Bun runtime', async () => {
  const setup = await readFile(new URL('../commands/setup.md', import.meta.url), 'utf8');

  assert.doesNotMatch(setup, /command -v node/);
  assert.doesNotMatch(setup, /dist\/index\.js/);
  assert.doesNotMatch(setup, /PowerShell/i);
  assert.doesNotMatch(setup, /\$env:|\$existingCommand|\$backupPath/i);
  assert.match(setup, /command -v bun/);
  assert.match(setup, /WSL/);
});

test('setup runs Bun without project bunfig.toml or .env', async () => {
  const setup = await readFile(new URL('../commands/setup.md', import.meta.url), 'utf8');
  const runs = setup.match(/"\{RUNTIME_PATH\}" [^\n']*/g) ?? [];

  assert.equal(runs.length, 3, 'statusLine command plus the two settings.json readers');
  for (const run of runs) {
    // A project's bunfig.toml preload would otherwise print into the statusline.
    assert.match(run, /^"\{RUNTIME_PATH\}" --config=\/dev\/null /, run);
  }
  assert.match(setup, /exec "\{RUNTIME_PATH\}" --config=\/dev\/null --env-file \/dev\/null /);
});

test('setup statusLine commands exit when plugin_dir is empty instead of running a relative path', async () => {
  const setup = await readFile(new URL('../commands/setup.md', import.meta.url), 'utf8');
  const commands = setup.split('\n').filter((line) => line.includes('exec "{RUNTIME_PATH}"'));

  assert.ok(commands.length > 0, 'no statusLine command found');
  for (const command of commands) {
    // An empty plugin_dir would run the open project's src/index.ts on every refresh (#759).
    const guard = command.indexOf('[ -n "$plugin_dir" ] || exit 0;');
    assert.ok(guard !== -1 && guard < command.indexOf('exec "{RUNTIME_PATH}"'), command);
  }
});

test('setup gates Windows before Step 0', async () => {
  const setup = await readFile(new URL('../commands/setup.md', import.meta.url), 'utf8');

  assert.ok(
    setup.indexOf('WSL') !== -1 && setup.indexOf('WSL') < setup.indexOf('## Step 0'),
    'the Windows/WSL gate must appear before Step 0',
  );
});

test('setup finds installs under CLAUDE_CODE_PLUGIN_CACHE_DIR when it is set (#838)', async () => {
  const setup = await readFile(new URL('../commands/setup.md', import.meta.url), 'utf8');
  const commands = setup.split('\n').filter((line) => line.includes('exec "{RUNTIME_PATH}"'));

  assert.ok(commands.length > 0, 'no statusLine command found');
  for (const command of commands) {
    // Claude Code moves the whole plugins root there, with the cache in its cache/ subdirectory.
    assert.match(command, /"\$\{CLAUDE_CODE_PLUGIN_CACHE_DIR:-\$\{CLAUDE_CONFIG_DIR:-\$HOME\/\.claude\}\/plugins\}"\/cache\//, command);
  }
});
