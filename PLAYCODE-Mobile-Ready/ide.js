/* PLAYCODE — Page 1 IDE, Device File System, Extensions & Multi-Engine Runner | developed by preetham HB */
(() => {
  'use strict';

  const STARTERS = {
    python: {
      name: 'main.py',
      code: `import sys

def compute_score(dev, base, bonus, extras):
    return {"developer": dev, "total": base + bonus + sum(extras)}

dev = sys.argv[1] if len(sys.argv) > 1 else "Preetham"
a = int(sys.argv[2]) if len(sys.argv) > 2 else 10
b = int(sys.argv[3]) if len(sys.argv) > 3 else 25
stdin_vals = [int(x) for x in sys.stdin.read().split()] or [5, 7]

print("Result:", compute_score(dev, a, b, stdin_vals))
`
    },
    cpp: {
      name: 'main.cpp',
      code: `#include <iostream>
#include <string>
using namespace std;

int main(int argc, char* argv[]) {
    string dev = (argc > 1) ? argv[1] : "Preetham";
    int a = (argc > 2) ? stoi(argv[2]) : 10;
    int b = (argc > 3) ? stoi(argv[3]) : 25;
    int x = 0, y = 0;
    if (cin >> x >> y) {
        cout << "Dev: " << dev << " | Total: " << (a + b + x + y) << endl;
    } else {
        cout << "Dev: " << dev << " | Base: " << (a + b) << endl;
    }
    return 0;
}
`
    },
    c: {
      name: 'main.c',
      code: `#include <stdio.h>
#include <stdlib.h>

int main(int argc, char* argv[]) {
    const char* dev = (argc > 1) ? argv[1] : "Preetham";
    int a = (argc > 2) ? atoi(argv[2]) : 10;
    int b = (argc > 3) ? atoi(argv[3]) : 25;
    int x = 1, y = 1;
    scanf("%d %d", &x, &y);
    printf("Dev: %s | Checksum: %d\\n", dev, (a + b) * (x + y));
    return 0;
}
`
    },
    java: {
      name: 'Main.java',
      code: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        String dev = args.length > 0 ? args[0] : "Preetham";
        int a = args.length > 1 ? Integer.parseInt(args[1]) : 10;
        int b = args.length > 2 ? Integer.parseInt(args[2]) : 25;
        Scanner sc = new Scanner(System.in);
        int x = sc.hasNextInt() ? sc.nextInt() : 5;
        int y = sc.hasNextInt() ? sc.nextInt() : 7;
        System.out.println("Dev: " + dev + " | Total: " + (a + b + x + y));
    }
}
`
    },
    js: {
      name: 'app.js',
      code: `function summarize(dev, a, b, extras) {
  return { dev, total: a + b + extras.reduce((s, n) => s + n, 0) };
}
const args = process.argv.slice(2);
const extras = (STDIN_DATA || "5 7").trim().split(/\\s+/).map(Number);
console.log(JSON.stringify(summarize(args[0] || "Preetham", Number(args[1] || 10), Number(args[2] || 25), extras)));
`
    },
    web: {
      name: 'index.html',
      code: `<!DOCTYPE html>
<html>
<body style="background:#09090d;color:#fff;font-family:sans-serif;padding:20px;">
  <h2 style="color:#ef233c;">PLAYCODE Live Web Preview</h2>
  <p id="out">Ready for interactive DOM & CSS testing.</p>
  <button style="background:#ef233c;color:#fff;border:none;padding:8px 14px;border-radius:6px;cursor:pointer;" onclick="document.getElementById('out').textContent='Clicked at ' + new Date().toLocaleTimeString()">Click Me</button>
</body>
</html>`
    }
  };

  const EXTENSIONS = [
    { id: 'autoClose', name: 'Auto Close Brackets & Quotes', desc: 'VS Code pair completion' },
    { id: 'intellisense', name: 'IntelliSense Snippets', desc: 'Context keyword popup' },
    { id: 'autoIndent', name: 'Smart Auto-Indent', desc: 'Block indentation on Enter' },
    { id: 'deviceSync', name: 'Direct Device File Link', desc: 'File System Access API' }
  ];

  const STORAGE_KEY = 'playcode_workspace_v1';
  let workspace;
  try {
    workspace = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
  } catch (e) {
    workspace = null;
  }
  if (!workspace || !workspace.files || !Object.keys(workspace.files).length) {
    workspace = {
      lang: 'python',
      activeFile: 'main.py',
      files: {
        'main.py': { lang: 'python', content: STARTERS.python.code }
      },
      ext: { autoClose: true, intellisense: true, autoIndent: true, deviceSync: true }
    };
  }
  workspace.ext = {
    autoClose: true, intellisense: true, autoIndent: true, deviceSync: true,
    ...(workspace.ext && typeof workspace.ext === 'object' ? workspace.ext : {})
  };
  if (!workspace.files[workspace.activeFile]) workspace.activeFile = Object.keys(workspace.files)[0];
  Object.entries(workspace.files).forEach(([name, file]) => {
    if (!file || typeof file !== 'object') workspace.files[name] = { lang: 'python', content: '' };
    else {
      if (typeof file.content !== 'string') file.content = '';
      if (!file.lang) file.lang = STARTERS[name.split('.').pop()] ? name.split('.').pop() : 'python';
    }
  });

  let activeFileHandle = null;
  const codeBox = document.getElementById('code-box');
  const gutter = document.getElementById('gutter');
  const acMenu = document.getElementById('ac-menu');
  const consoleOut = document.getElementById('console-out');
  const liveFrame = document.getElementById('live-frame');
  const runBtn = document.getElementById('btn-run');

  function saveWorkspace() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(workspace)); } catch (e) {}
  }

  function updateGutter() {
    const count = codeBox.value.split('\n').length;
    gutter.innerHTML = Array.from({ length: count }, (_, i) => i + 1).join('<br>');
  }

  function renderFileStrip() {
    const strip = document.getElementById('file-strip');
    strip.innerHTML = '';
    Object.keys(workspace.files).forEach(fname => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'file-chip' + (fname === workspace.activeFile ? ' active' : '');
      btn.dataset.file = fname;
      btn.textContent = fname;
      strip.appendChild(btn);
    });
  }

  function openFile(fname) {
    if (!workspace.files[fname]) return;
    workspace.activeFile = fname;
    workspace.lang = workspace.files[fname].lang;
    codeBox.value = workspace.files[fname].content;
    document.getElementById('active-file-title').textContent = fname;
    document.querySelectorAll('.lang-pill').forEach(p => p.classList.toggle('active', p.dataset.lang === workspace.lang));
    updateGutter();
    renderFileStrip();
    saveWorkspace();
  }

  function renderExtensions() {
    const grid = document.getElementById('ext-grid');
    grid.innerHTML = '';
    EXTENSIONS.forEach(ex => {
      const enabled = !!workspace.ext[ex.id];
      const div = document.createElement('div');
      div.className = 'ext-card' + (enabled ? ' enabled' : '');
      div.innerHTML = `<div><div style="font-size:12px;font-weight:700;">${ex.name}</div><div style="font-size:11px;color:var(--muted);">${ex.desc}</div></div>
        <button type="button" class="btn" data-toggle-ext="${ex.id}" style="padding:4px 9px;font-size:11px;">${enabled ? 'ON' : 'OFF'}</button>`;
      grid.appendChild(div);
    });
  }

  /* DEVICE FILE SYSTEM */
  document.getElementById('btn-create-file').addEventListener('click', () => {
    const defaultExt = { python: 'py', cpp: 'cpp', c: 'c', java: 'java', js: 'js', web: 'html' }[workspace.lang];
    const name = prompt('Enter new file name (e.g. solution.py, app.js):', `script_${Object.keys(workspace.files).length + 1}.${defaultExt}`);
    if (!name) return;
    const ext = name.split('.').pop().toLowerCase();
    const langMap = { py: 'python', cpp: 'cpp', cc: 'cpp', c: 'c', java: 'java', js: 'js', html: 'web' };
    const lang = langMap[ext] || workspace.lang;
    workspace.files[name] = { lang, content: STARTERS[lang]?.code || '' };
    activeFileHandle = null;
    openFile(name);
  });

  document.getElementById('btn-open-device').addEventListener('click', async () => {
    if ('showOpenFilePicker' in window) {
      try {
        const [handle] = await window.showOpenFilePicker({ multiple: false });
        activeFileHandle = handle;
        const file = await handle.getFile();
        const text = await file.text();
        const ext = file.name.split('.').pop().toLowerCase();
        const langMap = { py: 'python', cpp: 'cpp', c: 'c', java: 'java', js: 'js', html: 'web' };
        workspace.files[file.name] = { lang: langMap[ext] || 'python', content: text };
        openFile(file.name);
        document.getElementById('device-status').textContent = `Linked to device file: ${file.name}`;
        return;
      } catch (e) {}
    }
    document.getElementById('fallback-file-picker').click();
  });

  document.getElementById('fallback-file-picker').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const text = await file.text();
    const ext = file.name.split('.').pop().toLowerCase();
    const langMap = { py: 'python', cpp: 'cpp', c: 'c', java: 'java', js: 'js', html: 'web' };
    workspace.files[file.name] = { lang: langMap[ext] || 'python', content: text };
    openFile(file.name);
    document.getElementById('device-status').textContent = `Loaded from device: ${file.name}`;
    e.target.value = '';
  });

  document.getElementById('btn-save-device').addEventListener('click', async () => {
    const content = codeBox.value;
    const fname = workspace.activeFile;
    if (activeFileHandle && 'createWritable' in activeFileHandle) {
      try {
        const writable = await activeFileHandle.createWritable();
        await writable.write(content);
        await writable.close();
        document.getElementById('device-status').textContent = `Saved directly to device: ${fname}`;
        consoleOut.textContent = `Saved '${fname}' directly to your device disk at ${new Date().toLocaleTimeString()}.`;
        return;
      } catch (e) {}
    }
    if ('showSaveFilePicker' in window) {
      try {
        const handle = await window.showSaveFilePicker({ suggestedName: fname });
        activeFileHandle = handle;
        const writable = await handle.createWritable();
        await writable.write(content);
        await writable.close();
        document.getElementById('device-status').textContent = `Connected & saved: ${fname}`;
        return;
      } catch (e) {}
    }
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fname;
    a.click();
    URL.revokeObjectURL(url);
    consoleOut.textContent = `Downloaded '${fname}' directly to your device storage.`;
  });

  /* INTELLISENSE & AUTO-BRACKETS */
  const SNIPPETS = {
    python: ['def ', 'return ', 'import sys', 'if __name__ == "__main__":', 'for i in range():', 'print()'],
    cpp: ['#include <iostream>', '#include <vector>', 'std::cout << ', 'int main(int argc, char* argv[])', 'return 0;'],
    c: ['#include <stdio.h>', '#include <stdlib.h>', 'printf("%d\\n", );', 'scanf("%d", &);'],
    java: ['public static void main(String[] args)', 'System.out.println();', 'Scanner sc = new Scanner(System.in);'],
    js: ['function ', 'const ', 'console.log();', 'process.argv.slice(2)'],
    web: ['<div class=""></div>', '<button onclick=""></button>', 'document.querySelector("")']
  };

  function showAutocomplete() {
    if (!workspace.ext.intellisense) { acMenu.classList.remove('open'); return; }
    const pos = codeBox.selectionStart;
    const match = codeBox.value.slice(0, pos).match(/[A-Za-z_#][A-Za-z0-9_]*$/);
    if (!match || match[0].length < 2) { acMenu.classList.remove('open'); return; }
    const q = match[0].toLowerCase();
    const hits = (SNIPPETS[workspace.lang] || []).filter(s => s.toLowerCase().includes(q)).slice(0, 5);
    if (!hits.length) { acMenu.classList.remove('open'); return; }
    acMenu.innerHTML = '';
    hits.forEach(h => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ac-item';
      b.dataset.snip = h;
      b.dataset.len = String(match[0].length);
      b.textContent = h;
      acMenu.appendChild(b);
    });
    acMenu.classList.add('open');
  }

  const PAIRS = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'" };
  codeBox.addEventListener('keydown', (e) => {
    const start = codeBox.selectionStart;
    const end = codeBox.selectionEnd;
    if (e.key === 'Enter' && workspace.ext.autoIndent) {
      e.preventDefault();
      const lineStart = codeBox.value.lastIndexOf('\n', Math.max(0, start - 1)) + 1;
      const currentLine = codeBox.value.slice(lineStart, start);
      const baseIndent = (currentLine.match(/^\s*/) || [''])[0];
      const trimmed = currentLine.trimEnd();
      const extraIndent = /(:|\{|\[|\()\s*$/.test(trimmed) ? '  ' : '';
      const insertion = '\n' + baseIndent + extraIndent;
      codeBox.setRangeText(insertion, start, end, 'end');
      onCodeEdit();
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      if (acMenu.classList.contains('open')) {
        const first = acMenu.querySelector('.ac-item');
        if (first) { first.click(); return; }
      }
      codeBox.setRangeText('  ', start, end, 'end');
      onCodeEdit();
      return;
    }
    if (workspace.ext.autoClose && PAIRS[e.key]) {
      e.preventDefault();
      const sel = codeBox.value.slice(start, end);
      codeBox.setRangeText(e.key + sel + PAIRS[e.key], start, end, 'end');
      codeBox.selectionStart = codeBox.selectionEnd = start + 1 + sel.length;
      onCodeEdit();
    }
  });

  function onCodeEdit() {
    workspace.files[workspace.activeFile].content = codeBox.value;
    updateGutter();
    showAutocomplete();
    saveWorkspace();
  }

  codeBox.addEventListener('input', onCodeEdit);
  codeBox.addEventListener('scroll', () => { gutter.scrollTop = codeBox.scrollTop; });

  /* ==================== REAL MULTI-ENGINE CODE EXECUTION ==================== */
  let pistonRuntimeListPromise = null;
  async function getPistonRuntime(lang) {
    const fallback = {
      python: { language: 'python', version: '3.10.0' },
      cpp: { language: 'c++', version: '10.2.0' },
      c: { language: 'c', version: '10.2.0' },
      java: { language: 'java', version: '15.0.2' },
      js: { language: 'javascript', version: '18.15.0' }
    };
    const language = ({ python: 'python', cpp: 'c++', c: 'c', java: 'java', js: 'javascript' })[lang];
    if (!language) return null;
    try {
      if (!pistonRuntimeListPromise) {
        pistonRuntimeListPromise = (async () => {
          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), 6000);
          try {
            const response = await fetch('https://emkc.org/api/v2/piston/runtimes', { signal: controller.signal });
            return response.ok ? await response.json() : [];
          } catch (_) {
            return [];
          } finally {
            clearTimeout(timeout);
          }
        })();
      }
      const runtimes = await pistonRuntimeListPromise;
      const found = (runtimes || []).find(runtime =>
        runtime.language === language || (runtime.aliases || []).includes(language)
      );
      if (found) return { language: found.language, version: found.version };
    } catch (_) {}
    return fallback[lang] || null;
  }

  async function tryPiston(lang, filename, code, args, stdin) {
    const rt = await getPistonRuntime(lang);
    if (!rt) return null;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 6500);
    try {
      const res = await fetch('https://emkc.org/api/v2/piston/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: ctrl.signal,
        body: JSON.stringify({
          language: rt.language,
          version: rt.version,
          files: [{ name: filename, content: code }],
          stdin: stdin,
          args: args
        })
      });
      clearTimeout(timer);
      if (!res.ok) return null;
      const data = await res.json();
      if (!data.run) return null;
      const compileOut = data.compile && data.compile.stderr ? data.compile.stderr + '\n' : '';
      const runOut = (data.run.stdout || '') + (data.run.stderr ? '\n' + data.run.stderr : '');
      return (compileOut + runOut).trim() || '(Program exited with 0 output)';
    } catch (e) {
      clearTimeout(timer);
      return null;
    }
  }

  async function tryWandbox(lang, code, args, stdin) {
    const compilers = {
      python: 'cpython-3.11.4',
      cpp: 'gcc-head',
      c: 'gcc-head',
      java: 'openjdk-head'
    };
    const comp = compilers[lang];
    if (!comp) return null;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 6500);
    try {
      const payload = {
        compiler: comp,
        code,
        stdin,
        'runtime-option-raw': args.join('\n')
      };
      if (lang === 'c') payload.options = 'c17';
      const res = await fetch('https://wandbox.org/api/compile.json', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: ctrl.signal,
        body: JSON.stringify(payload)
      });
      clearTimeout(timer);
      if (!res.ok) return null;
      const data = await res.json();
      const out = [data.compiler_error, data.program_message, data.program_error].filter(Boolean).join('\n').trim();
      return out || '(Program exited with 0 output)';
    } catch (e) {
      clearTimeout(timer);
      return null;
    }
  }

  /* Never evaluate user code in the main application page.
     Python/C/C++/Java/JavaScript use isolated cloud runners; HTML preview uses a sandboxed iframe. */
  function runBuiltInInterpreter(lang) {
    return `No cloud compiler is reachable for ${lang.toUpperCase()} right now. Check your connection and try again. Your code remains saved in this workspace.`;
  }

  async function executeCode() {
    const code = codeBox.value;
    const rawArgs = document.getElementById('cli-args').value;
    const args = (rawArgs.match(/(?:[^\s"]+|"[^"]*")+/g) || []).map(s => s.replace(/^"|"$/g, ''));
    const stdin = document.getElementById('stdin-box').value;
    const badge = document.getElementById('exec-badge');

    liveFrame.style.display = 'none';
    consoleOut.style.display = 'block';
    runBtn.disabled = true;
    badge.textContent = 'Running...';
    consoleOut.textContent = `Running ${workspace.activeFile}...`;

    try {
      if (workspace.lang === 'web') {
        consoleOut.style.display = 'none';
        liveFrame.style.display = 'block';
        liveFrame.srcdoc = `<script>window.CLI_ARGS=${JSON.stringify(args)};<\/script>` + code;
        badge.textContent = 'Web Rendered';
        return;
      }

      // 1. Try Piston Cloud Compiler
      let result = await tryPiston(workspace.lang, workspace.activeFile, code, args, stdin);
      if (result !== null) {
        consoleOut.textContent = result;
        badge.textContent = 'Executed (Cloud)';
        return;
      }

      // 2. Try Wandbox Cloud Compiler
      result = await tryWandbox(workspace.lang, code, args, stdin);
      if (result !== null) {
        consoleOut.textContent = result;
        badge.textContent = 'Executed (Cloud)';
        return;
      }

      // 3. Honest offline fallback (no unsafe in-page evaluation)
      consoleOut.textContent = runBuiltInInterpreter(workspace.lang, code, args, stdin);
      badge.textContent = 'Unavailable';
    } catch (err) {
      consoleOut.textContent = `Execution failed: ${err.message || err}`;
      badge.textContent = 'Error';
    } finally {
      runBtn.disabled = false;
    }
  }

  document.addEventListener('click', (e) => {
    const lp = e.target.closest('.lang-pill');
    if (lp) {
      const l = lp.dataset.lang;
      const st = STARTERS[l];
      if (!workspace.files[st.name]) workspace.files[st.name] = { lang: l, content: st.code };
      openFile(st.name);
      return;
    }
    const fc = e.target.closest('.file-chip');
    if (fc) { openFile(fc.dataset.file); return; }
    const sk = e.target.closest('.sym-key');
    if (sk) {
      const s = codeBox.selectionStart, end = codeBox.selectionEnd;
      if (sk.dataset.pair) {
        const [o, c] = sk.dataset.pair.split('');
        codeBox.setRangeText(o + c, s, end, 'end');
        codeBox.selectionStart = codeBox.selectionEnd = s + 1;
      } else {
        codeBox.setRangeText(sk.dataset.ins, s, end, 'end');
      }
      codeBox.focus();
      onCodeEdit();
      return;
    }
    const ac = e.target.closest('.ac-item');
    if (ac) {
      const p = codeBox.selectionStart;
      codeBox.setRangeText(ac.dataset.snip, p - Number(ac.dataset.len), p, 'end');
      acMenu.classList.remove('open');
      codeBox.focus();
      onCodeEdit();
      return;
    }
    const te = e.target.closest('[data-toggle-ext]');
    if (te) {
      const id = te.dataset.toggleExt;
      workspace.ext[id] = !workspace.ext[id];
      renderExtensions();
      saveWorkspace();
    }
  });

  runBtn.addEventListener('click', executeCode);
  document.getElementById('btn-clear-console').addEventListener('click', () => { consoleOut.textContent = ''; });
  document.getElementById('btn-format-code').addEventListener('click', () => {
    codeBox.value = codeBox.value.split('\n').map(l => l.replace(/\s+$/, '')).join('\n');
    onCodeEdit();
  });
  document.getElementById('btn-toggle-ext').addEventListener('click', () => {
    const d = document.getElementById('ext-drawer');
    d.style.display = d.style.display === 'none' ? 'block' : 'none';
  });

  renderExtensions();
  openFile(workspace.activeFile);
})();
