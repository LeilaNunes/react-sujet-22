import type { ReactNode } from 'react'
import './Alert.scss'

export interface AlertProps {
  variant: 'error' | 'success' | 'info' | 'warning'
  children: ReactNode
}

export default function Alert({ variant, children }: AlertProps) {
  const classes = [
    'alert',
    variant === 'error' ? 'alert--error' : '',
    variant === 'success' ? 'alert--success' : '',
    variant === 'info' ? 'alert--info' : '',
    variant === 'warning' ? 'alert--warning' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return <div className={classes}>{children}</div>
}
