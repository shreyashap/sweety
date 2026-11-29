import { SLOT_BADGE_CLASSES, SLOT_LABELS } from '../constants/app'
import type { Slot } from '../types'

export default function SlotBadge({ slot }: { slot: Slot }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${SLOT_BADGE_CLASSES[slot]}`}
    >
      {SLOT_LABELS[slot]}
    </span>
  )
}
