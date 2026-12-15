// Production builds expose this live binding to beautiful-mermaid. The dev
// server keeps the original static ELK import and never registers an asset.
export let ELK: (new () => unknown) | undefined
let layoutAsset: string | undefined
let pending: Promise<void> | undefined

export function setLayoutAsset(url: string) {
  layoutAsset = url
}

async function loadLayout(url: string) {
  const response = await fetch(url)
  if (!response.ok || !response.body) throw new Error('Unable to load ELK')
  const source = response.body.pipeThrough(new DecompressionStream('gzip'))
  const blob = await new Response(source, { headers: { 'Content-Type': 'text/javascript' } }).blob()
  const moduleUrl = URL.createObjectURL(blob)
  try {
    const module = await import(/* @vite-ignore */ moduleUrl)
    if (typeof module.default !== 'function') throw new Error('Invalid ELK module')
    ELK = module.default
  } finally {
    URL.revokeObjectURL(moduleUrl)
  }
}

// Sequence and XY charts lay themselves out. Known fallback formats also
// bypass ELK. Keep ambiguous headers on the full path for compatibility.
const withoutLayout = /^\s*(?:sequenceDiagram\s*(?:[;\n]|$)|xychart\b|pie\b|gantt\b)/i

export function prepareMermaidLayout(chart: string) {
  if (!layoutAsset || ELK || withoutLayout.test(chart)) return
  // The renderer constructs ELK synchronously. Share the first load across
  // charts and allow another attempt if the local asset failed to load.
  return pending ??= loadLayout(layoutAsset).finally(() => { pending = undefined })
}
