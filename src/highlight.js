import hljs from 'highlight.js/lib/common';
import powershell from 'highlight.js/lib/languages/powershell';
import dockerfile from 'highlight.js/lib/languages/dockerfile';
import nginx from 'highlight.js/lib/languages/nginx';
import apache from 'highlight.js/lib/languages/apache';

// Register additional languages not included in common.
for (const [name, grammar] of Object.entries({
    powershell, dockerfile, nginx, apache
})) {
    hljs.registerLanguage(name, grammar);
}

// Register additional aliases.
hljs.registerAliases('pwsh', { languageName: 'powershell' });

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
