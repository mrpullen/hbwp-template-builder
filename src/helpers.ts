/**
 * Registers all Handlebars helpers used by the HBWP web part.
 *
 * Uses the actual `handlebars-helpers` package — same as the SPFx web part:
 *   import helpers from 'handlebars-helpers';
 *   helpers({ handlebars: Handlebars });
 *
 * Then registers the custom hbwp-* helpers on top.
 */
import Handlebars from 'handlebars';
import helpers from 'handlebars-helpers';

export function registerHelpers(): void {
  // ── Register all handlebars-helpers (same as SPFx web part) ────────────
  helpers({ handlebars: Handlebars });

  // ╔══════════════════════════════════════════╗
  // ║  HBWP custom helpers (from SPFx web part)║
  // ╚══════════════════════════════════════════╝

  Handlebars.registerHelper('hbwp-form', function (this: any, options: Handlebars.HelperOptions) {
    const endpointKey = options.hash['endpoint'] || options.hash['submit'] || 'default';
    const resetOnSuccess = options.hash['reset'] !== false;
    const cssClass = options.hash['class'] || '';
    const id = options.hash['id'] || '';
    const content = options.fn(this);
    return new Handlebars.SafeString(
      `<form data-hbwp-submit="${endpointKey}" data-hbwp-reset="${resetOnSuccess}"${id ? ` id="${id}"` : ''}${cssClass ? ` class="${cssClass}"` : ''}>
        ${content}
        <div data-hbwp-result style="margin-top: 12px;"></div>
      </form>`
    );
  });

  Handlebars.registerHelper('hbwp-submit', function (options: Handlebars.HelperOptions) {
    const label = options.hash['label'] || 'Submit';
    const appearance = options.hash['appearance'] || 'accent';
    const disabled = options.hash['disabled'] ? 'disabled' : '';
    const cssClass = options.hash['class'] || '';
    return new Handlebars.SafeString(
      `<fluent-button type="submit" appearance="${appearance}" ${disabled} class="${cssClass}">${label}</fluent-button>`
    );
  });

  Handlebars.registerHelper('hbwp-input', function (options: Handlebars.HelperOptions) {
    const name = options.hash['name'] || '';
    const label = options.hash['label'] || '';
    const type = options.hash['type'] || 'text';
    const required = options.hash['required'] ? 'required' : '';
    const pattern = options.hash['pattern'] ? `pattern="${options.hash['pattern']}"` : '';
    const minlength = options.hash['minlength'] ? `minlength="${options.hash['minlength']}"` : '';
    const maxlength = options.hash['maxlength'] ? `maxlength="${options.hash['maxlength']}"` : '';
    const placeholder = options.hash['placeholder'] || '';
    const value = options.hash['value'] || '';
    return new Handlebars.SafeString(
      `<fluent-text-field name="${name}" type="${type}" ${required} ${pattern} ${minlength} ${maxlength} placeholder="${placeholder}" value="${value}" style="width: 100%;">${label}</fluent-text-field>`
    );
  });

  Handlebars.registerHelper('hbwp-textarea', function (options: Handlebars.HelperOptions) {
    const name = options.hash['name'] || '';
    const label = options.hash['label'] || '';
    const required = options.hash['required'] ? 'required' : '';
    const rows = options.hash['rows'] || 3;
    const placeholder = options.hash['placeholder'] || '';
    return new Handlebars.SafeString(
      `<fluent-text-area name="${name}" ${required} rows="${rows}" placeholder="${placeholder}" style="width: 100%;">${label}</fluent-text-area>`
    );
  });

  Handlebars.registerHelper('hbwp-select', function (this: any, options: Handlebars.HelperOptions) {
    const name = options.hash['name'] || '';
    const label = options.hash['label'] || '';
    const required = options.hash['required'] ? 'required' : '';
    const content = options.fn(this);
    return new Handlebars.SafeString(
      `<label style="display: block; margin-bottom: 4px; font-weight: 600;">${label}</label>
      <fluent-select name="${name}" ${required} style="width: 100%;">
        ${content}
      </fluent-select>`
    );
  });

  Handlebars.registerHelper('hbwp-checkbox', function (options: Handlebars.HelperOptions) {
    const name = options.hash['name'] || '';
    const label = options.hash['label'] || '';
    const required = options.hash['required'] ? 'required' : '';
    const checked = options.hash['checked'] ? 'checked' : '';
    return new Handlebars.SafeString(
      `<fluent-checkbox name="${name}" ${required} ${checked}>${label}</fluent-checkbox>`
    );
  });

  Handlebars.registerHelper('hbwp-hidden', function (options: Handlebars.HelperOptions) {
    const name = options.hash['name'] || '';
    const value = options.hash['value'] || '';
    return new Handlebars.SafeString(
      `<input type="hidden" name="${name}" value="${value}" />`
    );
  });

  // ── filter (SP lookup-aware) ───────────────
  Handlebars.registerHelper('filter', function (array: any[], property: string, value: any) {
    if (!Array.isArray(array)) return [];
    return array.filter((item: any) => {
      const propValue = item[property];
      if (propValue && typeof propValue === 'object' && propValue.Id !== undefined) {
        return String(propValue.Id) === String(value) || propValue.Title === value;
      }
      return String(propValue) === String(value);
    });
  });

  Handlebars.registerHelper('percentage', (count: number, total: number) => {
    if (!total || total === 0) return 0;
    return Math.round((count / total) * 100);
  });

  Handlebars.registerHelper('substring', (str: string, start: number, end?: number) => {
    if (!str || typeof str !== 'string') return '';
    if (end !== undefined) return str.substring(start, end);
    return str.substring(start);
  });

  Handlebars.registerHelper('concat', (...args: any[]) => {
    return args.slice(0, -1).join('');
  });

  Handlebars.registerHelper('json', (context: any) => JSON.stringify(context, null, 2));
}
