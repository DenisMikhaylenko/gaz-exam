import { dateKeyInTimeZone } from './ppeNotifications.js'

const MAX_WAIT_MS = 20 * 60 * 1000

// cron-job.org запускает СИЗ около 08:00. Осмотры ждут 08:15 в отдельном job.
// Поздний резервный запуск отправляет сразу; тесты и preview вообще не ждут.
export async function waitForTpInspectionTime({
  dateKey, delivery, now = () => new Date(),
  sleep = ms => new Promise(resolve => setTimeout(resolve, ms)), logger = console,
}) {
  if (delivery !== 'scheduled') return true
  const started = now()
  if (dateKeyInTimeZone(started, 'Asia/Yekaterinburg') !== dateKey) return false
  const delay = Date.parse(`${dateKey}T08:15:00+05:00`) - started.getTime()
  if (delay > MAX_WAIT_MS) return false
  if (delay > 0) {
    logger.info?.(`Waiting ${Math.ceil(delay / 1000)} seconds until 08:15 Asia/Yekaterinburg.`)
    await sleep(delay)
  }
  const finished = now()
  return dateKeyInTimeZone(finished, 'Asia/Yekaterinburg') === dateKey
    && finished.getTime() >= Date.parse(`${dateKey}T08:15:00+05:00`)
}
