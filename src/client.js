import React, { useEffect, useRef, useState } from 'react';
import { mountMarkdown, diagnostics, watchMermaid } from './renderer.js';
import css from './style.css';
import katexCss from 'katex/dist/katex.min.css';
import highlightCss from 'highlight.js/styles/github-dark.css';

export const name = 'dsh-md-studio';
// NOTE: do NOT declare 'sidebarRight' here. Third-party packages that declare it
// can get stuck in the loader's waitingFor state (service never resolves outside
// the built-in UI packages), which prevents the whole plugin from activating —
// observed as chat Mermaid/SVG rendering silently dying in the real GUI (v1.3.6/1.3.7).
export const inject = ['slots'];
const MARKDOWN_KEY = '@deepseek-ai/dsh-client-ui-sidebar-documentpreview/markdown';

function darkMode() { return document.body.hasAttribute('data-ds-dark-theme') || document.documentElement.dataset.theme === 'dark'; }

function MarkdownBodyView({ content, resourceAddress, useResource, dark }) {
  const resource = useResource(resourceAddress);
  const absolutePath = resource.value?.absolutePath;
  const root = useRef(null);
  const [source, setSource] = useState(false);
  useEffect(() => {
    if (!root.current || source || content.kind !== 'text') return;
    root.current.dataset.state = 'rendering';
    let view = null;
    const frame = requestAnimationFrame(() => {
      if (!root.current || source) return;
      view = mountMarkdown(root.current, content.text, { documentPath: absolutePath, dark, resourceAddress });
    });
    return () => {
      cancelAnimationFrame(frame);
      view?.dispose();
    };
  }, [content.kind, content.text, absolutePath, dark, source]);
  if (content.kind !== 'text') return React.createElement('p', null, '正在读取文档…');
  return React.createElement('section', { className: 'mds-native', 'data-md-studio': '1.3.18' },
    React.createElement('div', { className: 'mds-document-tools' },
      React.createElement('span', null, 'Markdown Studio'),
      React.createElement('button', { type: 'button', onClick: () => setSource(!source), 'aria-pressed': source }, source ? '阅读文档' : '查看源码')),
    source ? React.createElement('pre', { className: 'mds-raw-document' }, content.text)
      : React.createElement('div', { ref: root, 'data-document-markdown': true, 'data-mds-root': true }));
}

// DSH 0.3.0+ passes the standard `useTheme` hook to every Slot component; prefer
// `active.colorScheme` when available and fall back to DOM attributes on older hosts.
function ThemedMarkdownBody(props) {
  const dark = Boolean(props.useTheme(s => s?.active?.colorScheme === 'dark'));
  return React.createElement(MarkdownBodyView, { ...props, dark });
}

function DomThemedMarkdownBody(props) {
  const [dark, setDark] = useState(darkMode);
  useEffect(() => {
    const observer = new MutationObserver(() => setDark(darkMode()));
    observer.observe(document.body, { attributes: true, attributeFilter: ['data-ds-dark-theme'] });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, []);
  return React.createElement(MarkdownBodyView, { ...props, dark });
}

export function MarkdownBody(props) {
  return typeof props.useTheme === 'function'
    ? React.createElement(ThemedMarkdownBody, props)
    : React.createElement(DomThemedMarkdownBody, props);
}

export function apply(ctx) {
  ctx.effect(() => {
    const tag = document.createElement('style');
    tag.dataset.plugin = name; tag.textContent = `${css}\n${katexCss}\n${highlightCss}`;
    document.head.append(tag);
    diagnostics.active = true;
    // A read-only diagnostic snapshot, no paths or document content.
    const previous = Object.getOwnPropertyDescriptor(window, '__dshMdStudio');
    Object.defineProperty(window, '__dshMdStudio', { configurable: true, get: () => Object.freeze({ ...diagnostics }) });
    return () => {
      tag.remove(); diagnostics.active = false;
      if (previous) Object.defineProperty(window, '__dshMdStudio', previous);
      else delete window.__dshMdStudio;
    };
  }, 'Markdown Studio: local styles and lifetime');
  // v1.2: render Mermaid blocks inside the conversation stream. The watcher
  // skips regions already rendered by us (document preview) or by dsh-mermaid,
  // and re-renders everything on theme flips.
  ctx.effect(() => {
    if (typeof document === 'undefined' || !document.body) return;
    const readThemeDark = (snapshot) => {
      const fromEvent = snapshot?.active?.colorScheme;
      if (fromEvent === 'dark' || fromEvent === 'light') return fromEvent === 'dark';
      const fromService = ctx.get?.('theme')?.getTheme?.()?.active?.colorScheme;
      if (fromService === 'dark' || fromService === 'light') return fromService === 'dark';
      return darkMode();
    };
    let lastDark = readThemeDark();
    const watcher = watchMermaid(document.body, { getDark: () => lastDark });
    const syncTheme = (snapshot) => {
      const nextDark = readThemeDark(snapshot);
      if (nextDark === lastDark) return;
      lastDark = nextDark;
      watcher.rebuildAll();
    };
    const offTheme = typeof ctx.on === 'function' ? ctx.on('theme/change', syncTheme) : undefined;
    const themeObserver = new MutationObserver(() => syncTheme());
    themeObserver.observe(document.body, { attributes: true, attributeFilter: ['data-ds-dark-theme'] });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => {
      if (typeof offTheme === 'function') offTheme();
      themeObserver.disconnect();
      watcher.dispose();
    };
  }, 'Markdown Studio: chat mermaid renderer');
  // This is DSH's native document body, not a second side panel or a turnTail override.
  ctx.slots.inject('sidebar.right.tab.document', () => ctx.slots.register({
    name: 'sidebar.right.tab.document', key: MARKDOWN_KEY, priority: -100,
  }, MarkdownBody));
}
