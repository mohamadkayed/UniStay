// The search filters live in the URL (/search?university=uni-1&maxRent=400&page=2),
// so refreshing the page or sharing the link keeps them.

// URL → filters object used by the page and the Filters form
export function readFilters(searchParams) {
  const amenities = searchParams.get('amenities')
  return {
    university: searchParams.get('university') || '',
    city: searchParams.get('city') || '',
    minRent: searchParams.get('minRent') || '',
    maxRent: searchParams.get('maxRent') || '',
    roomType: searchParams.get('roomType') || '',
    gender: searchParams.get('gender') || '',
    amenities: amenities ? amenities.split(',') : [],
    sort: searchParams.get('sort') || 'newest',
    page: Number(searchParams.get('page')) || 1,
  }
}

// filters object → URL params. Empty filters are left out to keep the URL short.
export function toSearchParams(filters) {
  const params = {}
  Object.entries(filters).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      if (value.length > 0) params[key] = value.join(',')
    } else if (value !== '' && value !== null && value !== undefined) {
      params[key] = String(value)
    }
  })
  if (params.sort === 'newest') delete params.sort
  if (params.page === '1') delete params.page
  return params
}
