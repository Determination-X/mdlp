import hljs from 'highlight.js/lib/core';
import javascript from 'highlight.js/lib/languages/javascript';
import python from 'highlight.js/lib/languages/python';
import java from 'highlight.js/lib/languages/java';
import cpp from 'highlight.js/lib/languages/cpp';
import bash from 'highlight.js/lib/languages/bash';
import json from 'highlight.js/lib/languages/json';
import xml from 'highlight.js/lib/languages/xml';
import css from 'highlight.js/lib/languages/css';
import sql from 'highlight.js/lib/languages/sql';
import typescript from 'highlight.js/lib/languages/typescript';

import c from 'highlight.js/lib/languages/c';
import powershell from 'highlight.js/lib/languages/powershell';

// Register once at module initialization; built-in aliases include js, py,
// c++, sh, ps1, html and ts. No automatic language detection.
for (const [name, grammar] of Object.entries({
    javascript, python, java, c, cpp, bash, powershell, json, xml, css, sql, typescript
})) {
    hljs.registerLanguage(name, grammar);
}

// Bound both entry count and retained source/output size during long sessions.
const cache = new Map();
const MAX_ENTRIES = 64;
const MAX_ENTRY_SIZE = 32_768;

export function highlightCode(source, language) {
    if (!language || ['text', 'plaintext', 'mermaid'].includes(language)
        || !hljs.getLanguage(language)) return null;

    const key = `${language}\0${source}`;
    if (cache.has(key)) return cache.get(key);
    try {
        const html = hljs.highlight(source, { language, ignoreIllegals: true }).value;
        if (key.length + html.length <= MAX_ENTRY_SIZE) {
            if (cache.size >= MAX_ENTRIES) cache.delete(cache.keys().next().value);
            cache.set(key, html);
        }
        return html;
    } catch {
        // Incomplete code must never interrupt live preview rendering.
        return null;
    }
}
