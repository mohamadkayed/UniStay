// Reminds owners whose live listings were not confirmed in 30 days. Run with:
//   node scripts/sendAvailabilityReminders.js
// For the demo it is run by hand. In production a scheduler (cron) would run it once a day, for example:
//   0 9 * * *  cd /srv/unistay/server && node scripts/sendAvailabilityReminders.js
import { connectDB } from '../src/config/db.js'
import { sendAvailabilityReminders } from '../src/services/availabilityReminders.service.js'

async function run() {
  await connectDB()
  const { ownersNotified, listings } = await sendAvailabilityReminders()
  console.log(`${listings} listing(s) need confirming. Reminders sent to ${ownersNotified} owner(s).`)
}

run()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(`Could not send the reminders: ${error.message}`)
    process.exit(1)
  })
