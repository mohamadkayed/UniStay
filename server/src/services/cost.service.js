const MONTHS_PER_SEMESTER = 4
const MONTHS_PER_YEAR = 12

// True monthly cost = rent + every extra cost + transport. The same formula as client/src/utils/calculateCost.js.
// costs is a list like [{ name: 'Generator', amount: 60 }] (listings.extraCosts)
export function calculateMonthlyTotal({ rent = 0, costs = [], transportCost = 0 }) {
  const extrasTotal = costs.reduce((sum, cost) => sum + cost.amount, 0)
  return rent + extrasTotal + transportCost
}

export function calculateCostSummary({ rent = 0, costs = [], transportCost = 0 }) {
  const monthly = calculateMonthlyTotal({ rent, costs, transportCost })
  return {
    monthly,
    semester: monthly * MONTHS_PER_SEMESTER,
    year: monthly * MONTHS_PER_YEAR,
  }
}

// The same numbers as the website's TRANSPORT_MODES (client/src/utils/constants.js).
// The database calls the van/bus mode "bus".
const ONE_WAY_TRIPS_PER_MONTH = 40 // 5 days x 2 ways x 4 weeks
const TRANSPORT_FARES = {
  walk: { farePerTrip: 0, costPerKm: 0 },
  service: { farePerTrip: 1.5, costPerKm: 0 },
  bus: { farePerTrip: 1, costPerKm: 0 },
  car: { farePerTrip: 0, costPerKm: 0.1 },
}
export const TRANSPORT_MODE_KEYS = Object.keys(TRANSPORT_FARES)

// Estimated transport per month for a one-way distance in km
export function calculateTransportCost(mode, km) {
  const fare = TRANSPORT_FARES[mode]
  return Math.round((fare.farePerTrip + fare.costPerKm * km) * ONE_WAY_TRIPS_PER_MONTH)
}

// What the mobile calculator shows. Every number comes from here, so the app never does its own maths.
// transportCost wins if it is sent (the student typed it); otherwise it is worked out from the mode and distance.
export function calculateEstimate({ rent, costs = [], transportMode, distanceKm, transportCost, deposit, leaseMonths }) {
  let transport = transportCost
  if (transport === undefined) transport = transportMode && distanceKm !== undefined ? calculateTransportCost(transportMode, distanceKm) : 0

  const summary = calculateCostSummary({ rent, costs, transportCost: transport })
  const extraPercent = rent > 0 ? Math.round(((summary.monthly - rent) / rent) * 100) : 0
  const depositPerMonth = deposit && leaseMonths ? Math.round(deposit / leaseMonths) : 0
  return { ...summary, transportCost: transport, extraPercent, depositPerMonth, monthlyWithDeposit: summary.monthly + depositPerMonth }
}
