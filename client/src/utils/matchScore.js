import { t } from './i18n'
// Both students need these answers before they can be compared
export function isRoommateProfileReady(roommateProfile) {
  if (!roommateProfile?.lookingForRoommate) return false
  const { budget, sleepSchedule, cleanliness, studyHabits } = roommateProfile
  return Boolean(budget && sleepSchedule && cleanliness && studyHabits)
}

// Compatibility from 0 to 100 between my roommate profile and another student's.
// The points add up to 100. Rules go from the biggest to the smallest, so the first matches are the strongest.
// Returns { score, matches: ['Similar budget', ...], differences: ['Different study habits', ...] }
export function calculateMatchScore(mine, other) {
  const matches = []
  const differences = []
  let score = 0

  // Budget, 25 points: roommates split the rent, so they must afford the same kind of home
  const budgetGap = Math.abs(mine.budget - other.budget)
  if (budgetGap <= 50) {
    score += 25
    matches.push(t('Similar budget'))
  } else if (budgetGap <= 100) {
    score += 15
    matches.push(t('Close budget'))
  } else if (budgetGap <= 200) {
    score += 5
    differences.push(t('Budgets are ${0} apart', [budgetGap]))
  } else {
    differences.push(t('Budgets are ${0} apart', [budgetGap]))
  }

  // Sleep schedule, 20 points: sharing a room is hard when one sleeps while the other is awake.
  // A flexible student can adapt, so that gets half the points.
  if (mine.sleepSchedule === other.sleepSchedule) {
    score += 20
    matches.push(t('Same sleep schedule'))
  } else if (mine.sleepSchedule === 'flexible' || other.sleepSchedule === 'flexible') {
    score += 10
    matches.push(t('Flexible sleep schedule'))
  } else {
    differences.push(t('Different sleep schedules'))
  }

  // Cleanliness, 20 points: a common reason for fights. It is rated 1 to 5, so closer ratings get more points.
  const cleanlinessGap = Math.abs(mine.cleanliness - other.cleanliness)
  if (cleanlinessGap === 0) {
    score += 20
    matches.push(t('Same cleanliness'))
  } else if (cleanlinessGap === 1) {
    score += 12
    matches.push(t('Similar cleanliness'))
  } else if (cleanlinessGap === 2) {
    score += 5
    differences.push(t('Different cleanliness'))
  } else {
    differences.push(t('Very different cleanliness'))
  }

  // Smoking, 15 points: all or nothing, because it affects the health of the other student
  if (mine.smoking === other.smoking) {
    score += 15
    matches.push(mine.smoking ? t('Both smoke') : t('Both non-smokers'))
  } else {
    differences.push(t('Only one of you smokes'))
  }

  // Guests, 10 points: matters less, because students can agree on rules for visits
  if (mine.guests === other.guests) {
    score += 10
    matches.push(mine.guests ? t('Both fine with guests') : t('Both prefer no guests'))
  } else {
    differences.push(t('Different views on guests'))
  }

  // Study habits, 10 points: matters less, because a student can also study at the library
  if (mine.studyHabits === other.studyHabits) {
    score += 10
    matches.push(t('Same study habits'))
  } else {
    differences.push(t('Different study habits'))
  }

  return { score, matches, differences }
}
