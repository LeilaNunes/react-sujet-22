import type { ReactNode } from 'react'
import './Field.scss'

export interface FieldProps {
  label: string
  error?: string
  hint?: string
  inline?: boolean
  children: ReactNode
}

export default function Field({ label, error, hint, inline = false, children }: FieldProps) {
  const classes = ['field', inline ? 'field--inline' : ''].filter(Boolean).join(' ')

  return (
    <label className={classes}>
      <span>{label}</span>
      {children}
      {error && <span className="field__error">{error}</span>}
      {hint && !error && <span className="field__hint">{hint}</span>}
    </label>
  )
}
