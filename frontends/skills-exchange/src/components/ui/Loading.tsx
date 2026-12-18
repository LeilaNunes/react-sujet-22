export interface LoadingProps {
  message?: string
}

import './Loading.scss'

export default function Loading({ message = 'Chargement…' }: LoadingProps) {
  return <div className="loading">{message}</div>
}
