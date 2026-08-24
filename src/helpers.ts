import hbs from 'hbs';
import * as lucideIcons from 'lucide';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Merges Tailwind CSS class names efficiently resolving conflicts (clsx + tailwind-merge).
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

function toPascalCase(str: string): string {
  return String(str ?? '')
    .replace(/(?:^\w|[A-Z]|\b\w)/g, (word) => word.toUpperCase())
    .replace(/[-_\s]+/g, '');
}

/**
 * Renders a Lucide SVG icon string by icon name and optional CSS classes or extra attributes.
 */
function renderLucideIcon(
  name: string,
  className: string = '',
  extraAttrs: Record<string, string> = {}
): string {
  if (!name) return '';

  const pascalName = toPascalCase(name);
  const iconData = (lucideIcons as any)[pascalName] || (lucideIcons as any)[name];

  if (!iconData || !Array.isArray(iconData)) {
    return '';
  }

  const defaultAttrs: Record<string, string> = {
    xmlns: 'http://www.w3.org/2000/svg',
    width: '24',
    height: '24',
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': '2',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
  };

  if (className) {
    defaultAttrs['class'] = className;
  }

  const mergedAttrs = { ...defaultAttrs, ...extraAttrs };
  const attrString = Object.entries(mergedAttrs)
    .map(([key, val]) => `${key}="${String(val).replace(/"/g, '&quot;')}"`)
    .join(' ');

  const childrenHtml = iconData
    .map(([tag, attrs]: [string, Record<string, any>]) => {
      const childAttrs = Object.entries(attrs || {})
        .map(([k, v]) => `${k}="${String(v).replace(/"/g, '&quot;')}"`)
        .join(' ');
      return `<${tag} ${childAttrs}></${tag}>`;
    })
    .join('');

  return `<svg ${attrString}>${childrenHtml}</svg>`;
}

export interface NxpressMetadata {
  title?: string;
  description?: string;
  keywords?: string | string[];
  canonical?: string;
  robots?: string;
  openGraph?: {
    title?: string;
    description?: string;
    url?: string;
    type?: string;
    image?: string;
    siteName?: string;
  };
  twitter?: {
    card?: string;
    title?: string;
    description?: string;
    image?: string;
    creator?: string;
  };
  [key: string]: any;
}

/**
 * Renders HTML meta tags for SEO from a metadata object.
 */
export function renderMetaTags(metaObj?: NxpressMetadata | string): string {
  if (typeof metaObj === 'string') return metaObj;
  if (!metaObj || typeof metaObj !== 'object') return '';

  const tags: string[] = [];

  if (metaObj.title) {
    tags.push(`<title>${String(metaObj.title).replace(/</g, '&lt;').replace(/>/g, '&gt;')}</title>`);
  }

  if (metaObj.description) {
    tags.push(`<meta name="description" content="${String(metaObj.description).replace(/"/g, '&quot;')}">`);
  }

  if (metaObj.keywords) {
    const kw = Array.isArray(metaObj.keywords) ? metaObj.keywords.join(', ') : metaObj.keywords;
    tags.push(`<meta name="keywords" content="${String(kw).replace(/"/g, '&quot;')}">`);
  }

  if (metaObj.canonical) {
    tags.push(`<link rel="canonical" href="${String(metaObj.canonical).replace(/"/g, '&quot;')}">`);
  }

  if (metaObj.robots) {
    tags.push(`<meta name="robots" content="${String(metaObj.robots).replace(/"/g, '&quot;')}">`);
  }

  if (metaObj.openGraph && typeof metaObj.openGraph === 'object') {
    const og = metaObj.openGraph;
    if (og.title || metaObj.title) tags.push(`<meta property="og:title" content="${String(og.title || metaObj.title).replace(/"/g, '&quot;')}">`);
    if (og.description || metaObj.description) tags.push(`<meta property="og:description" content="${String(og.description || metaObj.description).replace(/"/g, '&quot;')}">`);
    if (og.url) tags.push(`<meta property="og:url" content="${String(og.url).replace(/"/g, '&quot;')}">`);
    if (og.type) tags.push(`<meta property="og:type" content="${String(og.type || 'website').replace(/"/g, '&quot;')}">`);
    if (og.image) tags.push(`<meta property="og:image" content="${String(og.image).replace(/"/g, '&quot;')}">`);
    if (og.siteName) tags.push(`<meta property="og:site_name" content="${String(og.siteName).replace(/"/g, '&quot;')}">`);
  }

  if (metaObj.twitter && typeof metaObj.twitter === 'object') {
    const tw = metaObj.twitter;
    if (tw.card) tags.push(`<meta name="twitter:card" content="${String(tw.card || 'summary_large_image').replace(/"/g, '&quot;')}">`);
    if (tw.title || metaObj.title) tags.push(`<meta name="twitter:title" content="${String(tw.title || metaObj.title).replace(/"/g, '&quot;')}">`);
    if (tw.description || metaObj.description) tags.push(`<meta name="twitter:description" content="${String(tw.description || metaObj.description).replace(/"/g, '&quot;')}">`);
    if (tw.image) tags.push(`<meta name="twitter:image" content="${String(tw.image).replace(/"/g, '&quot;')}">`);
    if (tw.creator) tags.push(`<meta name="twitter:creator" content="${String(tw.creator).replace(/"/g, '&quot;')}">`);
  }

  return tags.join('\n');
}

/**
 * Automatically injects rendered metadata HTML before </head> if missing.
 */
export function injectMetadata(html: string, metadataHtml?: string): string {
  if (!metadataHtml || !metadataHtml.trim()) return html;
  if (html.includes(metadataHtml.trim())) {
    return html;
  }

  if (html.includes("</head>")) {
    return html.replace("</head>", `  ${metadataHtml}\n</head>`);
  }

  if (html.includes("<head>")) {
    return html.replace("<head>", `<head>\n  ${metadataHtml}\n`);
  }

  return `${metadataHtml}\n${html}`;
}

export const builtinHelpers = {
  /**
   * Merges class names and resolves Tailwind CSS class conflicts.
   */
  cn(...inputs: any[]): string {
    return cn(...inputs);
  },

  /**
   * Translation helper fallback.
   */
  tr(key: string, params: Record<string, any> = {}): string {
    return key;
  },

  /**
   * Renders a Lucide SVG icon by name (e.g. icon('user', 'w-5 h-5')).
   */
  icon(name: string, className: string = '', extraAttrs: Record<string, string> = {}): string {
    return renderLucideIcon(name, className, extraAttrs);
  },

  /**
   * Alias for icon helper (e.g. I('user', 'w-5 h-5')).
   */
  I(name: string, className: string = '', extraAttrs: Record<string, string> = {}): string {
    return renderLucideIcon(name, className, extraAttrs);
  },

  /**
   * Converts a value or object to string (JSON.stringify for objects).
   */
  str(val: any): string {
    if (val === null || val === undefined) return '';
    if (typeof val === 'object') return JSON.stringify(val);
    return String(val);
  },

  /**
   * Parses a JSON string into an object.
   */
  json(val: any): any {
    if (typeof val === 'string') {
      try {
        return JSON.parse(val);
      } catch (err) {
        return null;
      }
    }
    return val;
  },

  /**
   * Converts value to lowercase string.
   */
  lower(val: any): string {
    return String(val ?? '').toLowerCase();
  },

  /**
   * Converts value to uppercase string.
   */
  upper(val: any): string {
    return String(val ?? '').toUpperCase();
  },

  /**
   * Capitalizes first character of string.
   */
  capitalize(val: any): string {
    const s = String(val ?? '');
    return s.charAt(0).toUpperCase() + s.slice(1);
  },

  /**
   * Truncates string to specified length.
   */
  truncate(val: any, len: number = 50): string {
    const s = String(val ?? '');
    return s.length > len ? s.slice(0, len) + '...' : s;
  },

  /**
   * Equality check helper (a === b).
   */
  eq(a: any, b: any): boolean {
    return a === b;
  },

  /**
   * Inequality check helper (a !== b).
   */
  ne(a: any, b: any): boolean {
    return a !== b;
  },

  /**
   * Greater than check helper (a > b).
   */
  gt(a: any, b: any): boolean {
    return a > b;
  },

  /**
   * Greater than or equal check helper (a >= b).
   */
  gte(a: any, b: any): boolean {
    return a >= b;
  },

  /**
   * Less than check helper (a < b).
   */
  lt(a: any, b: any): boolean {
    return a < b;
  },

  /**
   * Less than or equal check helper (a <= b).
   */
  lte(a: any, b: any): boolean {
    return a <= b;
  },

  /**
   * Logical AND for all arguments.
   */
  and(...args: any[]): boolean {
    return args.every(Boolean);
  },

  /**
   * Logical OR for arguments.
   */
  or(...args: any[]): boolean {
    return args.some(Boolean);
  },

  /**
   * Logical NOT.
   */
  not(val: any): boolean {
    return !val;
  },

  /**
   * Returns length of array, string, or object keys.
   */
  len(val: any): number {
    if (!val) return 0;
    if (Array.isArray(val) || typeof val === 'string') return val.length;
    if (typeof val === 'object') return Object.keys(val).length;
    return 0;
  },

  /**
   * Checks if array or string contains target value.
   */
  contains(arr: any, val: any): boolean {
    if (!arr) return false;
    if (Array.isArray(arr) || typeof arr === 'string') return arr.includes(val);
    return false;
  },

  includes(arr: any, val: any): boolean {
    if (!arr) return false;
    if (Array.isArray(arr) || typeof arr === 'string') return arr.includes(val);
    return false;
  },

  /**
   * Joins array elements into string.
   */
  join(arr: any[], sep: string = ', '): string {
    return Array.isArray(arr) ? arr.join(sep) : String(arr ?? '');
  },

  /**
   * Addition helper.
   */
  add(a: number, b: number): number {
    return Number(a) + Number(b);
  },

  /**
   * Subtraction helper.
   */
  sub(a: number, b: number): number {
    return Number(a) - Number(b);
  },

  /**
   * Ternary condition helper (cond ? trueVal : falseVal).
   */
  ternary(cond: any, trueVal: any, falseVal: any): any {
    return cond ? trueVal : falseVal;
  },

  /**
   * Resolves client IP address from request or value.
   */
  IP(val?: any): string {
    return getClientIp(val);
  },
};

/**
 * Cleans and normalizes an IP address string.
 */
export function cleanIp(rawIp?: string | null): string {
  if (!rawIp) return '';
  let ip = String(rawIp).trim();
  if (ip.startsWith('::ffff:')) {
    ip = ip.substring(7);
  }
  if (
    ip === '::1' ||
    ip.startsWith('::1%') ||
    ip === '::' ||
    ip === '0.0.0.0' ||
    ip === '::ffff:127.0.0.1' ||
    ip === 'localhost'
  ) {
    return '127.0.0.1';
  }
  return ip;
}

/**
 * Extracts and cleans the client IP address from an HTTP request object or header sources.
 */
export function getClientIp(req?: any): string {
  if (!req) return '';
  if (typeof req === 'string') return cleanIp(req);

  const headers = req.headers || {};

  // 1. X-Forwarded-For (standard proxy header)
  const xForwardedFor = headers['x-forwarded-for'];
  if (typeof xForwardedFor === 'string' && xForwardedFor.trim()) {
    const ips = xForwardedFor.split(',').map((s: string) => s.trim());
    if (ips[0]) return cleanIp(ips[0]);
  } else if (Array.isArray(xForwardedFor) && xForwardedFor.length > 0) {
    return cleanIp(xForwardedFor[0]);
  }

  // 2. Common reverse proxy & CDN headers
  const priorityHeaders = [
    'x-real-ip',
    'cf-connecting-ip',
    'fastly-client-ip',
    'true-client-ip',
    'x-client-ip',
    'x-cluster-client-ip',
    'x-forwarded',
    'forwarded-for',
    'forwarded',
  ];
  for (const h of priorityHeaders) {
    const val = headers[h];
    if (typeof val === 'string' && val.trim()) {
      const first = val.split(',')[0].trim();
      if (first) return cleanIp(first);
    }
  }

  // 3. Express req.ip
  if (typeof req.ip === 'string' && req.ip.trim()) {
    return cleanIp(req.ip);
  }

  // 4. Socket & connection remote addresses
  if (req.socket?.remoteAddress) {
    return cleanIp(req.socket.remoteAddress);
  }
  if (req.connection?.remoteAddress) {
    return cleanIp(req.connection.remoteAddress);
  }
  if (req.info?.remoteAddress) {
    return cleanIp(req.info.remoteAddress);
  }

  return '';
}

/**
 * Helper returning the client IP address from a request.
 */
export const IP = (req?: any): string => getClientIp(req);

/**
 * Middleware ensuring req.ip is populated with the normalized client IP.
 */
export function ipMiddleware(req: any, _res: any, next?: any): void {
  const clientIp = getClientIp(req);
  try {
    if (clientIp) {
      Object.defineProperty(req, 'ip', {
        value: clientIp,
        writable: true,
        configurable: true,
      });
    }
  } catch (_) {}
  if (typeof next === 'function') {
    next();
  }
}

export const icon = builtinHelpers.icon;
export const I = builtinHelpers.I;

/**
 * Registers all built-in helpers with Handlebars.
 */
export function registerBuiltinHelpers(): void {
  Object.entries(builtinHelpers).forEach(([name, fn]) => {
    hbs.registerHelper(name, function (this: any, ...args: any[]) {
      if (name === 'IP') {
        const cleanArgs = args.slice(0, -1);
        if (cleanArgs.length > 0 && cleanArgs[0]) {
          return getClientIp(cleanArgs[0]);
        }
        const root = args[args.length - 1]?.data?.root || this;
        if (typeof root?.IP === 'string') return root.IP;
        if (typeof root?.IP === 'function') return root.IP();
        if (root?.R?.ip) return root.R.ip;
        if (root?.req?.ip) return root.req.ip;
        return '';
      }
      const cleanArgs = args.slice(0, -1);
      return (fn as Function)(...cleanArgs);
    });
  });
}

/**
 * Registers all built-in helpers as filters on a LiquidJS instance.
 */
export function registerLiquidFilters(liquid: any): void {
  Object.entries(builtinHelpers).forEach(([name, fn]) => {
    liquid.registerFilter(name, (...args: any[]) => {
      return (fn as Function)(...args);
    });
  });
}

/**
 * Registers all built-in helpers as filters and globals on Nunjucks environment.
 */
export function registerNunjucksHelpers(env: any): void {
  Object.entries(builtinHelpers).forEach(([name, fn]) => {
    try {
      env.addFilter(name, (...args: any[]) => (fn as Function)(...args));
      env.addGlobal(name, fn);
    } catch (_err) {}
  });
}

/**
 * Converts EJS template syntax to Eta template syntax.
 */
export function ejsToEta(content: string): string {
  if (!content) return content;
  return content
    .replace(/<%#([\s\S]*?)%>/g, '<%/*$1*/%>')
    .replace(/<%-/g, '<%~')
    .replace(/<%_/g, '<%-')
    .replace(/_%>/g, '-%>');
}

/**
 * Resolves page props from a companion module export (function, object, primitive, or array).
 */
export async function resolvePageProps(
  companionModule: any,
  req: any,
  res: any
): Promise<Record<string, any>> {
  if (!companionModule) return { props: null };

  let rawValue: any = undefined;
  let isResolved = false;

  // 1. Named export 'props'
  if (typeof companionModule.props === 'function') {
    rawValue = await companionModule.props(req, res);
    isResolved = true;
  } else if (companionModule.props !== undefined) {
    rawValue = companionModule.props;
    isResolved = true;
  }
  // 2. default.props
  else if (
    companionModule.default &&
    typeof companionModule.default.props === 'function'
  ) {
    rawValue = await companionModule.default.props(req, res);
    isResolved = true;
  } else if (
    companionModule.default &&
    companionModule.default.props !== undefined
  ) {
    rawValue = companionModule.default.props;
    isResolved = true;
  }
  // 3. Default export
  else if (typeof companionModule.default === 'function') {
    rawValue = await companionModule.default(req, res);
    isResolved = true;
  } else if (companionModule.default !== undefined) {
    rawValue = companionModule.default;
    isResolved = true;
  }
  // 4. Companion module itself as a function
  else if (typeof companionModule === 'function') {
    rawValue = await companionModule(req, res);
    isResolved = true;
  }

  if (!isResolved || rawValue === undefined) {
    return { props: null };
  }

  // Plain object: spread into pageProps AND attach props
  if (
    typeof rawValue === 'object' &&
    rawValue !== null &&
    !Array.isArray(rawValue)
  ) {
    return { ...rawValue, props: rawValue };
  }

  // Primitive or array: assign to props
  return { props: rawValue };
}

