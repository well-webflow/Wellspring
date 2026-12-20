import clsx from 'clsx';

// Draws an icon from src/icons as an inline SVG that takes the text colour. Import one with
// `import faCheck from '../icons/check.svg?icon'`; the svgIcons plugin in vite.config.ts reads the
// file at build time. Sizing lives in index.css.
export type IconDefinition = {
  name: string;
  width: number;
  height: number;
  path: string;
};

type IconProps = {
  icon: IconDefinition;
  className?: string;
  size?: '1x' | 'sm';
};

export const Icon = ({ icon, className, size }: IconProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox={`0 0 ${icon.width} ${icon.height}`}
    aria-hidden="true"
    focusable="false"
    data-icon={icon.name}
    className={clsx('icon', size === 'sm' && 'icon-sm', className)}
  >
    <path fill="currentColor" d={icon.path} />
  </svg>
);

export default Icon;
