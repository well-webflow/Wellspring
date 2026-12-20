/// <reference types="vite/client" />
/// <reference types="@webflow/designer-extension-typings" />

interface ImportMetaEnv {
  /** Dev only: treat the site as authorized and installed. See `lib/devMode.ts`. */
  readonly VITE_SKIP_AUTH?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

// Icon files in src/icons, read at build time by the svgIcons plugin in vite.config.ts.
declare module '*.svg?icon' {
  const icon: import('./components/UI/Icon').IconDefinition;
  export default icon;
}
