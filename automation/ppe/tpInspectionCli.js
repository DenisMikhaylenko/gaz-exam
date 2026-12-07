import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { cert, deleteApp, initializeApp } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import { getMessaging } from 'firebase-admin/messaging'
import { resolveNotificationDate } from './notificationDate.js'
import { tpInspectionPlan } from './tpInspectionSchedule.js'
import { waitForTpInspectionTime } from './tpInspectionDeliveryTime.js'
import { runTpInspectionReminder } from './runTpInspectionReminder.js'
import { validateOvb1ReminderOptions } from './runOvb1Reminder.js'

const args = process.argv.slice(2)
function option(name) {
  const index = args.indexOf(name)
  return index < 0 ? '' : String(args[index + 1] ?? '').trim()
}
const delivery = option('--mode') || String(process.env.TP_INSPECTION_MODE || 'preview').trim()
const requestedDate = option('--date') || String(process.env.TP_INSPECTION_DATE || '').trim()
const employeeId = option('--employee') || String(process.env.TP_INSPECTION_EMPLOYEE || '').trim()
validateOvb1ReminderOptions({ delivery, department: 'ovb1', employeeId })
const dateKey = resolveNotificationDate({ delivery, requestedDate })
const plan = tpInspectionPlan(dateKey)
if (plan.substations.length && !await waitForTpInspectionTime({ dateKey, delivery })) {
  console.log(JSON.stringify({ status: 'skipped', dateKey, reason: 'outside-inspection-delivery-window' }))
  process.exit(0)
}
let app
try {
  let db, messaging
  // Пустой день и неподтверждённый год не требуют Firebase и не расходуют отметку рассылки.
  if (delivery !== 'preview' && plan.substations.length) {
    const json = String(process.env.FIREBASE_SERVICE_ACCOUNT_JSON || '').trim()
    const file = option('--service-account') || String(process.env.TP_INSPECTION_SERVICE_ACCOUNT_FILE || '').trim()
    if (!json && !file) throw new Error('Не настроен ключ Firebase.')
    const account = JSON.parse(json || await readFile(resolve(file), 'utf8'))
    if (account.project_id !== 'gazenergoexam') throw new Error('Ключ Firebase принадлежит другому проекту.')
    app = initializeApp({ credential: cert(account) }, 'tp-inspections-cli')
    db = getFirestore(app)
    messaging = getMessaging(app)
  }
  const result = await runTpInspectionReminder({
    db, messaging, dateKey, delivery, employeeId,
    source: process.env.GITHUB_ACTIONS === 'true' ? 'github-actions' : 'local-cli',
  })
  console.log(JSON.stringify(result, null, 2))
  if (['partial', 'failed'].includes(result.status)) process.exitCode = 1
} finally {
  if (app) await deleteApp(app)
}
