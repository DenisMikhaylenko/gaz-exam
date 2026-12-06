import { tpInspectionPlan } from './tpInspectionSchedule.js'
import { tpInspectionMessage, tpInspectionRunKey } from './tpInspectionNotifications.js'
import { runOvb1Reminder, validateOvb1ReminderOptions } from './runOvb1Reminder.js'

export async function runTpInspectionReminder({
  dateKey, delivery = 'preview', department = 'ovb1', employeeId = '', ...options
} = {}) {
  validateOvb1ReminderOptions({ delivery, department, employeeId })
  const plan = tpInspectionPlan(dateKey)
  if (!plan.substations.length) return {
    status: 'skipped', department, delivery, dateKey, substations: [],
    reason: plan.supported ? 'no-inspections-today' : 'schedule-year-not-configured',
  }
  const result = await runOvb1Reminder({
    ...options, dateKey, delivery, department, employeeId,
    kind: 'tp-inspection', runKey: tpInspectionRunKey(dateKey), message: tpInspectionMessage(dateKey),
  })
  return { ...result, substations: plan.substations }
}
