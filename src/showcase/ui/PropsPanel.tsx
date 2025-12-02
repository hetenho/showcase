import { useState, useMemo } from 'react'
import type { PropsSchema, PropsSchemaField } from '../adapters/types'

type Props = {
  schema: PropsSchema | null
  values: Record<string, unknown>
  onChange: (next: Record<string, unknown>) => void
}

function inferTypeFromValue(value: unknown): string {
  if (typeof value === 'boolean') return 'boolean'
  if (typeof value === 'number') return 'number'
  if (typeof value === 'string') {
    if (value.startsWith('#') || value.startsWith('rgb')) return 'color'
    return 'text'
  }
  return 'text'
}

export function PropsPanel({ schema, values, onChange }: Props) {
  const [showAdd, setShowAdd] = useState(false)
  const [newPropName, setNewPropName] = useState('')
  const [newPropValue, setNewPropValue] = useState('')

  // Merge schema fields with extended props (props in values but not in schema)
  const allFields = useMemo(() => {
    const schemaFields = schema?.fields ?? []
    const schemaFieldNames = new Set(schemaFields.map((f) => f.name))
    
    // Add extended props from values
    const extendedFields: PropsSchemaField[] = Object.entries(values)
      .filter(([name]) => !schemaFieldNames.has(name))
      .map(([name, value]) => ({
        name,
        type: inferTypeFromValue(value),
        default: value,
      }))
    
    return [...schemaFields, ...extendedFields]
  }, [schema, values])

  function set(name: string, v: unknown) {
    onChange({ ...values, [name]: v })
  }

  function addProp() {
    if (!newPropName.trim()) return
    const inferredType = inferTypeFromValue(newPropValue)
    let parsedValue: unknown = newPropValue
    if (inferredType === 'number') parsedValue = Number(newPropValue)
    else if (inferredType === 'boolean') parsedValue = newPropValue === 'true'
    set(newPropName.trim(), parsedValue)
    setNewPropName('')
    setNewPropValue('')
    setShowAdd(false)
  }

  function removeProp(name: string) {
    const next = { ...values }
    delete next[name]
    onChange(next)
  }

  return (
    <aside style={{ borderLeft: '1px solid #e5e7eb', padding: 12 }}>
      <h3 style={{ margin: '4px 0 12px', fontSize: 14, fontWeight: 600 }}>Props</h3>
      {allFields.length === 0 && !showAdd ? (
        <div style={{ fontSize: 12, opacity: 0.7 }}>No props detected</div>
      ) : (
        <div style={{ display: 'grid', gap: 8 }}>
          {allFields.map((f) => {
            const isExtendedField = !schema?.fields?.some((sf) => sf.name === f.name)
            const val = (values as any)[f.name] ?? f.default ?? ''
            if (f.type === 'boolean') {
              return (
                <div key={f.name} style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 12 }}>
                  <label style={{ display: 'flex', gap: 8, alignItems: 'center', flex: 1 }}>
                    <input
                      type="checkbox"
                      checked={Boolean(val)}
                      onChange={(e) => set(f.name, e.currentTarget.checked)}
                    />
                    {f.name}
                  </label>
                  {isExtendedField && (
                    <button
                      onClick={() => removeProp(f.name)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#ef4444',
                        cursor: 'pointer',
                        fontSize: 12,
                        padding: '2px 4px',
                      }}
                      title="Remove extended prop"
                    >
                      ×
                    </button>
                  )}
                </div>
              )
            }
            if (f.options && Array.isArray(f.options)) {
              return (
                <div key={f.name} style={{ display: 'grid', gap: 4, fontSize: 12 }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <span>{f.name}</span>
                    {isExtendedField && (
                      <button
                        onClick={() => removeProp(f.name)}
                        style={{
                          marginLeft: 'auto',
                          background: 'none',
                          border: 'none',
                          color: '#ef4444',
                          cursor: 'pointer',
                          fontSize: 12,
                          padding: '2px 4px',
                        }}
                        title="Remove extended prop"
                      >
                        ×
                      </button>
                    )}
                  </div>
                  <select
                    value={String(val)}
                    onChange={(e) => set(f.name, e.currentTarget.value)}
                    style={{ padding: '6px 8px', border: '1px solid #e5e7eb', borderRadius: 6 }}
                  >
                    {f.options.map((opt) => (
                      <option key={String(opt)} value={String(opt)}>{String(opt)}</option>
                    ))}
                  </select>
                </div>
              )
            }
            const inputType = f.type === 'number' ? 'number' : f.type === 'color' ? 'color' : 'text'
            return (
              <div key={f.name} style={{ display: 'grid', gap: 4, fontSize: 12 }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span>{f.name}</span>
                  {isExtendedField && (
                    <button
                      onClick={() => removeProp(f.name)}
                      style={{
                        marginLeft: 'auto',
                        background: 'none',
                        border: 'none',
                        color: '#ef4444',
                        cursor: 'pointer',
                        fontSize: 12,
                        padding: '2px 4px',
                      }}
                      title="Remove extended prop"
                    >
                      ×
                    </button>
                  )}
                </div>
                <input
                  type={inputType}
                  value={String(val)}
                  onChange={(e) => {
                    const raw = e.currentTarget.value
                    set(f.name, inputType === 'number' ? Number(raw) : raw)
                  }}
                  style={{ padding: '6px 8px', border: '1px solid #e5e7eb', borderRadius: 6 }}
                />
              </div>
            )
          })}
          {showAdd && (
            <div style={{ display: 'grid', gap: 4, padding: 8, border: '1px solid #e5e7eb', borderRadius: 6, background: '#f9fafb' }}>
              <input
                placeholder="Prop name"
                value={newPropName}
                onChange={(e) => setNewPropName(e.target.value)}
                style={{ padding: '6px 8px', border: '1px solid #e5e7eb', borderRadius: 4, fontSize: 12 }}
              />
              <input
                placeholder="Value"
                value={newPropValue}
                onChange={(e) => setNewPropValue(e.target.value)}
                style={{ padding: '6px 8px', border: '1px solid #e5e7eb', borderRadius: 4, fontSize: 12 }}
              />
              <div style={{ display: 'flex', gap: 4 }}>
                <button
                  onClick={addProp}
                  style={{
                    padding: '4px 8px',
                    background: '#3b82f6',
                    color: 'white',
                    border: 'none',
                    borderRadius: 4,
                    cursor: 'pointer',
                    fontSize: 12,
                  }}
                >
                  Add
                </button>
                <button
                  onClick={() => {
                    setShowAdd(false)
                    setNewPropName('')
                    setNewPropValue('')
                  }}
                  style={{
                    padding: '4px 8px',
                    background: '#e5e7eb',
                    border: 'none',
                    borderRadius: 4,
                    cursor: 'pointer',
                    fontSize: 12,
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
          {!showAdd && (
            <button
              onClick={() => setShowAdd(true)}
              style={{
                padding: '6px 8px',
                background: '#f3f4f6',
                border: '1px dashed #d1d5db',
                borderRadius: 6,
                cursor: 'pointer',
                fontSize: 12,
                color: '#6b7280',
              }}
            >
              + Add Prop
            </button>
          )}
        </div>
      )}
    </aside>
  )
}


