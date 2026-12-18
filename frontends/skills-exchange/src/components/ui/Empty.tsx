export interface EmptyProps {
  message: string
}

import './Empty.scss'

export default function Empty({ message }: EmptyProps) {
  return <div className="empty">{message}</div>
}
