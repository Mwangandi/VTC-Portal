import client from './client'
import type { CourseMappingRecord } from '../types'

export const coursesApi = {
  /** List VTC Course To Center Mapping records, optionally filtered by vtc_center */
  listMappings: (vtcCenter?: string) =>
    client
      .get<CourseMappingRecord[]>('/courses', {
        params: vtcCenter ? { vtc_center: vtcCenter } : {},
      })
      .then((r) => r.data),

  /** Get a VTC Course detail by name including child units table */
  getCourseDetails: (courseName: string) =>
    client
      .get<any>(`/courses/${encodeURIComponent(courseName)}`)
      .then((r) => r.data),
}
