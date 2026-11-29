import type { ReactNode } from 'react'
import { CARD_CLASS } from '../constants/styles'

interface CardProps {
  children: ReactNode
  className?: string
}

export default function Card({ children, className = '' }: CardProps) {
  return <section className={`${CARD_CLASS} ${className}`}>{children}</section>
}
