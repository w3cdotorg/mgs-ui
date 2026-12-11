import { Panel } from '@w3cdotorg/mgs-ui'
import type { Demo } from '../registry'

export const demos: Demo[] = [
  {
    id: 'panel',
    name: 'Panel',
    group: 'Foundations',
    description:
      'The base window of the kit. Square and scanlined in MGS1, chamfered in MGS2, bracketed field-manual frames in MGS3.',
    render: () => (
      <div className="demo-row">
        <Panel title="Equipment" style={{ width: 240 }}>
          Thermal goggles
          <br />
          <span className="mgs-muted">Battery 87%</span>
        </Panel>
        <Panel raised glow compact style={{ width: 200 }}>
          Raised + glow
        </Panel>
        <Panel danger title="Alert" style={{ width: 200 }}>
          Danger frame
        </Panel>
      </div>
    ),
    code: `<Panel title="Equipment">Thermal goggles</Panel>
<Panel raised glow compact>Raised + glow</Panel>
<Panel danger title="Alert">Danger frame</Panel>`,
  },
]
