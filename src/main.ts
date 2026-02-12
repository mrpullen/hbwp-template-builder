import Handlebars from 'handlebars';
import * as monaco from 'monaco-editor';
import Split from 'split.js';
import { registerHelpers } from './helpers';
import { buildThemeCss } from './themes';
import { getComponentGroups, buildSnippet, type FluentComponentDef } from './fluent-catalog';
import sampleData from './sample-data.json';
import starterTemplate from './starter-template.hbs?raw';

// ── Register all Handlebars helpers ──────────
registerHelpers();

// ── State ────────────────────────────────────
let currentTheme = 'light';
let debounceTimer: ReturnType<typeof setTimeout> | null = null;
let showRawHtml = false;
let dataEditor: monaco.editor.IStandaloneCodeEditor;
let templateEditor: monaco.editor.IStandaloneCodeEditor;

// ── DOM references ───────────────────────────
const $jsonFileInput = document.getElementById('json-file-input') as HTMLInputElement;
const $templateFileInput = document.getElementById('template-file-input') as HTMLInputElement;
const $previewFrame = document.getElementById('preview-frame') as HTMLIFrameElement;
const $previewHtml = document.getElementById('preview-html') as HTMLPreElement;
const $errorPanel = document.getElementById('error-panel') as HTMLDivElement;
const $errorText = document.getElementById('error-text') as HTMLSpanElement;
const $statusBar = document.getElementById('status-bar') as HTMLSpanElement;
const $autoRefresh = document.getElementById('auto-refresh') as HTMLInputElement;
const $themeSelect = document.getElementById('theme-select') as HTMLSelectElement;

// ── Monaco Editor setup ──────────────────────
// Configure Monaco workers
self.MonacoEnvironment = {
  getWorkerUrl(_moduleId: string, label: string) {
    if (label === 'json') {
      return new URL('monaco-editor/esm/vs/language/json/json.worker.js', import.meta.url).href;
    }
    if (label === 'css' || label === 'scss' || label === 'less') {
      return new URL('monaco-editor/esm/vs/language/css/css.worker.js', import.meta.url).href;
    }
    if (label === 'html' || label === 'handlebars' || label === 'razor') {
      return new URL('monaco-editor/esm/vs/language/html/html.worker.js', import.meta.url).href;
    }
    if (label === 'typescript' || label === 'javascript') {
      return new URL('monaco-editor/esm/vs/language/typescript/ts.worker.js', import.meta.url).href;
    }
    return new URL('monaco-editor/esm/vs/editor/editor.worker.js', import.meta.url).href;
  },
};

function initEditors(): void {
  // JSON data editor
  dataEditor = monaco.editor.create(document.getElementById('editor-data')!, {
    value: JSON.stringify(sampleData, null, 2),
    language: 'json',
    theme: 'vs-dark',
    minimap: { enabled: false },
    fontSize: 13,
    lineNumbers: 'on',
    wordWrap: 'on',
    scrollBeyondLastLine: false,
    automaticLayout: true,
    tabSize: 2,
    formatOnPaste: true,
  });

  // Handlebars template editor
  templateEditor = monaco.editor.create(document.getElementById('editor-template')!, {
    value: starterTemplate,
    language: 'handlebars',
    theme: 'vs-dark',
    minimap: { enabled: false },
    fontSize: 13,
    lineNumbers: 'on',
    wordWrap: 'on',
    scrollBeyondLastLine: false,
    automaticLayout: true,
    tabSize: 2,
  });

  // Listen for changes
  dataEditor.onDidChangeModelContent(() => scheduleRefresh());
  templateEditor.onDidChangeModelContent(() => scheduleRefresh());

  // Register the Fluent component insert action
  registerFluentInsertMenu(templateEditor);
}

// ── Fluent Component Picker ──────────────────
function registerFluentInsertMenu(editor: monaco.editor.IStandaloneCodeEditor): void {
  // Add a context menu action
  editor.addAction({
    id: 'insert-fluent-component',
    label: 'Insert Fluent Component…',
    contextMenuGroupId: '1_modification',
    contextMenuOrder: 0,
    keybindings: [
      monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.KeyF,
    ],
    run: () => showComponentPicker(editor),
  });
}

function showComponentPicker(editor: monaco.editor.IStandaloneCodeEditor): void {
  // Build the picker overlay
  const overlay = document.createElement('div');
  overlay.className = 'fluent-picker-overlay';

  const picker = document.createElement('div');
  picker.className = 'fluent-picker';

  // Search input
  const searchInput = document.createElement('input');
  searchInput.type = 'text';
  searchInput.className = 'fluent-picker-search';
  searchInput.placeholder = 'Search components…';
  picker.appendChild(searchInput);

  // Scrollable list
  const list = document.createElement('div');
  list.className = 'fluent-picker-list';
  picker.appendChild(list);

  const groups = getComponentGroups();

  function renderList(filter: string): void {
    list.innerHTML = '';
    const lowerFilter = filter.toLowerCase();
    let firstItem: HTMLElement | null = null;

    for (const group of groups) {
      const filtered = filter
        ? group.items.filter(
            (c) =>
              c.label.toLowerCase().includes(lowerFilter) ||
              c.tag.toLowerCase().includes(lowerFilter) ||
              Object.keys(c.attrs).some((a) => a.toLowerCase().includes(lowerFilter))
          )
        : group.items;

      if (filtered.length === 0) continue;

      const heading = document.createElement('div');
      heading.className = 'fluent-picker-group';
      heading.textContent = group.label;
      list.appendChild(heading);

      for (const comp of filtered) {
        const item = document.createElement('div');
        item.className = 'fluent-picker-item';
        item.setAttribute('tabindex', '0');

        const nameSpan = document.createElement('span');
        nameSpan.className = 'fluent-picker-name';
        nameSpan.textContent = comp.label;

        const tagSpan = document.createElement('span');
        tagSpan.className = 'fluent-picker-tag';
        tagSpan.textContent = comp.tag.startsWith('{{') ? comp.tag + '}}' : `<${comp.tag}>`;

        item.appendChild(nameSpan);
        item.appendChild(tagSpan);

        item.addEventListener('click', () => insertComponent(editor, comp, overlay));
        item.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') insertComponent(editor, comp, overlay);
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            const next = item.nextElementSibling as HTMLElement | null;
            if (next?.classList.contains('fluent-picker-item')) next.focus();
            else {
              // skip group heading
              const afterHeading = next?.nextElementSibling as HTMLElement | null;
              if (afterHeading?.classList.contains('fluent-picker-item')) afterHeading.focus();
            }
          }
          if (e.key === 'ArrowUp') {
            e.preventDefault();
            const prev = item.previousElementSibling as HTMLElement | null;
            if (prev?.classList.contains('fluent-picker-item')) prev.focus();
            else {
              const beforeHeading = prev?.previousElementSibling as HTMLElement | null;
              if (beforeHeading?.classList.contains('fluent-picker-item')) beforeHeading.focus();
            }
          }
        });

        list.appendChild(item);
        if (!firstItem) firstItem = item;
      }
    }
  }

  renderList('');

  // Search filtering
  searchInput.addEventListener('input', () => renderList(searchInput.value));
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const firstVisible = list.querySelector('.fluent-picker-item') as HTMLElement | null;
      firstVisible?.focus();
    }
    if (e.key === 'Escape') {
      closeOverlay(overlay, editor);
    }
    if (e.key === 'Enter') {
      // Select first visible item
      const firstVisible = list.querySelector('.fluent-picker-item') as HTMLElement | null;
      firstVisible?.click();
    }
  });

  // Close on backdrop click or Escape
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeOverlay(overlay, editor);
  });
  overlay.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeOverlay(overlay, editor);
  });

  overlay.appendChild(picker);
  document.body.appendChild(overlay);
  searchInput.focus();
}

function insertComponent(
  editor: monaco.editor.IStandaloneCodeEditor,
  comp: FluentComponentDef,
  overlay: HTMLElement
): void {
  const snippet = buildSnippet(comp);
  const position = editor.getPosition();

  if (position) {
    // Get the current line's indentation to maintain it
    const model = editor.getModel();
    const lineContent = model?.getLineContent(position.lineNumber) ?? '';
    const indent = lineContent.match(/^(\s*)/)?.[1] ?? '';

    // Indent the snippet to match cursor position
    const indentedSnippet = snippet
      .split('\n')
      .map((line, i) => (i === 0 ? line : indent + line))
      .join('\n');

    editor.executeEdits('insert-fluent-component', [
      {
        range: new monaco.Range(
          position.lineNumber,
          position.column,
          position.lineNumber,
          position.column
        ),
        text: indentedSnippet,
      },
    ]);

    // Move cursor to end of inserted text
    const lines = indentedSnippet.split('\n');
    const endLine = position.lineNumber + lines.length - 1;
    const endCol =
      lines.length === 1
        ? position.column + lines[0].length
        : lines[lines.length - 1].length + 1;
    editor.setPosition({ lineNumber: endLine, column: endCol });
  }

  closeOverlay(overlay, editor);
}

function closeOverlay(
  overlay: HTMLElement,
  editor: monaco.editor.IStandaloneCodeEditor
): void {
  overlay.remove();
  editor.focus();
}

// ── Split Panes ──────────────────────────────
function initSplitPanes(): void {
  Split(['#pane-data', '#pane-template', '#pane-preview'], {
    sizes: [25, 40, 35],
    minSize: 200,
    gutterSize: 4,
    cursor: 'col-resize',
  });
}

// ── Rendering ────────────────────────────────
function scheduleRefresh(): void {
  if (!$autoRefresh.checked) return;
  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => renderPreview(), 400);
}

function renderPreview(): void {
  hideError();

  // Parse JSON data
  let data: any;
  try {
    data = JSON.parse(dataEditor.getValue());
  } catch (e: any) {
    showError(`JSON Error: ${e.message}`);
    return;
  }

  // Ensure wpId exists
  if (!data.wpId) {
    data.wpId = 'local-preview';
  }

  // Compile the Handlebars template
  let html: string;
  try {
    const template = Handlebars.compile(templateEditor.getValue());
    html = template(data);
  } catch (e: any) {
    showError(`Template Error: ${e.message}`);
    return;
  }

  // Update preview iframe
  const themeCss = buildThemeCss(currentTheme);
  const fullHtml = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8"/>
  <style>${themeCss}</style>
  <script type="module">
    import { allComponents, provideFluentDesignSystem } from 'https://cdn.jsdelivr.net/npm/@fluentui/web-components@2.6.1/+esm';
    provideFluentDesignSystem().register(allComponents);
  <\/script>
</head>
<body>${html}</body>
</html>`;

  const blob = new Blob([fullHtml], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  $previewFrame.src = url;
  // Clean up previous blob URL after load
  $previewFrame.onload = () => URL.revokeObjectURL(url);

  // Update raw HTML view
  $previewHtml.textContent = html;

  setStatus(`Rendered at ${new Date().toLocaleTimeString()}`);
}

// ── Error handling ───────────────────────────
function showError(message: string): void {
  $errorText.textContent = message;
  $errorPanel.style.display = 'flex';
}

function hideError(): void {
  $errorPanel.style.display = 'none';
}

function setStatus(msg: string): void {
  $statusBar.textContent = msg;
}

// ── File I/O ─────────────────────────────────
function loadJsonFile(file: File): void {
  const reader = new FileReader();
  reader.onload = (e) => {
    const text = e.target?.result as string;
    try {
      JSON.parse(text); // validate
      dataEditor.setValue(text);
      setStatus(`Loaded: ${file.name}`);
      const hint = document.getElementById('data-hint');
      if (hint) hint.textContent = file.name;
    } catch {
      showError(`Invalid JSON file: ${file.name}`);
    }
  };
  reader.readAsText(file);
}

function loadTemplateFile(file: File): void {
  const reader = new FileReader();
  reader.onload = (e) => {
    const text = e.target?.result as string;
    templateEditor.setValue(text);
    setStatus(`Loaded template: ${file.name}`);
    const hint = document.getElementById('template-hint');
    if (hint) hint.textContent = file.name;
  };
  reader.readAsText(file);
}

function saveTemplate(): void {
  const content = templateEditor.getValue();
  const blob = new Blob([content], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'template.hbs';
  a.click();
  URL.revokeObjectURL(url);
  setStatus('Template saved');
}

function saveJson(): void {
  const content = dataEditor.getValue();
  const blob = new Blob([content], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'data.json';
  a.click();
  URL.revokeObjectURL(url);
  setStatus('JSON saved');
}

// ── Event wiring ─────────────────────────────
function initEvents(): void {
  // Toolbar buttons
  document.getElementById('btn-load-json')!.addEventListener('click', () => $jsonFileInput.click());
  document.getElementById('btn-load-template')!.addEventListener('click', () => $templateFileInput.click());
  document.getElementById('btn-save-template')!.addEventListener('click', saveTemplate);
  document.getElementById('btn-save-json')!.addEventListener('click', saveJson);
  document.getElementById('btn-refresh')!.addEventListener('click', renderPreview);
  document.getElementById('btn-close-error')!.addEventListener('click', hideError);

  // Toggle raw HTML
  document.getElementById('btn-toggle-html')!.addEventListener('click', () => {
    showRawHtml = !showRawHtml;
    $previewFrame.style.display = showRawHtml ? 'none' : 'block';
    $previewHtml.style.display = showRawHtml ? 'block' : 'none';
    document.getElementById('btn-toggle-html')!.classList.toggle('active', showRawHtml);
  });

  // File inputs
  $jsonFileInput.addEventListener('change', () => {
    const file = $jsonFileInput.files?.[0];
    if (file) loadJsonFile(file);
    $jsonFileInput.value = '';
  });

  $templateFileInput.addEventListener('change', () => {
    const file = $templateFileInput.files?.[0];
    if (file) loadTemplateFile(file);
    $templateFileInput.value = '';
  });

  // Theme select
  $themeSelect.addEventListener('change', () => {
    currentTheme = $themeSelect.value;
    renderPreview();
  });

  // Drag & drop on the whole window
  document.addEventListener('dragover', (e) => {
    e.preventDefault();
    e.stopPropagation();
  });

  document.addEventListener('drop', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const files = e.dataTransfer?.files;
    if (!files) return;
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.name.endsWith('.json')) {
        loadJsonFile(file);
      } else if (file.name.match(/\.(hbs|handlebars|html|txt)$/)) {
        loadTemplateFile(file);
      }
    }
  });

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    // Ctrl+S / Cmd+S → save template
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
      e.preventDefault();
      saveTemplate();
    }
    // Ctrl+Enter → manual refresh
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      renderPreview();
    }
  });
}

// ── Init ─────────────────────────────────────
function init(): void {
  initEditors();
  initSplitPanes();
  initEvents();
  // Initial render
  renderPreview();
  setStatus('Ready — load JSON data or edit the template');
}

init();
