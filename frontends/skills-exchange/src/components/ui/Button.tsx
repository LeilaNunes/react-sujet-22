import type { ButtonHTMLAttributes, ReactNode } from 'react'
import './Button.scss'

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'> {
  variant?: 'primary' | 'ghost' | 'danger' | 'default'
  size?: 'small' | 'default'
  loading?: boolean
  children: ReactNode
}

export default function Button({
  variant = 'default',
  size = 'default',
  loading = false,
  disabled,
  children,
  ...rest
}: ButtonProps) {
  const classes = [
    'btn',
    variant === 'primary' ? 'btn--primary' : '',
    variant === 'ghost' ? 'btn--ghost' : '',
    variant === 'danger' ? 'btn--danger' : '',
    size === 'small' ? 'btn--small' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button className={classes} disabled={disabled || loading} {...rest}>
      {loading ? 'Chargement…' : children}
    </button>
  )
}
