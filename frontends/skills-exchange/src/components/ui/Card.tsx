import type { ReactNode } from 'react'
import './Card.scss'

export interface CardProps {
  children: ReactNode
  layout?: 'default' | 'between' | 'stack' | 'stackSmall'
  ended?: boolean
}

export default function Card({ children, layout = 'default', ended = false }: CardProps) {
  const classes = ['card', layout !== 'default' ? `card--${layout === 'stackSmall' ? 'stack-small' : layout}` : '', ended ? 'card--ended' : '']
    .filter(Boolean)
    .join(' ')
  return <div className={classes}>{children}</div>
}

export function CardTitle({ children }: { children: ReactNode }) {
  return <div className="card__title">{children}</div>
}

export function CardMeta({ children }: { children: ReactNode }) {
  return <div className="card__meta">{children}</div>
}
