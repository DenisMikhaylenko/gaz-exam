import { notificationTtlForDate } from "./notificationDate.js";
import { tpInspectionPlan } from "./tpInspectionSchedule.js";

export function tpInspectionRunKey(dateKey) {
  const plan = tpInspectionPlan(dateKey);
  if (!plan.substations.length)
    throw new Error("В этот день осмотры ТП не назначены.");
  return `tp-inspections-${dateKey}`;
}

export function tpInspectionMessage(dateKey) {
  const plan = tpInspectionPlan(dateKey);
  const runKey = tpInspectionRunKey(dateKey);
  const title = "Плановый осмотр ТП";
  const body = [
    `Сегодня по графику: ${plan.substations.join(", ")}.`,
    'Совместно с осмотром 58ТП-20, 21 производить осмотр глубинного заземлителя на ПС-110/10 "ГКС". После осмотра сделайте запись в оперативном журнале.',
  ].join(" ");
  return {
    notification: { title, body },
    data: {
      // Уже поддерживается установленными APK. Отдельный тип не требует нового приложения.
      kind: "operational-journal",
      reminderType: "tp-inspection",
      department: "ovb1",
      date: dateKey,
      title,
      body,
    },
    android: {
      priority: "high",
      collapseKey: runKey,
      ttl: notificationTtlForDate(dateKey, 20 * 60 * 60 * 1000),
      notification: {
        channelId: "app_updates",
        icon: "ic_notification_update",
        color: "#278EE7",
        sound: "default",
        tag: runKey,
      },
    },
  };
}
