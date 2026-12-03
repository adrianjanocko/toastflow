// Holidays win over the four seasons, so their order here is their priority.
export const HOLIDAYS = [
  "newyear",
  "christmas",
  "halloween",
  "valentine",
  "easter",
] as const;
export const SEASONS = ["winter", "spring", "summer", "autumn"] as const;

export type Holiday = (typeof HOLIDAYS)[number];
export type Season = Holiday | (typeof SEASONS)[number];
export type SeasonMode = "auto" | "off" | Season;

const SEASON_MODES: readonly SeasonMode[] = [
  "auto",
  "off",
  ...HOLIDAYS,
  ...SEASONS,
];

type Range = [from: number, to: number];

// Days are written as MMDD; a range may not cross New Year, so split it.
const FIXED_RANGES: Record<Exclude<Season, "easter">, Range[]> = {
  newyear: [
    [12_31, 12_31],
    [1_01, 1_01],
  ],
  christmas: [
    [12_01, 12_30],
    [1_02, 1_06],
  ],
  halloween: [[10_24, 11_01]],
  valentine: [[2_12, 2_14]],
  winter: [
    [12_01, 12_31],
    [1_01, 2_29],
  ],
  spring: [[3_01, 5_31]],
  summer: [[6_01, 8_31]],
  autumn: [[9_01, 11_30]],
};

function toDay(date: Date) {
  return (date.getMonth() + 1) * 100 + date.getDate();
}

// Gregorian Easter Sunday (anonymous algorithm).
function easterSunday(year: number) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

function isEaster(date: Date) {
  const sunday = easterSunday(date.getFullYear());
  const from = new Date(sunday);
  from.setDate(sunday.getDate() - 2);
  const to = new Date(sunday);
  to.setDate(sunday.getDate() + 1);
  const day = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  return day >= from && day <= to;
}

function isIn(season: Season, date: Date) {
  if (season === "easter") {
    return isEaster(date);
  }
  const day = toDay(date);
  return FIXED_RANGES[season].some(([from, to]) => day >= from && day <= to);
}

export function seasonForDate(date: Date): Season {
  const holiday = HOLIDAYS.find((season) => isIn(season, date));
  return holiday ?? SEASONS.find((season) => isIn(season, date)) ?? "winter";
}

export function isHoliday(season: Season): season is Holiday {
  return (HOLIDAYS as readonly string[]).includes(season);
}

export function parseSeasonMode(value: unknown): SeasonMode {
  const mode = String(value ?? "")
    .trim()
    .toLowerCase();
  // "holiday" was the only mode before the others existed.
  if (mode === "holiday") {
    return "christmas";
  }
  return (SEASON_MODES as readonly string[]).includes(mode)
    ? (mode as SeasonMode)
    : "auto";
}

export function resolveSeason(mode: SeasonMode, date: Date): Season | null {
  if (mode === "auto") {
    return seasonForDate(date);
  }
  return mode === "off" ? null : mode;
}
