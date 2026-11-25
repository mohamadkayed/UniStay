import { getListingsCollection } from '../models/listings.model.js'
import { getUsersCollection } from '../models/users.model.js'
import { AppError } from '../utils/AppError.js'
import { toObjectId } from '../utils/objectId.js'
import { sendEmail } from '../utils/sendEmail.js'
import { getUserDetails } from './adminUsers.service.js'
import { logAction } from './log.service.js'
import { notifySafely } from './notification.service.js'

// Marks the listings hidden BECAUSE the owner was suspended. Reactivating shows only these again,
// so a listing the admin hid for another reason (e.g. fake photos) stays hidden.
export const OWNER_SUSPENDED_REASON = 'owner suspended'

// Hides the owner's live listings, or shows them again. Resolves to how many listings changed.
async function setOwnerListingsHidden(ownerId, isHidden, now) {
  const listings = getListingsCollection()
  const result = isHidden
    ? await listings.updateMany(
      { owner: ownerId, status: 'approved', isHidden: { $ne: true } },
      { $set: { isHidden: true, hiddenReason: OWNER_SUSPENDED_REASON, hiddenAt: now, updatedAt: now } },
    )
    : await listings.updateMany(
      { owner: ownerId, isHidden: true, hiddenReason: OWNER_SUSPENDED_REASON },
      { $set: { updatedAt: now }, $unset: { isHidden: '', hiddenReason: '', hiddenAt: '' } },
    )
  return result.modifiedCount
}

// A suspended user can't log in to read a notification, so they also get an email
async function tellUser(user, isSuspended, reason) {
  const title = isSuspended ? 'Your account was suspended' : 'Your account is active again'
  const message = isSuspended
    ? `An admin suspended your UniStay account. Reason: ${reason}`
    : 'An admin reactivated your UniStay account. You can log in and use it again.'
  await notifySafely(user._id, 'system', title, message, '/')
  await sendEmail({ to: user.email, subject: `UniStay: ${title.toLowerCase()}`, text: `Hi ${user.fullName},\n\n${message}` })
}

// status: 'suspended' (reason required, checked in the route rules) or 'active'.
// admin is req.user. Resolves to the user's new details + how many listings were hidden or shown.
export async function setUserStatus(admin, userId, { status, reason }) {
  const users = getUsersCollection()
  const user = await users.findOne({ _id: toObjectId(userId) })
  if (!user) throw new AppError('This user does not exist.', 404)
  // An admin locking themselves out, or admins suspending each other, would leave nobody in charge
  if (user._id.equals(admin._id)) throw new AppError('You cannot change the status of your own account.', 400)
  if (user.role === 'admin') throw new AppError('You cannot suspend or reactivate another admin.', 403)
  if (user.status === status) throw new AppError(status === 'suspended' ? 'This user is already suspended.' : 'This user is already active.', 400)

  const now = new Date()
  const isSuspending = status === 'suspended'
  const update = isSuspending
    ? { $set: { status, suspendedReason: reason.trim(), suspendedAt: now, updatedAt: now } }
    : { $set: { status, updatedAt: now }, $unset: { suspendedReason: '', suspendedAt: '' } }
  await users.updateOne({ _id: user._id }, update)

  const changedListings = user.role === 'owner' ? await setOwnerListingsHidden(user._id, isSuspending, now) : 0

  await tellUser(user, isSuspending, reason)
  await logAction(admin._id, isSuspending ? 'user_suspended' : 'user_reactivated', 'user', user._id, {
    name: user.fullName,
    ...(isSuspending && { reason: reason.trim() }),
    ...(changedListings > 0 && { listings: changedListings }),
  })

  return { user: await getUserDetails(String(user._id)), changedListings }
}
