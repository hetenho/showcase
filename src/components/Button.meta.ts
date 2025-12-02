import type { PropsSchema } from '../showcase/adapters/types'

export const propsSchema: PropsSchema = {
  fields: [
    { name: 'label', type: 'text', default: 'Click' },
    { name: 'disabled', type: 'boolean', default: false },
  ],
}


