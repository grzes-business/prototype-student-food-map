const rules = new Intl.PluralRules("pl-PL")

/** Polish plural: plural(5, "lokal", "lokale", "lokali") → "5 lokali". */
export function plural(n: number, one: string, few: string, many: string): string {
  const form = rules.select(n)
  return `${n} ${form === "one" ? one : form === "few" ? few : many}`
}
