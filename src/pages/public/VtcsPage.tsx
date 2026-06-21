import { useEffect, useState, useMemo } from 'react'
import { vtcApi } from '../../api/vtc.api'
import type { VTC } from '../../types'

export function VtcsPage() {
  const [vtcs, setVtcs]           = useState<VTC[]>([])
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState('')
  const [subCounty, setSubCounty] = useState<string>('')
  const [search, setSearch]       = useState<string>('')

  useEffect(() => {
    vtcApi.list()
      .then(setVtcs)
      .catch(() => setError('Failed to load VTC centres. Please try again later.'))
      .finally(() => setLoading(false))
  }, [])

  // Unique sub-counties from data, sorted
  const subCounties = useMemo(() => {
    const set = new Set(vtcs.map((v) => v.sub_county).filter(Boolean) as string[])
    return Array.from(set).sort()
  }, [vtcs])

  const filtered = useMemo(() => {
    return vtcs.filter((v) => {
      const matchSub    = !subCounty || v.sub_county === subCounty
      const matchSearch = !search    || v.name.toLowerCase().includes(search.toLowerCase())
      return matchSub && matchSearch
    })
  }, [vtcs, subCounty, search])

  return (
    <>
      <section className="page-hero page-hero--vtcs">
        <div className="page-hero__content">
          <p className="hero__eyebrow">Our Centres</p>
          <h1 className="page-hero__heading">VTC Centres</h1>
          <p className="page-hero__sub">
            Find a Vocational Training Centre near you in Taita Taveta County.
          </p>
        </div>
      </section>

      <section className="home-section">
        <div className="home-section__inner">
          {loading && <p className="text-muted">Loading VTC centres…</p>}
          {error   && <p style={{ color: 'var(--danger)' }}>{error}</p>}

          {!loading && !error && (
            <>
              {/* Search + sub-county filter */}
              <div className="page-filter-bar">
                <input
                  type="search"
                  className="form-control page-filter-bar__search"
                  placeholder="Search by name…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <select
                  className="form-control page-filter-bar__select"
                  value={subCounty}
                  onChange={(e) => setSubCounty(e.target.value)}
                >
                  <option value="">All Sub-Counties</option>
                  {subCounties.map((sc) => (
                    <option key={sc} value={sc}>{sc}</option>
                  ))}
                </select>
              </div>

              {filtered.length === 0 ? (
                <p className="text-muted">No VTC centres match your filter.</p>
              ) : (
                <>
                  <p className="vtc-result-count">
                    Showing {filtered.length} of {vtcs.length} centre{vtcs.length !== 1 ? 's' : ''}
                  </p>
                  <div className="vtcs-grid">
                    {filtered.map((v) => (
                      <div key={v.name} className="vtc-card">
                        <h3 className="vtc-card__name">{v.name}</h3>
                        {v.sub_county && (
                          <p className="vtc-card__location">
                            {v.sub_county}{v.ward ? `, ${v.ward}` : ''}
                          </p>
                        )}
                        {v.vtc_manager_name && (
                          <p className="vtc-card__manager">{v.vtc_manager_name}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </section>
    </>
  )
}
