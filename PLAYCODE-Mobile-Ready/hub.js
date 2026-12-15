/* PLAYCODE — Git Practice + Public GitHub Explorer */
(() => {
  'use strict';

  const STORAGE_KEY = 'playcode_workspace_v1';
  const GIT_KEY = 'playcode_git_practice_v1';
  const screen = document.getElementById('git-screen');
  const statusBadge = document.getElementById('git-status-badge');
  const repoBox = document.getElementById('repo-cards');
  const searchInput = document.getElementById('repo-search-q');
  const searchButton = document.getElementById('btn-search-repos');

  let gitState;
  try {
    gitState = JSON.parse(localStorage.getItem(GIT_KEY) || 'null');
  } catch (_) { gitState = null; }
  if (!gitState || !Array.isArray(gitState.branches)) {
    gitState = {
      branch: 'main',
      branches: ['main'],
      staged: [],
      commits: [{ hash: '7f3a91c', branch: 'main', msg: 'chore: init PLAYCODE practice workspace' }]
    };
  }

  const escapeText = (value) => String(value ?? '');
  function saveGitState() {
    try { localStorage.setItem(GIT_KEY, JSON.stringify(gitState)); } catch (_) {}
  }
  function log(message) {
    screen.textContent += `${message}\n`;
    screen.scrollTop = screen.scrollHeight;
  }
  function getWorkspace() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (saved && saved.files && typeof saved.files === 'object') return saved;
    } catch (_) {}
    return {
      files: { 'main.py': { lang: 'python', content: 'print("Hello from PLAYCODE")' } },
      activeFile: 'main.py', lang: 'python',
      ext: { autoClose: true, intellisense: true, autoIndent: true, deviceSync: true }
    };
  }
  function updateBranch() {
    statusBadge.textContent = `Practice branch: ${gitState.branch}`;
  }

  function runGit(raw) {
    const cmd = raw.trim();
    if (!cmd) return;
    log(`guest@playcode:~$ ${cmd}`);
    const ws = getWorkspace();
    const files = Object.keys(ws.files);

    if (cmd === 'clear') { screen.textContent = ''; return; }
    if (cmd === 'help') {
      log('PLAYCODE local Git practice commands:\n  git init\n  git status\n  git add .\n  git add <filename>\n  git commit -m "message"\n  git branch\n  git checkout <branch>\n  git checkout -b <new-branch>\n  git log\n  git diff\n  git push\n  ls\n  clear\n\nNote: this is a local learning simulator. It does not create a real Git repository or push to GitHub.');
      return;
    }
    if (cmd === 'ls') { log(files.join('   ') || '(no files)'); return; }
    if (cmd === 'git init') { log('Initialized PLAYCODE local Git practice workspace.'); return; }
    if (cmd === 'git status') {
      log(`On practice branch ${gitState.branch}\nWorkspace files: ${files.join(', ') || '(none)'}\nStaged: ${gitState.staged.length ? gitState.staged.join(', ') : 'none'}\n\nThis is a simulated Git environment; no remote repository is connected.`);
      return;
    }
    if (cmd === 'git add .' || cmd === 'git add --all') {
      gitState.staged = [...files];
      saveGitState();
      log(`Staged ${files.length} workspace file(s).`);
      return;
    }
    if (cmd.startsWith('git add ')) {
      const target = cmd.slice(8).trim();
      if (!ws.files[target]) { log(`File not found: ${target}`); return; }
      if (!gitState.staged.includes(target)) gitState.staged.push(target);
      saveGitState();
      log(`Staged ${target}`);
      return;
    }
    if (cmd.startsWith('git commit')) {
      if (!gitState.staged.length) { log('Nothing staged. Use git add . first.'); return; }
      const m = cmd.match(/-m\s+["'](.+?)["']\s*$/);
      if (!m) { log('Usage: git commit -m "your message"'); return; }
      const hash = Math.random().toString(16).slice(2, 9);
      gitState.commits.unshift({ hash, branch: gitState.branch, msg: m[1], files: [...gitState.staged] });
      gitState.staged = [];
      saveGitState();
      log(`[${gitState.branch} ${hash}] ${m[1]}`);
      return;
    }
    if (cmd === 'git branch') {
      log(gitState.branches.map(b => (b === gitState.branch ? `* ${b}` : `  ${b}`)).join('\n'));
      return;
    }
    if (cmd.startsWith('git checkout -b ')) {
      const name = cmd.slice('git checkout -b '.length).trim();
      if (!/^[a-zA-Z0-9._/-]{1,80}$/.test(name)) { log('Invalid branch name. Use letters, numbers, dots, underscores, slashes or hyphens.'); return; }
      if (gitState.branches.includes(name)) { log(`Branch already exists: ${name}`); return; }
      gitState.branches.push(name);
      gitState.branch = name;
      saveGitState(); updateBranch();
      log(`Switched to a new practice branch '${name}'`);
      return;
    }
    if (cmd.startsWith('git checkout ')) {
      const name = cmd.slice('git checkout '.length).trim();
      if (!gitState.branches.includes(name)) { log(`Branch not found: ${name}`); return; }
      gitState.branch = name;
      saveGitState(); updateBranch();
      log(`Switched to practice branch '${name}'`);
      return;
    }
    if (cmd === 'git log') {
      log(gitState.commits.map(c => `commit ${c.hash} (${c.branch}) — ${c.msg}`).join('\n') || '(no commits)');
      return;
    }
    if (cmd === 'git diff') {
      log(gitState.staged.length
        ? `Staged files:\n${gitState.staged.map(f => `  modified: ${f}`).join('\n')}\n\nThis practice simulator tracks staged filenames, not line-by-line Git diffs.`
        : 'No staged files. Use git add . to stage workspace files.');
      return;
    }
    if (cmd === 'git push' || cmd.startsWith('git push ')) {
      log('Simulation only: no files were uploaded and no GitHub repository was changed.\nTo push real commits, connect a GitHub account and use the authenticated contribution workflow (not yet configured).');
      return;
    }
    log(`Unknown command: ${cmd}. Type 'help' for supported practice commands.`);
  }

  document.getElementById('git-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const input = document.getElementById('git-cmd-input');
    runGit(input.value);
    input.value = '';
    input.focus();
  });
  document.addEventListener('click', (event) => {
    const quick = event.target.closest('[data-quick-git]');
    if (quick) runGit(quick.dataset.quickGit);
  });

  const languageFor = (path) => {
    const ext = (path.split('.').pop() || '').toLowerCase();
    return ({
      py: 'python', pyw: 'python', c: 'c', h: 'c', cc: 'cpp', cpp: 'cpp', cxx: 'cpp',
      hpp: 'cpp', java: 'java', js: 'js', mjs: 'js', cjs: 'js', ts: 'js', jsx: 'js',
      tsx: 'js', html: 'web', htm: 'web', css: 'web', scss: 'web', md: 'web',
      json: 'web', yml: 'web', yaml: 'web', xml: 'web', txt: 'web', sh: 'web',
      sql: 'web', go: 'web', rs: 'web', php: 'web', rb: 'web'
    })[ext] || 'web';
  };
  const TEXT_EXTENSIONS = /\.(py|pyw|c|h|cc|cpp|cxx|hpp|java|js|mjs|cjs|ts|tsx|jsx|html?|css|scss|md|json|ya?ml|xml|txt|sh|sql|go|rs|php|rb|toml|ini|gitignore|dockerfile)$/i;

  async function githubFetch(url, signal) {
    const response = await fetch(url, {
      headers: { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' },
      signal
    });
    if (!response.ok) {
      let detail = `${response.status} ${response.statusText}`;
      try {
        const data = await response.json();
        if (data.message) detail += ` — ${data.message}`;
      } catch (_) {}
      throw new Error(detail);
    }
    return response.json();
  }

  function makeRepoCard(repo) {
    const card = document.createElement('article');
    card.className = 'card';
    card.style.padding = '14px';
    const top = document.createElement('div');
    top.style.cssText = 'display:flex;justify-content:space-between;gap:8px;align-items:flex-start;margin-bottom:7px;';
    const title = document.createElement('a');
    title.href = repo.html_url;
    title.target = '_blank';
    title.rel = 'noopener noreferrer';
    title.textContent = repo.full_name;
    title.style.cssText = 'font-size:13.5px;font-weight:800;overflow-wrap:anywhere;color:var(--text);';
    const stars = document.createElement('span');
    stars.textContent = `★ ${Number(repo.stargazers_count || 0).toLocaleString()}`;
    stars.style.cssText = 'color:var(--gold);font-size:12px;white-space:nowrap;';
    top.append(title, stars);

    const desc = document.createElement('p');
    desc.textContent = repo.description || 'No description provided.';
    desc.style.cssText = 'font-size:12px;color:var(--muted);margin-bottom:10px;overflow-wrap:anywhere;';
    const meta = document.createElement('div');
    meta.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;';
    const language = document.createElement('span');
    language.textContent = `${repo.language || 'Mixed'} · ${Number(repo.forks_count || 0).toLocaleString()} forks`;
    language.style.cssText = 'font-size:11px;color:var(--cyan);';
    const open = document.createElement('button');
    open.type = 'button';
    open.className = 'btn btn-run';
    open.textContent = 'Import real files into IDE';
    open.dataset.owner = repo.owner.login;
    open.dataset.repo = repo.name;
    open.dataset.branch = repo.default_branch || 'main';
    open.style.cssText = 'padding:8px 10px;font-size:11px;';
    meta.append(language, open);
    card.append(top, desc, meta);
    return card;
  }

  async function searchRepos() {
    const query = searchInput.value.trim() || 'good first issue algorithm';
    searchButton.disabled = true;
    searchButton.textContent = 'Searching…';
    repoBox.replaceChildren();
    const loading = document.createElement('p');
    loading.textContent = 'Loading public repositories from GitHub…';
    loading.style.color = 'var(--muted)';
    repoBox.append(loading);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    try {
      const data = await githubFetch(
        `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&sort=stars&order=desc&per_page=12`,
        controller.signal
      );
      repoBox.replaceChildren();
      if (!data.items?.length) {
        const empty = document.createElement('p');
        empty.textContent = 'No repositories found. Try a broader search.';
        repoBox.append(empty);
        return;
      }
      data.items.forEach(repo => repoBox.append(makeRepoCard(repo)));
    } catch (error) {
      const message = document.createElement('p');
      message.style.color = 'var(--red)';
      message.textContent = error.name === 'AbortError'
        ? 'GitHub request timed out. Please try again.'
        : `Could not load GitHub repositories: ${error.message}`;
      repoBox.replaceChildren(message);
    } finally {
      clearTimeout(timeout);
      searchButton.disabled = false;
      searchButton.textContent = 'Search';
    }
  }

  async function importRepository(button) {
    const owner = button.dataset.owner;
    const repo = button.dataset.repo;
    const branch = button.dataset.branch || 'main';
    const originalText = button.textContent;
    button.disabled = true;
    button.textContent = 'Importing…';
    try {
      const treeData = await githubFetch(
        `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/git/trees/${encodeURIComponent(branch)}?recursive=1`
      );
      if (treeData.truncated) throw new Error('This repository is too large to import in one pass. Open it on GitHub or try a smaller repository.');
      const candidates = (treeData.tree || [])
        .filter(item => item.type === 'blob' && item.size <= 180000 && TEXT_EXTENSIONS.test(item.path))
        .slice(0, 35);
      if (!candidates.length) throw new Error('No supported text/source files found in this repository.');
      const selected = candidates.slice(0, 22);
      const imported = {};
      let totalBytes = 0;
      const concurrency = 4;
      for (let i = 0; i < selected.length; i += concurrency) {
        const batch = selected.slice(i, i + concurrency);
        const results = await Promise.all(batch.map(async item => {
          const rawUrl = `https://raw.githubusercontent.com/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/${encodeURIComponent(branch)}/${item.path.split('/').map(encodeURIComponent).join('/')}`;
          const response = await fetch(rawUrl);
          if (!response.ok) throw new Error(`Could not download ${item.path} (${response.status}).`);
          const content = await response.text();
          if (content.includes('\u0000')) return null;
          return { path: item.path, content };
        }));
        for (const file of results) {
          if (!file) continue;
          const size = new Blob([file.content]).size;
          if (totalBytes + size > 1200000) break;
          totalBytes += size;
          imported[file.path] = { lang: languageFor(file.path), content: file.content };
        }
      }
      const paths = Object.keys(imported);
      if (!paths.length) throw new Error('No files could be imported.');
      const ws = getWorkspace();
      ws.files = { ...ws.files, ...imported };
      ws.activeFile = paths.find(path => /(^|\/)(readme\.md|main\.(py|c|cpp|js)|index\.html)$/i.test(path)) || paths[0];
      ws.lang = imported[ws.activeFile].lang;
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(ws)); }
      catch (_) { throw new Error('Browser storage is full. Export or remove some workspace files and retry.'); }
      log(`Imported ${paths.length} real file(s) from ${owner}/${repo}@${branch} into the IDE workspace.`);
      log('Note: importing files does not clone Git history or grant write access to the repository.');
      window.location.href = 'index.html';
    } catch (error) {
      alert(`Repository import failed: ${error.message}`);
      button.disabled = false;
      button.textContent = originalText;
    }
  }

  repoBox.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-owner][data-repo]');
    if (button) importRepository(button);
  });
  searchButton.addEventListener('click', searchRepos);
  searchInput.addEventListener('keydown', event => {
    if (event.key === 'Enter') searchRepos();
  });

  updateBranch();
  searchRepos();
})();
