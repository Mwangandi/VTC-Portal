import client from './client'
import type { VTC } from '../types'

export const vtcApi = {
  list: () => client.get<VTC[]>('/vtc').then((r) => r.data),
  get: (name: string) => client.get<VTC>(`/vtc/${encodeURIComponent(name)}`).then((r) => r.data),
  listCounties: () =>
    client.get<{ name: string }[]>('/vtc/locations/counties').then((r) => r.data),
  listSubcounties: (county?: string) =>
    client
      .get<{ name: string; parent_county: string; subcounty_name: string }[]>('/vtc/locations/subcounties', {
        params: { county },
      })
      .then((r) => r.data),
  listWards: (subCounty?: string) =>
    client
      .get<{ name: string; parent_sub_county: string; ward_name: string }[]>('/vtc/locations/wards', {
        params: { sub_county: subCounty },
      })
      .then((r) => r.data),
  listQualifications: () =>
    client.get<string[]>('/vtc/qualifications').then((r) => r.data),
}
