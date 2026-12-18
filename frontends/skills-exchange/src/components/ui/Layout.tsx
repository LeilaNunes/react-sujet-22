import type { FormEventHandler, ReactNode } from 'react'
import './Layout.scss'

interface ChildrenProps {
  children: ReactNode
}

export interface PageContainerProps extends ChildrenProps {
  narrow?: boolean
}

export function PageContainer({ children, narrow = false }: PageContainerProps) {
  return <div className={`page-container${narrow ? ' page-container--narrow' : ''}`}>{children}</div>
}

export interface PageHeaderProps {
  title: string
  description?: string
  children?: ReactNode
}

export function PageHeader({ title, description, children }: PageHeaderProps) {
  return (
    <header className="page-header">
      <div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {children && <div className="page-header__actions">{children}</div>}
    </header>
  )
}

export interface SectionProps extends ChildrenProps {
  title?: string
}

export function Section({ title, children }: SectionProps) {
  return (
    <section className="section">
      {title && <h2>{title}</h2>}
      {children}
    </section>
  )
}

export interface StackProps extends ChildrenProps {
  small?: boolean
}

export function Stack({ children, small = false }: StackProps) {
  return <div className={`stack${small ? ' stack--small' : ''}`}>{children}</div>
}

export interface RowProps extends ChildrenProps {
  justify?: 'start' | 'between' | 'end'
}

export function Row({ children, justify = 'start' }: RowProps) {
  return <div className={`row${justify === 'start' ? '' : ` row--${justify}`}`}>{children}</div>
}

export interface GridProps extends ChildrenProps {
  columns?: 'auto' | 2
}

export function Grid({ children, columns = 'auto' }: GridProps) {
  return <div className={`grid${columns === 2 ? ' grid--2' : ''}`}>{children}</div>
}

export function Toolbar({ children }: ChildrenProps) {
  return <div className="toolbar">{children}</div>
}

export function FormGrid({ children, onSubmit }: ChildrenProps & { onSubmit: FormEventHandler<HTMLFormElement> }) {
  return <form className="form-grid" onSubmit={onSubmit}>{children}</form>
}

export function FormGridFull({ children }: ChildrenProps) {
  return <div className="form-grid__full">{children}</div>
}

export interface DataTableProps extends ChildrenProps {
  compact?: boolean
}

export function DataTable({ children, compact = false }: DataTableProps) {
  return (
    <div className="table-wrap">
      <table className={`table${compact ? ' table--compact' : ''}`}>{children}</table>
    </div>
  )
}

export function Pagination({ children }: ChildrenProps) {
  return <nav className="pagination" aria-label="Pagination">{children}</nav>
}

export interface TextProps extends ChildrenProps {
  as?: 'span' | 'p' | 'div'
  muted?: boolean
  small?: boolean
  strong?: boolean
  nowrap?: boolean
}

export function Text({ children, as: Element = 'span', muted = false, small = false, strong = false, nowrap = false }: TextProps) {
  const classes = [muted && 'text--muted', small && 'text--small', strong && 'text--strong', nowrap && 'text--nowrap']
    .filter(Boolean)
    .join(' ')
  return <Element className={classes || undefined}>{children}</Element>
}

export interface KpiProps {
  label: string
  value: ReactNode
}

export function Kpi({ label, value }: KpiProps) {
  return (
    <div className="kpi">
      <div className="kpi__value">{value}</div>
      <div className="kpi__label">{label}</div>
    </div>
  )
}

export function KpiGrid({ children }: ChildrenProps) {
  return <div className="kpis">{children}</div>
}

export interface StatBarProps {
  label: string
  value: number
  max: number
}

export function StatBar({ label, value, max }: StatBarProps) {
  return (
    <div className="stat-row">
      <span>{label}</span>
      <progress value={value} max={max} />
      <strong>{value}</strong>
    </div>
  )
}

export function LoginContainer({ children }: ChildrenProps) {
  return <main className="login-container">{children}</main>
}

export function LoginPanel({ children }: ChildrenProps) {
  return <section className="login-panel">{children}</section>
}

export function LoginTitle({ children }: ChildrenProps) {
  return <h1 className="login-title">{children}</h1>
}

export function LoginDemo({ children }: ChildrenProps) {
  return <section className="login-demo">{children}</section>
}

export function SessionList({ children }: ChildrenProps) {
  return <ul className="session-list">{children}</ul>
}

export function DurationInput({ children }: ChildrenProps) {
  return <span className="duration-input">{children}</span>
}

export function SkillLevel({ children }: ChildrenProps) {
  return <span className="skill-level">{children}</span>
}
