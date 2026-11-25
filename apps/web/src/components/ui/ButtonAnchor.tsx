import type { ComponentProps } from 'react';
import type { ButtonSize, ButtonVariant } from './Button';
import styles from './Button.module.css';

export interface ButtonAnchorProps extends ComponentProps<'a'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function ButtonAnchor({
  variant = 'primary',
  size = 'md',
  className,
  ...props
}: ButtonAnchorProps) {
  const classes = [styles.button, styles[variant], styles[size], className]
    .filter(Boolean)
    .join(' ');

  return <a className={classes} {...props} />;
}
