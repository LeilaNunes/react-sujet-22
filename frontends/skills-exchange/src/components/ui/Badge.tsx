import type { ReactNode } from 'react'
import './Badge.scss'

export interface BadgeProps {
  variant?: 'accent' | 'success' | 'warning' | 'danger' | 'info' | 'default'
  children: ReactNode
}

export default function Badge({ variant = 'default', children }: BadgeProps) {
  const classes = [
    'badge',
    variant === 'accent' ? 'badge--accent' : '',
    variant === 'success' ? 'badge--success' : '',
    variant === 'warning' ? 'badge--warning' : '',
    variant === 'danger' ? 'badge--danger' : '',
    variant === 'info' ? 'badge--info' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return <span className={classes}>{children}</span>
}
