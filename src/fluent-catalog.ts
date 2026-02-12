/**
 * Complete catalog of Fluent UI Web Components v2.6.1.
 *
 * Each entry describes one component with its tag name, a short label for
 * the context menu, and every documented HTML attribute with sensible
 * default values pre-filled so the user can tab through and change them.
 */
export interface FluentComponentDef {
  /** Display label in the context menu */
  label: string;
  /** HTML tag name */
  tag: string;
  /** Attributes with default placeholder values */
  attrs: Record<string, string>;
  /** Whether this is a void element (self-closing, no children) */
  void?: boolean;
  /** Default inner content / slot content */
  content?: string;
  /** Child snippet to nest inside (e.g. options inside a select) */
  children?: string;
}

export const fluentComponents: FluentComponentDef[] = [
  // ── Layout / Structure ─────────────────────
  {
    label: 'Accordion',
    tag: 'fluent-accordion',
    attrs: { 'expand-mode': 'multi' },
    children:
      '  <fluent-accordion-item expanded>\n    <span slot="heading">Panel 1</span>\n    <p>Content here</p>\n  </fluent-accordion-item>',
  },
  {
    label: 'Accordion Item',
    tag: 'fluent-accordion-item',
    attrs: { 'heading-level': '', expanded: '' },
    children: '<span slot="heading">Heading</span>\n  <p>Content</p>',
  },
  {
    label: 'Card',
    tag: 'fluent-card',
    attrs: {},
    content: '\n  <p>Card content</p>\n',
  },
  {
    label: 'Dialog',
    tag: 'fluent-dialog',
    attrs: { modal: 'true', hidden: '', 'trap-focus': 'true', 'aria-label': '' },
    content: '\n  <p>Dialog body</p>\n',
  },
  {
    label: 'Divider',
    tag: 'fluent-divider',
    attrs: { role: 'separator', orientation: 'horizontal' },
    void: true,
  },
  {
    label: 'Tabs',
    tag: 'fluent-tabs',
    attrs: { orientation: 'horizontal', activeid: '', activeindicator: 'true' },
    children:
      '  <fluent-tab id="tab-1">Tab 1</fluent-tab>\n  <fluent-tab id="tab-2">Tab 2</fluent-tab>\n  <fluent-tab-panel>\n    <p>Panel 1</p>\n  </fluent-tab-panel>\n  <fluent-tab-panel>\n    <p>Panel 2</p>\n  </fluent-tab-panel>',
  },
  {
    label: 'Tab',
    tag: 'fluent-tab',
    attrs: { id: '', disabled: '' },
    content: 'Tab',
  },
  {
    label: 'Tab Panel',
    tag: 'fluent-tab-panel',
    attrs: {},
    content: '\n  <p>Tab panel content</p>\n',
  },
  {
    label: 'Toolbar',
    tag: 'fluent-toolbar',
    attrs: { orientation: 'horizontal', 'aria-label': '' },
    content: '\n  <!-- toolbar items -->\n',
  },

  // ── Navigation ─────────────────────────────
  {
    label: 'Anchor',
    tag: 'fluent-anchor',
    attrs: { appearance: 'hypertext', href: '#', download: '', hreflang: '', target: '', rel: '' },
    content: 'Link text',
  },
  {
    label: 'Breadcrumb',
    tag: 'fluent-breadcrumb',
    attrs: {},
    children:
      '  <fluent-breadcrumb-item href="#">Home</fluent-breadcrumb-item>\n  <fluent-breadcrumb-item href="#">Category</fluent-breadcrumb-item>\n  <fluent-breadcrumb-item>Current</fluent-breadcrumb-item>',
  },
  {
    label: 'Breadcrumb Item',
    tag: 'fluent-breadcrumb-item',
    attrs: { href: '' },
    content: 'Item',
  },
  {
    label: 'Horizontal Scroll',
    tag: 'fluent-horizontal-scroll',
    attrs: { speed: '600', duration: '', easing: '' },
    content: '\n  <!-- scrollable content -->\n',
  },
  {
    label: 'Flipper',
    tag: 'fluent-flipper',
    attrs: { direction: 'next', disabled: '', 'aria-hidden': '' },
    void: true,
  },

  // ── Buttons / Actions ──────────────────────
  {
    label: 'Button',
    tag: 'fluent-button',
    attrs: { appearance: 'accent', type: 'button', disabled: '', autofocus: '', form: '', formaction: '', formenctype: '', formmethod: '', formnovalidate: '', formtarget: '', name: '', value: '' },
    content: 'Button',
  },
  {
    label: 'Menu',
    tag: 'fluent-menu',
    attrs: {},
    children:
      '  <fluent-menu-item>Option 1</fluent-menu-item>\n  <fluent-menu-item>Option 2</fluent-menu-item>\n  <fluent-menu-item disabled>Disabled</fluent-menu-item>',
  },
  {
    label: 'Menu Item',
    tag: 'fluent-menu-item',
    attrs: { role: 'menuitem', disabled: '', expanded: '', checked: '' },
    content: 'Menu item',
  },

  // ── Form Inputs ────────────────────────────
  {
    label: 'Text Field',
    tag: 'fluent-text-field',
    attrs: { appearance: 'outline', type: 'text', name: '', value: '', placeholder: '', required: '', disabled: '', readonly: '', autofocus: '', maxlength: '', minlength: '', pattern: '', size: '', spellcheck: '', list: '' },
    content: 'Label',
  },
  {
    label: 'Text Area',
    tag: 'fluent-text-area',
    attrs: { appearance: 'outline', name: '', value: '', placeholder: '', rows: '3', cols: '', resize: 'vertical', required: '', disabled: '', readonly: '', autofocus: '', maxlength: '', minlength: '', spellcheck: '', form: '', list: '' },
    content: 'Label',
  },
  {
    label: 'Number Field',
    tag: 'fluent-number-field',
    attrs: { appearance: 'outline', name: '', value: '', placeholder: '', min: '', max: '', step: '1', 'hide-step': '', required: '', disabled: '', readonly: '', autofocus: '', maxlength: '', minlength: '', size: '', list: '' },
    content: 'Label',
  },
  {
    label: 'Search',
    tag: 'fluent-search',
    attrs: { appearance: 'outline', name: '', value: '', placeholder: 'Search…', required: '', disabled: '', readonly: '', autofocus: '', maxlength: '', minlength: '', pattern: '', size: '', spellcheck: '', list: '' },
    content: 'Search',
  },
  {
    label: 'Checkbox',
    tag: 'fluent-checkbox',
    attrs: { name: '', value: '', checked: '', required: '', disabled: '', readonly: '' },
    content: 'Label',
  },
  {
    label: 'Radio Group',
    tag: 'fluent-radio-group',
    attrs: { name: '', value: '', orientation: 'horizontal', disabled: '', readonly: '' },
    children:
      '  <fluent-radio value="1">Option 1</fluent-radio>\n  <fluent-radio value="2">Option 2</fluent-radio>\n  <fluent-radio value="3">Option 3</fluent-radio>',
  },
  {
    label: 'Radio',
    tag: 'fluent-radio',
    attrs: { name: '', value: '', checked: '', required: '', disabled: '', readonly: '' },
    content: 'Label',
  },
  {
    label: 'Switch',
    tag: 'fluent-switch',
    attrs: { name: '', value: '', checked: '', required: '', disabled: '', readonly: '' },
    children: '  <span slot="checked-message">On</span>\n  <span slot="unchecked-message">Off</span>',
  },
  {
    label: 'Select',
    tag: 'fluent-select',
    attrs: { appearance: 'outline', name: '', value: '', position: '', open: '', multiple: '', size: '', required: '', disabled: '' },
    children:
      '  <fluent-option value="1">Option 1</fluent-option>\n  <fluent-option value="2">Option 2</fluent-option>\n  <fluent-option value="3">Option 3</fluent-option>',
  },
  {
    label: 'Option',
    tag: 'fluent-option',
    attrs: { value: '', selected: '', disabled: '' },
    content: 'Option text',
  },
  {
    label: 'Combobox',
    tag: 'fluent-combobox',
    attrs: { appearance: 'outline', autocomplete: 'both', name: '', value: '', placeholder: '', position: '', open: '', required: '', disabled: '' },
    children:
      '  <fluent-option value="1">Option 1</fluent-option>\n  <fluent-option value="2">Option 2</fluent-option>\n  <fluent-option value="3">Option 3</fluent-option>',
  },
  {
    label: 'Listbox',
    tag: 'fluent-listbox',
    attrs: { name: '', value: '', disabled: '' },
    children:
      '  <fluent-option value="1">Option 1</fluent-option>\n  <fluent-option value="2">Option 2</fluent-option>',
  },
  {
    label: 'Slider',
    tag: 'fluent-slider',
    attrs: { name: '', value: '50', min: '0', max: '100', step: '1', orientation: 'horizontal', disabled: '', readonly: '', required: '' },
    void: true,
  },
  {
    label: 'Slider Label',
    tag: 'fluent-slider-label',
    attrs: { position: '50', 'hide-mark': '', disabled: '' },
    content: '50%',
  },

  // ── Data Display ───────────────────────────
  {
    label: 'Badge',
    tag: 'fluent-badge',
    attrs: { appearance: 'accent', fill: '', color: '', circular: '' },
    content: 'Badge',
  },
  {
    label: 'Progress',
    tag: 'fluent-progress',
    attrs: { value: '', min: '0', max: '100', paused: '' },
    void: true,
  },
  {
    label: 'Progress Ring',
    tag: 'fluent-progress-ring',
    attrs: { value: '', min: '0', max: '100', paused: '' },
    void: true,
  },
  {
    label: 'Skeleton',
    tag: 'fluent-skeleton',
    attrs: { shape: 'rect', shimmer: 'true', fill: '', pattern: '' },
    void: true,
  },
  {
    label: 'Tooltip',
    tag: 'fluent-tooltip',
    attrs: { anchor: '', position: 'top', delay: '300', visible: '', 'auto-update-mode': '', 'horizontal-viewport-lock': '', 'vertical-viewport-lock': '' },
    content: 'Tooltip text',
  },
  {
    label: 'Calendar',
    tag: 'fluent-calendar',
    attrs: { readonly: '', month: '', year: '', locale: '', 'day-format': '', 'weekday-format': '', 'month-format': '', 'year-format': '', 'min-weeks': '', 'disabled-dates': '', 'selected-dates': '' },
    void: true,
  },

  // ── Data Grid ──────────────────────────────
  {
    label: 'Data Grid',
    tag: 'fluent-data-grid',
    attrs: { 'no-tabbing': '', 'generate-header': 'default', 'grid-template-columns': '1fr 1fr 1fr' },
    children:
      '  <fluent-data-grid-row row-type="header">\n    <fluent-data-grid-cell cell-type="columnheader" grid-column="1">Col 1</fluent-data-grid-cell>\n    <fluent-data-grid-cell cell-type="columnheader" grid-column="2">Col 2</fluent-data-grid-cell>\n    <fluent-data-grid-cell cell-type="columnheader" grid-column="3">Col 3</fluent-data-grid-cell>\n  </fluent-data-grid-row>\n  <fluent-data-grid-row>\n    <fluent-data-grid-cell grid-column="1">Data</fluent-data-grid-cell>\n    <fluent-data-grid-cell grid-column="2">Data</fluent-data-grid-cell>\n    <fluent-data-grid-cell grid-column="3">Data</fluent-data-grid-cell>\n  </fluent-data-grid-row>',
  },
  {
    label: 'Data Grid Row',
    tag: 'fluent-data-grid-row',
    attrs: { 'row-type': 'default', 'grid-template-columns': '' },
    content: '\n  <fluent-data-grid-cell grid-column="1">Cell</fluent-data-grid-cell>\n',
  },
  {
    label: 'Data Grid Cell',
    tag: 'fluent-data-grid-cell',
    attrs: { 'cell-type': 'default', 'grid-column': '1' },
    content: 'Cell content',
  },

  // ── Tree / Hierarchy ───────────────────────
  {
    label: 'Tree View',
    tag: 'fluent-tree-view',
    attrs: { 'render-collapsed-nodes': '' },
    children:
      '  <fluent-tree-item>\n    Root item\n    <fluent-tree-item>Child 1</fluent-tree-item>\n    <fluent-tree-item>Child 2</fluent-tree-item>\n  </fluent-tree-item>',
  },
  {
    label: 'Tree Item',
    tag: 'fluent-tree-item',
    attrs: { expanded: '', selected: '', disabled: '' },
    content: 'Tree item',
  },

  // ── Advanced / Positioning ─────────────────
  {
    label: 'Anchored Region',
    tag: 'fluent-anchored-region',
    attrs: {
      anchor: '',
      viewport: '',
      'horizontal-positioning-mode': 'dynamic',
      'horizontal-default-position': 'center',
      'horizontal-viewport-lock': '',
      'horizontal-inset': '',
      'horizontal-threshold': '',
      'horizontal-scaling': '',
      'vertical-positioning-mode': 'dynamic',
      'vertical-default-position': 'top',
      'vertical-viewport-lock': '',
      'vertical-inset': '',
      'vertical-threshold': '',
      'vertical-scaling': '',
      'fixed-placement': '',
      'auto-update-mode': '',
    },
    content: '\n  <!-- positioned content -->\n',
  },
  {
    label: 'Design System Provider',
    tag: 'fluent-design-system-provider',
    attrs: {
      'fill-color': '',
      'accent-base-color': '#0078d4',
      'density': '0',
      'design-unit': '4',
      'direction': 'ltr',
      'base-height-multiplier': '10',
      'base-horizontal-spacing-multiplier': '3',
      'control-corner-radius': '4',
      'layer-corner-radius': '8',
      'stroke-width': '1',
      'focus-stroke-width': '2',
      'disabled-opacity': '0.3',
      'base-layer-luminance': '1',
      'no-paint': '',
    },
    content: '\n  <!-- themed content -->\n',
  },

  // ── HBWP Custom Helpers (form components) ──
  {
    label: 'HBWP Form',
    tag: '{{#hbwp-form',
    attrs: { endpoint: 'default', reset: 'true', class: '', id: '' },
    content: '  {{!-- form fields --}}\n  {{hbwp-submit label="Submit"}}',
    children: undefined,
  },
  {
    label: 'HBWP Submit Button',
    tag: '{{hbwp-submit',
    attrs: { label: 'Submit', appearance: 'accent', disabled: '', class: '' },
    void: true,
  },
  {
    label: 'HBWP Text Input',
    tag: '{{hbwp-input',
    attrs: { name: '', label: '', type: 'text', placeholder: '', required: '', pattern: '', minlength: '', maxlength: '', value: '' },
    void: true,
  },
  {
    label: 'HBWP Text Area',
    tag: '{{hbwp-textarea',
    attrs: { name: '', label: '', placeholder: '', required: '', rows: '3' },
    void: true,
  },
  {
    label: 'HBWP Select',
    tag: '{{#hbwp-select',
    attrs: { name: '', label: '', required: '' },
    content: '  <fluent-option value="">Choose…</fluent-option>',
  },
  {
    label: 'HBWP Checkbox',
    tag: '{{hbwp-checkbox',
    attrs: { name: '', label: '', checked: '', required: '' },
    void: true,
  },
  {
    label: 'HBWP Hidden',
    tag: '{{hbwp-hidden',
    attrs: { name: '', value: '' },
    void: true,
  },
];

/**
 * Build the snippet text for a given component definition.
 * Strips attributes whose default value is empty so the output is clean,
 * but keeps them commented out so users know they exist.
 */
export function buildSnippet(def: FluentComponentDef): string {
  const isHelper = def.tag.startsWith('{{');

  if (isHelper) {
    return buildHelperSnippet(def);
  }
  return buildHtmlSnippet(def);
}

function buildHtmlSnippet(def: FluentComponentDef): string {
  const attrEntries = Object.entries(def.attrs);
  const setAttrs = attrEntries.filter(([, v]) => v !== '');
  const emptyAttrs = attrEntries.filter(([, v]) => v === '');

  let attrStr = setAttrs.map(([k, v]) => `${k}="${v}"`).join(' ');
  if (attrStr) attrStr = ' ' + attrStr;

  // Build the comment showing all available (unused) attributes
  let availableComment = '';
  if (emptyAttrs.length > 0) {
    availableComment = `<!-- Available attrs: ${emptyAttrs.map(([k]) => k).join(', ')} -->\n`;
  }

  const open = `<${def.tag}${attrStr}>`;

  if (def.void) {
    return `${availableComment}${open}</${def.tag}>`;
  }

  const inner = def.children ?? def.content ?? '';
  return `${availableComment}${open}\n${inner}\n</${def.tag}>`;
}

function buildHelperSnippet(def: FluentComponentDef): string {
  const attrEntries = Object.entries(def.attrs);
  const setAttrs = attrEntries.filter(([, v]) => v !== '');
  const emptyAttrs = attrEntries.filter(([, v]) => v === '');

  const attrStr = setAttrs.map(([k, v]) => `${k}="${v}"`).join(' ');
  const isBlock = def.tag.startsWith('{{#');

  let availableComment = '';
  if (emptyAttrs.length > 0) {
    availableComment = `{{!-- Available attrs: ${emptyAttrs.map(([k]) => k).join(', ')} --}}\n`;
  }

  if (isBlock) {
    const closingTag = def.tag.replace('{{#', '{{/');
    const inner = def.content ?? '';
    return `${availableComment}${def.tag} ${attrStr}}}\n${inner}\n${closingTag}}}`;
  }

  // Inline helper
  return `${availableComment}${def.tag} ${attrStr}}}`;
}

/**
 * Group the components by category for the submenu structure.
 */
export interface ComponentGroup {
  label: string;
  items: FluentComponentDef[];
}

export function getComponentGroups(): ComponentGroup[] {
  return [
    {
      label: 'Layout',
      items: fluentComponents.filter((c) =>
        ['fluent-accordion', 'fluent-accordion-item', 'fluent-card', 'fluent-dialog', 'fluent-divider', 'fluent-tabs', 'fluent-tab', 'fluent-tab-panel', 'fluent-toolbar'].includes(c.tag)
      ),
    },
    {
      label: 'Navigation',
      items: fluentComponents.filter((c) =>
        ['fluent-anchor', 'fluent-breadcrumb', 'fluent-breadcrumb-item', 'fluent-horizontal-scroll', 'fluent-flipper'].includes(c.tag)
      ),
    },
    {
      label: 'Buttons & Menus',
      items: fluentComponents.filter((c) =>
        ['fluent-button', 'fluent-menu', 'fluent-menu-item'].includes(c.tag)
      ),
    },
    {
      label: 'Form Inputs',
      items: fluentComponents.filter((c) =>
        ['fluent-text-field', 'fluent-text-area', 'fluent-number-field', 'fluent-search', 'fluent-checkbox', 'fluent-radio-group', 'fluent-radio', 'fluent-switch', 'fluent-select', 'fluent-option', 'fluent-combobox', 'fluent-listbox', 'fluent-slider', 'fluent-slider-label'].includes(c.tag)
      ),
    },
    {
      label: 'Data Display',
      items: fluentComponents.filter((c) =>
        ['fluent-badge', 'fluent-progress', 'fluent-progress-ring', 'fluent-skeleton', 'fluent-tooltip', 'fluent-calendar'].includes(c.tag)
      ),
    },
    {
      label: 'Data Grid',
      items: fluentComponents.filter((c) =>
        ['fluent-data-grid', 'fluent-data-grid-row', 'fluent-data-grid-cell'].includes(c.tag)
      ),
    },
    {
      label: 'Tree',
      items: fluentComponents.filter((c) =>
        ['fluent-tree-view', 'fluent-tree-item'].includes(c.tag)
      ),
    },
    {
      label: 'Advanced',
      items: fluentComponents.filter((c) =>
        ['fluent-anchored-region', 'fluent-design-system-provider'].includes(c.tag)
      ),
    },
    {
      label: 'HBWP Helpers',
      items: fluentComponents.filter((c) => c.tag.startsWith('{{')),
    },
  ];
}
