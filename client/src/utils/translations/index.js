// The Arabic dictionary: { 'English text': 'النص العربي' }. Split into one file per area so each stays readable.
// A text that is missing here simply shows in English (see t() in utils/i18n.js).
import admin from './admin'
import adminModeration from './adminModeration'
import auth from './auth'
import common from './common'
import dorms from './dorms'
import landing from './landing'
import lists from './lists'
import owner from './owner'
import ownerListing from './ownerListing'
import scores from './scores'
import shared from './shared'
import student from './student'
import studentProfile from './studentProfile'

export const ARABIC = {
  ...common, ...shared, ...lists, ...scores, ...auth, ...dorms, ...landing, ...student, ...studentProfile, ...owner, ...ownerListing, ...admin, ...adminModeration,
}
