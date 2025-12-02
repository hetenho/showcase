export async function isAvailable(moduleName: string): Promise<boolean> {
  try {
    // Dynamic import to check install presence
    await import(moduleName as any)
    return true
  } catch {
    return false
  }
}


