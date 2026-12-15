const keycaps: Record<string, string> = {
  cmd: 'Cmd',
  meta: 'Cmd',
  command: 'Cmd',
  ctrl: 'Ctrl',
  control: 'Ctrl',
  alt: 'Alt',
  shift: 'Shift',
  arrowup: '↑',
  arrowdown: '↓',
  arrowleft: '←',
  arrowright: '→',
  escape: 'Esc',
  backspace: '⌫',
  delete: '⌦',
  enter: '↵',
  tab: '⇥',
  home: 'Home',
  end: 'End',
  pageup: 'Page Up',
  pagedown: 'Page Down',
}

// Localize the display only. The matcher and saved configurations use raw keys.
export function formatShortcutKeys(combinations: string[], t: (key: string) => string) {
  function keyLabel(key: string) {
    const code = key.toLowerCase()
    if (code === 'space' || code === 'spacebar') return t('shortcuts.space')
    return keycaps[code] ?? key.toUpperCase()
  }
  return combinations.map(combo => {
    if (combo === ' ') return t('shortcuts.space')
    // Keep double presses separated by a space and a literal trailing + intact.
    return combo.replace(/[^+\s]+/g, keyLabel).replace(/\+(?=.)/g, ' + ')
  }).join(' / ')
}
