import { FontAwesomeIcon, type FontAwesomeIconProps } from '@fortawesome/react-fontawesome';
import { cn } from '@/lib/utils';

export function FaIcon({ className, ...props }: FontAwesomeIconProps) {
  return <FontAwesomeIcon className={cn('inline-block shrink-0', className)} {...props} />;
}
