import type { ApplicationStatus } from '../../types'

const map: Record<ApplicationStatus, string> = {
  'New':             'badge badge--new',
  'Pending Approval':'badge badge--review',
  'Accepted':        'badge badge--approved',
  'Rejected':        'badge badge--rejected',
}

export function StatusBadge({ status }: { status: ApplicationStatus }) {
  return <span className={map[status] ?? 'badge'}>{status}</span>
}
