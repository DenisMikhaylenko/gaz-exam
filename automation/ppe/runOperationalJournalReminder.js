import { operationalJournalMessage, operationalJournalRunKey } from './operationalJournalNotifications.js'
import { runOvb1Reminder } from './runOvb1Reminder.js'

// Сохраняет прежний месячный ключ и содержание напоминания второго числа.
export async function runOperationalJournalReminder({ dateKey, ...options } = {}) {
  return runOvb1Reminder({
    ...options, dateKey, kind: 'operational-journal',
    message: operationalJournalMessage(dateKey), runKey: operationalJournalRunKey(dateKey),
  })
}
