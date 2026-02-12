declare module '*.hbs?raw' {
  const content: string;
  export default content;
}

declare module '*.hbs' {
  const content: string;
  export default content;
}

declare module 'handlebars-helpers' {
  import type Handlebars from 'handlebars';
  function helpers(options?: { handlebars?: typeof Handlebars }): void;
  export default helpers;
}

declare module 'split.js' {
  interface SplitOptions {
    sizes?: number[];
    minSize?: number | number[];
    maxSize?: number | number[];
    gutterSize?: number;
    cursor?: string;
    direction?: 'horizontal' | 'vertical';
    onDrag?: () => void;
    onDragStart?: () => void;
    onDragEnd?: () => void;
  }
  function Split(elements: (string | HTMLElement)[], options?: SplitOptions): {
    setSizes: (sizes: number[]) => void;
    getSizes: () => number[];
    collapse: (index: number) => void;
    destroy: (preserveStyles?: boolean) => void;
  };
  export default Split;
}
