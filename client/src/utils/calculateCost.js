const MONTHS_PER_SEMESTER = 4
const MONTHS_PER_YEAR = 12

// 5 days × 2 ways × 4 weeks, the same default as the Commute screen
export const ONE_WAY_TRIPS_PER_MONTH = 40

// Text from an input → a number we can add. Empty, invalid or negative counts as 0.
export function toAmount(value) {
  return Math.max(0, Number(value) || 0)
}

// True monthly cost = rent + every extra cost + transport.
// costs is a list like [{ name: 'Generator', amount: 60 }] (listings.extraCosts in the ERD)
export function calculateMonthlyTotal({ rent = 0, costs = [], transportCost = 0 }) {
  const extrasTotal = costs.reduce((sum, cost) => sum + cost.amount, 0)
  return rent + extrasTotal + transportCost
}

// The same true cost per month, per semester (4 months) and per year (12 months)
export function calculateCostTotals({ rent = 0, costs = [], transportCost = 0 }) {
  const monthly = calculateMonthlyTotal({ rent, costs, transportCost })
  return {
    monthly,
    semester: monthly * MONTHS_PER_SEMESTER,
    year: monthly * MONTHS_PER_YEAR,
  }
}

// Estimated transport per month. mode is one item of TRANSPORT_MODES, km is the one-way distance.
export function calculateTransportCost(mode, km) {
  const costPerTrip = mode.farePerTrip + mode.costPerKm * km
  return Math.round(costPerTrip * ONE_WAY_TRIPS_PER_MONTH)
}

// Adds "percent" to each cost line: its share of the total, for the bars
export function addCostShares(lines) {
  const total = calculateMonthlyTotal({ costs: lines })
  return lines.map((line) => ({
    ...line,
    percent: total === 0 ? 0 : Math.round((line.amount / total) * 100),
  }))
}

// How much more than the rent the true cost is, in percent
export function calculateExtraPercent(rent, monthlyTotal) {
  return rent === 0 ? 0 : Math.round(((monthlyTotal - rent) / rent) * 100)
}
