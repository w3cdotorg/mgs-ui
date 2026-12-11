import generated from '../generated/props.json'
import type { Demo } from '../registry'

export interface PropDoc {
  name: string
  type: string
  optional: boolean
  default?: string
  description?: string
}
export interface ComponentDoc {
  file: string
  description?: string
  props: PropDoc[]
}

const components = (generated as { components: Record<string, ComponentDoc> }).components

/**
 * Components documented on a demo page: every capitalised JSX tag used in the
 * demo's code snippet, plus the demo name itself ("Button Group" -> ButtonGroup).
 */
export function componentsForDemo(demo: Demo): Array<{ name: string; doc: ComponentDoc }> {
  const names: string[] = []
  const add = (name: string) => {
    if (components[name] && !names.includes(name)) names.push(name)
  }
  for (const part of demo.name.split(/[&/,]/)) add(part.replace(/[^A-Za-z0-9]/g, ''))
  add(demo.name.replace(/[^A-Za-z0-9]/g, ''))
  for (const match of demo.code.matchAll(/<([A-Z][A-Za-z0-9]*)/g)) add(match[1])
  return names.map((name) => ({ name, doc: components[name] }))
}
