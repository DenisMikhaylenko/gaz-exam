import { daysUntilDate } from './ppeNotifications.js'

// График плановых осмотров ТП ОВБ-1 на 2026 год, п. Новозаполярный.
// Пользователь подтвердил 06.12.2026: в 2027 году повторяются те же числа и месяцы.
// РП не включены: на исходной фотографии указаны только ТП.
export const TP_INSPECTION_YEARS = Object.freeze([2026, 2027])
export const TP_INSPECTION_GROUPS = Object.freeze([
  {
    id: 'tp53',
    substations: ['53ТП-1', '53ТП-3', '53ТП-4', '53ТП-5', '53ТП-6', '53ТП-7', '53ТП-11'],
    daysByMonth: [[8,18,28],[7,17,27],[9,19,29],[8,18,28],[8,18,28],[7,17,27],[7,17,27],[6,16,26],[5,15,25],[5,15,25],[4,14,24],[4,14,24]],
  },
  {
    id: 'tp56',
    substations: ['56ТП-1', '56ТП-2', '56ТП-3', '56ТП-4', '56ТП-5', '56ТП-6'],
    daysByMonth: [[9,19,29],[8,18,28],[10,20,30],[9,19,29],[9,19,29],[8,18,28],[8,18,28],[7,17,27],[6,16,26],[6,16,26],[5,15,25],[5,15,25]],
  },
  {
    id: 'tp50',
    substations: ['50ТП-1', '50ТП-5', '50ТП-14', '50ТП-18', '50ТП-19', '50ТП-20', '50ТП-21', '50ТП-22', '50ТП-50'],
    daysByMonth: [[10,20,30],[9,19],[1,11,21,31],[10,20,30],[10,20,30],[9,19,29],[9,19,29],[8,18,28],[7,17,27],[7,17,27],[6,16,26],[6,16,26]],
  },
  {
    id: 'tp58',
    substations: ['58ТП-20', '58ТП-21'],
    daysByMonth: [[1,11,21,31],[10,20],[2,12,22],[1,11,21],[1,11,21,31],[10,20,30],[10,20,30],[9,19,29],[8,18,28],[8,18,28],[7,17,27],[7,17,27]],
    note: 'Одновременно проведите осмотр глубинного заземлителя на ПС-110/10кВ «ГКС».',
  },
].map(group => Object.freeze({
  ...group,
  substations: Object.freeze(group.substations),
  daysByMonth: Object.freeze(group.daysByMonth.map(Object.freeze)),
})))

export function tpInspectionPlan(dateKey) {
  if (daysUntilDate(dateKey, dateKey) !== 0) throw new Error('Дата осмотра должна быть реальной датой YYYY-MM-DD.')
  const [year, month, day] = dateKey.split('-').map(Number)
  const supported = TP_INSPECTION_YEARS.includes(year)
  const groups = supported ? TP_INSPECTION_GROUPS.filter(group => group.daysByMonth[month - 1].includes(day)) : []
  return {
    dateKey, supported,
    groupIds: groups.map(group => group.id),
    substations: groups.flatMap(group => [...group.substations]),
    notes: groups.flatMap(group => group.note ? [group.note] : []),
  }
}
