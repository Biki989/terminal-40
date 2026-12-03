import type { OpeningHours } from "@/data/types";

export type Weekday = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export const WEEKDAYS: Weekday[] = [1, 2, 3, 4, 5, 6, 7];

export const DAY_NAME: Record<Weekday, string> = {
  1: "Monday",
  2: "Tuesday",
  3: "Wednesday",
  4: "Thursday",
  5: "Friday",
  6: "Saturday",
  7: "Sunday",
};

export const DAY_SHORT: Record<Weekday, string> = {
  1: "Mon",
  2: "Tue",
  3: "Wed",
  4: "Thu",
  5: "Fri",
  6: "Sat",
  7: "Sun",
};

/** ISO weekday: 1 = Monday … 7 = Sunday. */
export function isoWeekday(date: Date): Weekday {
  const day = date.getDay();
  return (day === 0 ? 7 : day) as Weekday;
}

function toMinutes(hm: string): number {
  const [h, m] = hm.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
}

export type OpenState = { open: boolean; label: string };

/** Plain-language opening status for an outlet's weekly hours at `now`. */
export function openState(hours: OpeningHours, now: Date): OpenState {
  const day = isoWeekday(now);
  const today = hours.weekday[day];
  const minutes = now.getHours() * 60 + now.getMinutes();
  if (minutes < toMinutes(today.open)) return { open: false, label: `Opens ${today.open} today` };
  if (minutes < toMinutes(today.close)) return { open: true, label: `Open now · closes ${today.close}` };
  const next = (day % 7) + 1 as Weekday;
  return { open: false, label: `Closed · opens ${hours.weekday[next].open} ${DAY_SHORT[next]}` };
}

/** Groups identical consecutive days so a weekly table stays short: "Mon–Fri", "Sat–Sun". */
export function hourGroups(hours: OpeningHours): { days: string; time: string; weekdays: Weekday[] }[] {
  const groups: { days: string; time: string; weekdays: Weekday[] }[] = [];
  for (const day of WEEKDAYS) {
    const h = hours.weekday[day];
    const time = `${h.open}–${h.close}`;
    const last = groups[groups.length - 1];
    if (last && last.time === time) last.weekdays.push(day);
    else groups.push({ days: "", time, weekdays: [day] });
  }
  for (const g of groups) {
    const first = g.weekdays[0];
    const lastDay = g.weekdays[g.weekdays.length - 1];
    g.days = g.weekdays.length === 1 ? DAY_NAME[first] : g.weekdays.length === 2 ? `${DAY_SHORT[first]} & ${DAY_SHORT[lastDay]}` : `${DAY_SHORT[first]}–${DAY_SHORT[lastDay]}`;
  }
  return groups;
}
