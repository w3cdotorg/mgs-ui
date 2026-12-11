import type { Demo } from '../registry'
import { demos as core } from './core'
import { demos as a } from './a'
import { demos as b } from './b'
import { demos as c } from './c'
import { demos as d } from './d'

export const allDemos: Demo[] = [...core, ...a, ...b, ...c, ...d]
