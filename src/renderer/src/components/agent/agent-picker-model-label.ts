const FREE_ID_SUFFIX = /(?:[:/-]free)$/i

/** Pull a Free mark off a model name (leading `Free ·`, middle `(free)`, trailing `Free`, or `:free` id) so the list keeps a dedicated Free chip visible. */
export function splitFreeModelLabel(
  label: string,
  modelId?: string
): { name: string; free: boolean } {
  const leading = /(?:^|(?<=\/ ))free\s*[·•]\s+/i.exec(label)
  if (leading?.index !== undefined) {
    const name = `${label.slice(0, leading.index)}${label.slice(leading.index + leading[0].length)}`
      .replace(/\s{2,}/g, ' ')
      .trim()
    return { name: name || label, free: true }
  }
  const parenthesized = /\s*\(free\)\s*/i.exec(label)
  if (parenthesized?.index !== undefined) {
    const before = label.slice(0, parenthesized.index).trimEnd()
    const after = label.slice(parenthesized.index + parenthesized[0].length).trimStart()
    const name = [before, after].filter(Boolean).join(' ').replace(/\s{2,}/g, ' ').trim()
    return { name: name || label, free: true }
  }
  const trailing = /\s+[·•]\s+free$/i.exec(label) ?? /\s+free$/i.exec(label)
  if (trailing?.index !== undefined) {
    const name = label.slice(0, trailing.index).trim()
    return { name: name || label, free: true }
  }
  if (modelId && FREE_ID_SUFFIX.test(modelId.trim())) {
    return { name: label, free: true }
  }
  return { name: label, free: false }
}

export function isFreeModel(label: string, modelId?: string): boolean {
  return splitFreeModelLabel(label, modelId).free
}
