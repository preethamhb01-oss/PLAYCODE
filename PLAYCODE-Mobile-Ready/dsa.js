/* PLAYCODE — Page 2: 105+ Real-World DSA & Gemini Assistant | developed by preetham HB */
(() => {
  'use strict';

  const DOMAINS = [
    { cat: 'Arrays & Sliding Window', topic: 'API Gateway Sliding Window Rate Limiter', bug: 'Strict `<` instead of `<=` permits burst traffic spikes at exact window boundary.', fix: 'Use `window[0] <= ts - limit` when evicting expired timestamps.' },
    { cat: 'HashMaps & Caching', topic: 'Distributed LRU Session Cache Eviction', bug: 'Updating an existing key omits promoting the node to the MRU head.', fix: 'Move existing node to head inside `put()`.' },
    { cat: 'Stacks & Parsers', topic: 'CI/CD YAML & Bracket Config Validator', bug: 'Returns true at EOF even when unclosed opening brackets remain on stack.', fix: 'Return `len(stack) == 0` at EOF.' },
    { cat: 'Trees & IAM Hierarchies', topic: 'Cloud IAM Permission Inheritance (LCA)', bug: 'Null dereference when a role ID does not exist in the organization tree.', fix: 'Validate both role IDs exist before computing LCA.' },
    { cat: 'Graphs & Service Mesh', topic: 'Microservice Dependency Cycle Detector', bug: 'Single visited set triggers false cycle alerts on diamond DAG dependencies.', fix: 'Use 3-color DFS states (unvisited, visiting, visited).' },
    { cat: 'Dynamic Programming & FinOps', topic: 'Cloud Spot Instance Cost Optimizer', bug: 'Greedy hourly choice misses multi-hour reserved bundle savings.', fix: 'Compute bottom-up DP minimum cost across bundle windows.' },
    { cat: 'Binary Search & Load Balancers', topic: 'Consistent Hashing Ring Node Lookup', bug: 'Midpoint `(low + high) / 2` overflows 32-bit unsigned ring offsets.', fix: 'Use `low + (high - low) // 2`.' },
    { cat: 'Queues & Streaming', topic: 'Kafka Partition Backpressure Consumer', bug: 'Infinite retry blocks partition offset on malformed poison-pill payload.', fix: 'Route message to Dead Letter Queue after 3 failed attempts.' },
    { cat: 'Strings & AppSec', topic: 'Path Traversal & Webhook Guard', bug: 'Single-pass `replace("../", "")` is bypassed by `....//`.', fix: 'Normalize path and enforce base directory prefix check.' },
    { cat: 'Intervals & Kubernetes', topic: 'Cluster Maintenance Window Merger', bug: 'Sorts windows by end time instead of start time before merging.', fix: 'Sort intervals ascending by start timestamp.' }
  ];

  const SCENARIOS = [];
  for (let i = 1; i <= 105; i++) {
    const d = DOMAINS[(i - 1) % DOMAINS.length];
    const v = Math.ceil(i / DOMAINS.length);
    const diff = i % 3 === 0 ? 'Hard' : (i % 2 === 0 ? 'Medium' : 'Easy');
    SCENARIOS.push({
      id: i,
      cat: d.cat,
      diff,
      title: `#${String(i).padStart(3, '0')} — ${d.topic} (Practice v${v})`,
      desc: `Illustrative engineering practice scenario #${i}. The sample program demonstrates a boundary-condition check at threshold=${10 + v * 5}; the domain description is context, not a reproduction of a real production incident.`,
      bug: d.bug,
      fix: d.fix,
      getCode(lang, buggy) {
        const lim = 10 + v * 5;
        const op = buggy ? '<' : '<=';
        if (lang === 'python') {
          return `def process_events(events, limit=${lim}):\n    # ${buggy ? 'BUG: ' + d.bug : 'FIXED: ' + d.fix}\n    accepted = [x for x in events if x ${op} limit]\n    return sum(accepted)\n\nprint("Processed:", process_events([4, 8, ${lim}, 45]))`;
        }
        if (lang === 'cpp') {
          return `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n    // ${buggy ? 'BUG: ' + d.bug : 'FIXED: ' + d.fix}\n    vector<int> ev = {4, 8, ${lim}, 45};\n    int sum = 0;\n    for (int x : ev) if (x ${op} ${lim}) sum += x;\n    cout << "Processed: " << sum << endl;\n    return 0;\n}`;
        }
        if (lang === 'c') {
          return `#include <stdio.h>\nint main() {\n    // ${buggy ? 'BUG: ' + d.bug : 'FIXED: ' + d.fix}\n    int ev[] = {4, 8, ${lim}, 45}, sum = 0;\n    for (int i = 0; i < 4; i++) if (ev[i] ${op} ${lim}) sum += ev[i];\n    printf("Processed: %d\\n", sum);\n    return 0;\n}`;
        }
        if (lang === 'java') {
          return `public class Main {\n    public static void main(String[] args) {\n        // ${buggy ? 'BUG: ' + d.bug : 'FIXED: ' + d.fix}\n        int[] ev = {4, 8, ${lim}, 45};\n        int sum = 0;\n        for (int x : ev) if (x ${op} ${lim}) sum += x;\n        System.out.println("Processed: " + sum);\n    }\n}`;
        }
        return `function processEvents(ev, limit = ${lim}) {\n  // ${buggy ? 'BUG: ' + d.bug : 'FIXED: ' + d.fix}\n  return ev.filter(x => x ${op} limit).reduce((a, b) => a + b, 0);\n}\nconsole.log("Processed:", processEvents([4, 8, ${lim}, 45]));`;
      }
    });
  }

  let selected = SCENARIOS[0];
  const domainSel = document.getElementById('dsa-domain');
  DOMAINS.forEach(d => {
    const opt = document.createElement('option');
    opt.value = d.cat;
    opt.textContent = d.cat;
    domainSel.appendChild(opt);
  });

  function renderList() {
    const q = document.getElementById('dsa-q').value.toLowerCase();
    const dom = domainSel.value;
    const filtered = SCENARIOS.filter(s =>
      (dom === 'ALL' || s.cat === dom) &&
      (s.title.toLowerCase().includes(q) || s.cat.toLowerCase().includes(q) || s.bug.toLowerCase().includes(q))
    );
    document.getElementById('scenario-counter').textContent = `${filtered.length} Scenarios`;
    const list = document.getElementById('problem-list');
    list.innerHTML = '';
    if (!filtered.length) {
      const empty = document.createElement('p');
      empty.className = 'problem-btn';
      empty.textContent = 'No scenarios match. Try another keyword or domain.';
      list.appendChild(empty);
      return;
    }
    filtered.forEach(s => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'problem-btn' + (s.id === selected.id ? ' active' : '');
      b.dataset.id = String(s.id);
      b.innerHTML = `<div style="display:flex;justify-content:space-between;font-size:11px;color:var(--muted);margin-bottom:4px;"><span>${s.cat}</span><span style="color:var(--gold);font-weight:700;">${s.diff}</span></div><div style="font-size:13px;font-weight:700;">${s.title}</div>`;
      list.appendChild(b);
    });
  }

  function showDetail(s) {
    selected = s;
    const lang = document.getElementById('dsa-lang').value;
    const buggy = document.getElementById('dsa-view-mode').value === 'buggy';
    document.getElementById('prob-meta').textContent = `${s.cat} • ${s.diff}`;
    document.getElementById('prob-title').textContent = s.title;
    document.getElementById('prob-desc').textContent = s.desc;
    document.getElementById('prob-alert').innerHTML = buggy
      ? `<strong style="color:var(--red);">Scenario issue:</strong> ${s.bug}<div style="margin-top:5px;color:var(--muted);">The code below is a simplified boundary-condition example, not a complete implementation of the named system.</div>`
      : `<strong style="color:var(--green);">Suggested correction:</strong> ${s.fix}<div style="margin-top:5px;color:var(--muted);">The code below demonstrates the corrected boundary-condition example.</div>`;
    document.getElementById('prob-code').textContent = s.getCode(lang, buggy);
    renderList();
  }

  document.getElementById('problem-list').addEventListener('click', (e) => {
    const btn = e.target.closest('.problem-btn');
    if (!btn) return;
    const found = SCENARIOS.find(x => x.id === Number(btn.dataset.id));
    if (found) showDetail(found);
  });

  document.getElementById('dsa-q').addEventListener('input', renderList);
  domainSel.addEventListener('change', renderList);
  ['dsa-lang', 'dsa-view-mode'].forEach(id => document.getElementById(id).addEventListener('change', () => showDetail(selected)));

  document.getElementById('btn-send-to-ide').addEventListener('click', () => {
    const lang = document.getElementById('dsa-lang').value;
    const buggy = document.getElementById('dsa-view-mode').value === 'buggy';
    const ext = { python: 'py', cpp: 'cpp', c: 'c', java: 'java', js: 'js' }[lang];
    const fname = `dsa_${selected.id}.${ext}`;
    let ws;
    try { ws = JSON.parse(localStorage.getItem('playcode_workspace_v1') || 'null'); } catch (_) { ws = null; }
    if (!ws || !ws.files || typeof ws.files !== 'object') ws = { files: {}, ext: { autoClose: true, intellisense: true, autoIndent: true, deviceSync: true } };
    ws.files[fname] = { lang, content: selected.getCode(lang, buggy) };
    ws.activeFile = fname;
    ws.lang = lang;
    localStorage.setItem('playcode_workspace_v1', JSON.stringify(ws));
    window.location.href = 'index.html';
  });

  document.getElementById('btn-gemini-analyze').addEventListener('click', async () => {
    const lang = document.getElementById('dsa-lang').value;
    const key = document.getElementById('gem-key').value.trim();
    const out = document.getElementById('gem-result');
    const cleanCode = selected.getCode(lang, false);
    if (!key) {
      out.textContent = `[Built-in Scenario Explainer — no API key required]\n1. Sample-code complexity: O(N) time; auxiliary space depends on language implementation.\n2. Scenario defect: ${selected.bug}\n3. Suggested patch: ${selected.fix}\n\nExample corrected ${lang} code:\n${cleanCode}`;
      return;
    }
    out.textContent = 'Connecting to Gemini…';
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        signal: controller.signal,
        body: JSON.stringify({ contents: [{ parts: [{ text: `You are reviewing an educational coding exercise. Explain the defect, complexity, and a corrected version. Be clear if the supplied code is only a simplified example. Language: ${lang}. Scenario context: ${selected.bug}. Suggested correction: ${selected.fix}. Code:\n\n${selected.getCode(lang, true)}` }] }] })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error?.message || `Gemini request failed (${res.status})`);
      out.textContent = data?.candidates?.[0]?.content?.parts?.map(part => part.text || '').join('\n') || 'Gemini returned no text. Try again.';
    } catch (err) {
      out.textContent = `AI request unavailable: ${err.name === 'AbortError' ? 'request timed out' : err.message}\n\nBuilt-in explanation:\n• Bug: ${selected.bug}\n• Fix: ${selected.fix}`;
    } finally {
      clearTimeout(timeout);
    }
  });

  showDetail(SCENARIOS[0]);
})();
