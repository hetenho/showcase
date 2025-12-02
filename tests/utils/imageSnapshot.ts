import { expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { PNG } from 'pngjs'
import pixelmatch from 'pixelmatch'

const SNAP_DIR = path.resolve(process.cwd(), 'tests', '__image_snapshots__')

export type SnapshotOptions = {
  name?: string
  threshold?: number // percent 0..1
}

export async function expectImageSnapshot(buffer: Buffer | Uint8Array, opts: SnapshotOptions = {}) {
  if (!fs.existsSync(SNAP_DIR)) fs.mkdirSync(SNAP_DIR, { recursive: true })
  const name = opts.name || 'snapshot'
  const filePath = path.join(SNAP_DIR, `${name}.png`)
  const buf = Buffer.from(buffer)

  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, buf)
    expect(true).toBe(true)
    return
  }

  const baseline = PNG.sync.read(fs.readFileSync(filePath))
  const current = PNG.sync.read(buf)
  if (baseline.width !== current.width || baseline.height !== current.height) {
    const altPath = path.join(SNAP_DIR, `${name}.actual.png`)
    fs.writeFileSync(altPath, buf)
    throw new Error(`Snapshot size mismatch for ${name}: baseline ${baseline.width}x${baseline.height} vs current ${current.width}x${current.height}`)
  }
  const diff = new PNG({ width: baseline.width, height: baseline.height })
  const mismatched = pixelmatch(baseline.data, current.data, diff.data, baseline.width, baseline.height, { threshold: 0.1 })
  const total = baseline.width * baseline.height
  const percent = mismatched / total
  const limit = opts.threshold ?? 0.02
  if (percent > limit) {
    fs.writeFileSync(path.join(SNAP_DIR, `${name}.diff.png`), PNG.sync.write(diff))
    fs.writeFileSync(path.join(SNAP_DIR, `${name}.actual.png`), buf)
    throw new Error(`Image diff ${percent.toFixed(4)} exceeds threshold ${limit}`)
  }
  expect(true).toBe(true)
}


