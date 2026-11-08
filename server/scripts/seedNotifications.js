const HOUR_MS = 60 * 60 * 1000

// A few notifications for the demo student. Only types allowed by the current Compass rules.
export async function seedNotifications(db, studentId, stamp) {
  const findDormLink = async (title) => {
    const listing = await db.collection('listings').findOne({ title, isSeed: true })
    return { listing: listing._id, link: `/dorms/${listing._id}` }
  }

  const rows = [
    { type: 'inquiry_reply', title: 'New reply from Rana H.', message: 'Yes, the room is free from February 1.', hoursAgo: 1, isRead: false, ...(await findDormLink('Bliss Street Single Room')) },
    { type: 'roommate_request', title: 'New roommate request', message: 'A student wants to be your roommate.', hoursAgo: 3, isRead: false, listing: null, link: '/student/requests?tab=roommate' },
    { type: 'inquiry_reply', title: 'New reply from Karim S.', message: 'The deposit is refundable at the end of the lease.', hoursAgo: 30, isRead: false, ...(await findDormLink('Makdessi Shared Loft')) },
    { type: 'review_reply', title: 'The owner replied to your review', message: 'Karim S. answered your review of Jbeil Seaside Double.', hoursAgo: 72, isRead: true, ...(await findDormLink('Jbeil Seaside Double')) },
    { type: 'system', title: 'Welcome to UniStay', message: 'Set your preferences to get better recommendations.', hoursAgo: 240, isRead: true, listing: null, link: '/student/profile?tab=housing' },
  ]

  const documents = rows.map(({ hoursAgo, ...row }) => {
    const date = new Date(stamp.createdAt.getTime() - hoursAgo * HOUR_MS)
    return { ...row, user: studentId, isSeed: true, createdAt: date, updatedAt: date }
  })
  await db.collection('notifications').insertMany(documents)
  return documents.length
}
