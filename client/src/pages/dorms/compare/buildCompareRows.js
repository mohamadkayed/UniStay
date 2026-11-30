import { calculateMonthlyTotal } from '../../../utils/calculateCost'
import { AMENITIES, GENDER_POLICIES, ROOM_TYPES } from '../../../utils/constants'
import { getDistanceKm } from '../../../utils/distance'
import { formatDaysAgo } from '../../../utils/formatDate'
import { formatPrice } from '../../../utils/formatPrice'
import { plural, t } from '../../../utils/i18n'

const NO_VALUE = '–'
const HAS_AMENITY = '✓'

function getLabel(list, value) {
  return list.find((item) => item.value === value)?.label || value
}

// A row of plain text, with nothing to highlight
function makeTextRow(label, texts) {
  return { label, cells: texts.map((text) => ({ text, isBest: false })) }
}

// A row of numbers: the best one is highlighted. A missing number is null and can't win.
// If all the numbers are equal, no dorm is better, so nothing is highlighted.
function makeNumberRow(label, numbers, formatNumber, findBest) {
  const realNumbers = numbers.filter((number) => number !== null)
  const best = findBest(...realNumbers)
  const hasWinner = realNumbers.some((number) => number !== best)
  return {
    label,
    cells: numbers.map((number) => ({
      text: number === null ? NO_VALUE : formatNumber(number),
      isBest: hasWinner && number === best,
    })),
  }
}

function makeCostRow(label, amounts) {
  return makeNumberRow(label, amounts, formatPrice, Math.min)
}

// Each dorm has its own list of extra costs, so this collects every name that appears in any of them
function getExtraCostNames(dorms) {
  const names = dorms.flatMap((dorm) => dorm.extraCosts.map((cost) => cost.name))
  return [...new Set(names)]
}

function getExtraCostAmount(dorm, name) {
  const cost = dorm.extraCosts.find((item) => item.name === name)
  return cost ? cost.amount : null
}

function getAvailabilityText(dorm) {
  const confirmed = t('Confirmed {0}', [formatDaysAgo(dorm.lastConfirmedAt)])
  return dorm.availability === 'full' ? t('Full · {0}', [confirmed]) : confirmed
}

// Returns the table rows: [{ label, cells: [{ text, isBest }] }], with one cell per dorm
export function buildCompareRows(dorms, university) {
  const rows = [
    makeCostRow(t('Rent'), dorms.map((dorm) => dorm.rent)),
    ...getExtraCostNames(dorms).map((name) => makeCostRow(t(name), dorms.map((dorm) => getExtraCostAmount(dorm, name)))),
    makeCostRow(t('True monthly total'), dorms.map((dorm) => calculateMonthlyTotal({ rent: dorm.rent, costs: dorm.extraCosts }))),
    makeCostRow(t('Deposit'), dorms.map((dorm) => dorm.deposit)),
  ]

  if (university) {
    rows.push(makeNumberRow(
      t('Distance to {0}', [university.shortName || university.name]),
      dorms.map((dorm) => getDistanceKm(university, dorm.location)),
      (km) => `${km} km`,
      Math.min,
    ))
  }

  rows.push(
    makeTextRow(t('Room type'), dorms.map((dorm) => getLabel(ROOM_TYPES, dorm.roomType))),
    makeTextRow(t('Gender'), dorms.map((dorm) => getLabel(GENDER_POLICIES, dorm.genderPolicy))),
    makeTextRow(t('Capacity'), dorms.map((dorm) => plural(dorm.capacity, '1 student', '{0} students'))),
    ...AMENITIES.map((amenity) => makeTextRow(amenity.label, dorms.map((dorm) => (dorm.amenities.includes(amenity.value) ? HAS_AMENITY : NO_VALUE)))),
    makeNumberRow(t('Average rating'), dorms.map((dorm) => dorm.ratingAvg ?? null), (rating) => `★ ${rating}`, Math.max),
    makeTextRow(t('Availability'), dorms.map(getAvailabilityText)),
  )

  return rows
}
