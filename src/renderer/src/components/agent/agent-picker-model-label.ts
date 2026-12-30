/** Pull a leading or trailing Free mark off a model name so the list can keep that mark on screen. */
export function splitFreeModelLabel(label: string): { name: string; free: boolean } {
  const leading = /(?:^|(?<=\/ ))free\s*[·•]\s+/i.exec(label)
  if (leading?.index !== undefined) {
    const name = `${label.slice(0, leading.index)}${label.slice(leading.index + leading[0].length)}`
      .replace(/\s{2,}/g, ' ')
      .trim()
    return { name: name || label, free: true }
  }
  const trailing = /\s+[·•]\s+free$/i.exec(label) ?? /\s+free$/i.exec(label)
  if (trailing?.index !== undefined) {
    const name = label.slice(0, trailing.index).trim()
    return { name: name || label, free: true }
  }
  return { name: label, free: false }
}
