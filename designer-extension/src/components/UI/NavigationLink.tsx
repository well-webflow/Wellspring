import { Link } from 'react-router';
import { Icon } from './Icon';
import type { IconDefinition } from './Icon';

interface NavigationLinkProps {
  to: string;
  icon?: IconDefinition;
  children?: React.ReactNode;
  className?: string;
  onClick?: () => void;
  target?: string;
}

export default function NavigationLink({
  to,
  icon,
  children,
  className = 'text-text2 text-sm flex flex-row items-center gap-1 hover:text-white',
  onClick,
  target,
}: NavigationLinkProps) {
  // Automatically add rel="noopener noreferrer" for external links
  const rel = target === '_blank' ? 'noopener noreferrer' : undefined;

  return (
    <Link to={to} onClick={onClick} className={className} target={target} rel={rel}>
      {icon && <Icon icon={icon} size="sm" />}
      {children}
    </Link>
  );
}
