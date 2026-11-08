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
