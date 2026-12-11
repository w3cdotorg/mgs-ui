import * as React from 'react'
import {
  Button,
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Breadcrumb,
  Calendar,
  Chart,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  DataTable,
  type DataTableColumn,
  DatePicker,
  LifeBar,
  Pagination,
  Progress,
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  ScrollArea,
  Tab,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsList,
  TabsPanel,
} from '@w3cdotorg/mgs-ui'
import type { Demo } from '../registry'

interface Operative {
  callsign: string
  role: string
  sector: string
  readiness: number
  status: 'Active' | 'Standby' | 'MIA'
}

const ROSTER: Operative[] = [
  { callsign: 'Kestrel', role: 'Recon', sector: 'North ridge', readiness: 92, status: 'Active' },
  { callsign: 'Marlin', role: 'Comms', sector: 'Relay tower', readiness: 78, status: 'Standby' },
  { callsign: 'Basalt', role: 'Demolition', sector: 'Cargo dock', readiness: 64, status: 'Active' },
  { callsign: 'Juniper', role: 'Medic', sector: 'Field camp', readiness: 88, status: 'Standby' },
  { callsign: 'Wren', role: 'Pilot', sector: 'Helipad B', readiness: 41, status: 'MIA' },
]

const ROSTER_COLUMNS: DataTableColumn<Operative>[] = [
  { key: 'callsign', header: 'Callsign', sortable: true },
  { key: 'role', header: 'Role', sortable: true },
  { key: 'sector', header: 'Sector' },
  { key: 'readiness', header: 'Ready', sortable: true, align: 'right', cell: (r) => `${r.readiness}%` },
  { key: 'status', header: 'Status', sortable: true },
]

function LifeBarDemo() {
  const [life, setLife] = React.useState(72)
  return (
    <div className="demo-col" style={{ width: 360 }}>
      <LifeBar value={life} showValue />
      <LifeBar variant="o2" value={58} />
      <LifeBar variant="stamina" value={85} label="Stamina" />
      <LifeBar value={18} label="Life" showValue />
      <div className="demo-row">
        <Button onClick={() => setLife((v) => Math.max(0, v - 15))}>Take hit</Button>
        <Button onClick={() => setLife(100)}>Use ration</Button>
      </div>
    </div>
  )
}

function PaginationDemo() {
  const [page, setPage] = React.useState(4)
  return <Pagination page={page} pageCount={12} onPageChange={setPage} />
}

function DataTableDemo() {
  const [selected, setSelected] = React.useState<string[]>(['Kestrel'])
  return (
    <div className="demo-col" style={{ width: '100%' }}>
      <DataTable
        caption="Unit roster"
        columns={ROSTER_COLUMNS}
        rows={ROSTER}
        getRowId={(r) => r.callsign}
        defaultSort={{ key: 'readiness', direction: 'desc' }}
        selectable
        selected={selected}
        onSelectedChange={setSelected}
      />
      <span className="mgs-muted">Selected: {selected.join(', ') || 'none'}</span>
    </div>
  )
}

function DatePickerDemo() {
  const [date, setDate] = React.useState<Date | null>(null)
  return (
    <div className="demo-col">
      <DatePicker value={date} onValueChange={setDate} placeholder="Insertion date" aria-label="Insertion date" />
      <span className="mgs-muted">{date ? date.toDateString() : 'No date selected'}</span>
    </div>
  )
}

export const demos: Demo[] = [
  {
    id: 'life-bar',
    name: 'Life Bar',
    group: 'Tactical',
    description:
      'The HUD gauge. LIFE turns red and pulses under 25%, with a fading ghost showing the damage just taken. O2 and STAMINA variants share the same frame.',
    render: () => <LifeBarDemo />,
    code: `<LifeBar value={72} showValue />
<LifeBar variant="o2" value={58} />
<LifeBar variant="stamina" value={85} />`,
  },
  {
    id: 'progress',
    name: 'Progress',
    group: 'Feedback',
    description: 'Smooth or segmented HUD bars, determinate or indeterminate, with accent, warning and danger tones.',
    render: () => (
      <div className="demo-col" style={{ width: 360 }}>
        <Progress value={64} label="Uploading intel" showValue />
        <Progress value={7} max={10} segments={10} label="Battery" tone="warning" showValue />
        <Progress segments={12} label="Decrypting" tone="success" />
        <Progress label="Signal search" size="sm" />
      </div>
    ),
    code: `<Progress value={64} label="Uploading intel" showValue />
<Progress value={7} max={10} segments={10} tone="warning" label="Battery" />
<Progress segments={12} label="Decrypting" />  {/* indeterminate */}`,
  },
  {
    id: 'tabs',
    name: 'Tabs',
    group: 'Navigation',
    description: 'Menu tabs with roving focus: arrow keys move and activate, Home/End jump to the ends.',
    render: () => (
      <Tabs defaultValue="weapons" style={{ width: '100%', maxWidth: 520 }}>
        <TabsList>
          <Tab value="weapons">Weapons</Tab>
          <Tab value="items">Items</Tab>
          <Tab value="intel">Intel</Tab>
          <Tab value="locked" disabled>
            Locked
          </Tab>
        </TabsList>
        <TabsPanel value="weapons">Suppressed sidearm · 2 magazines · 1 smoke charge.</TabsPanel>
        <TabsPanel value="items">Field ration ×3 · Thermal visor · Cardboard crate.</TabsPanel>
        <TabsPanel value="intel">Patrol rotates every 90 seconds. East gate camera is offline.</TabsPanel>
      </Tabs>
    ),
    code: `<Tabs defaultValue="weapons">
  <TabsList>
    <Tab value="weapons">Weapons</Tab>
    <Tab value="items">Items</Tab>
  </TabsList>
  <TabsPanel value="weapons">…</TabsPanel>
  <TabsPanel value="items">…</TabsPanel>
</Tabs>`,
  },
  {
    id: 'accordion',
    name: 'Accordion',
    group: 'Navigation',
    description:
      'Stacked briefing files. Single (collapsible) or multiple open items, arrow keys move between headers.',
    render: () => (
      <Accordion type="single" defaultValue="objective" style={{ width: '100%', maxWidth: 520 }}>
        <AccordionItem value="objective">
          <AccordionTrigger>Primary objective</AccordionTrigger>
          <AccordionContent>Reach the relay tower undetected and restore the uplink.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="secondary">
          <AccordionTrigger>Secondary objective</AccordionTrigger>
          <AccordionContent>Recover the supply manifest from the cargo dock office.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="extraction">
          <AccordionTrigger>Extraction</AccordionTrigger>
          <AccordionContent>Helipad B at 04:00. Signal with a green flare.</AccordionContent>
        </AccordionItem>
      </Accordion>
    ),
    code: `<Accordion type="single" defaultValue="objective">
  <AccordionItem value="objective">
    <AccordionTrigger>Primary objective</AccordionTrigger>
    <AccordionContent>…</AccordionContent>
  </AccordionItem>
</Accordion>`,
  },
  {
    id: 'collapsible',
    name: 'Collapsible',
    group: 'Navigation',
    description: 'A single disclosure section.',
    render: () => (
      <Collapsible style={{ maxWidth: 420 }}>
        <CollapsibleTrigger>Show radio log</CollapsibleTrigger>
        <CollapsibleContent>
          02:14 — Patrol passed checkpoint 3.
          <br />
          02:16 — Relay tower lights went dark.
        </CollapsibleContent>
      </Collapsible>
    ),
    code: `<Collapsible>
  <CollapsibleTrigger>Show radio log</CollapsibleTrigger>
  <CollapsibleContent>…</CollapsibleContent>
</Collapsible>`,
  },
  {
    id: 'breadcrumb',
    name: 'Breadcrumb',
    group: 'Navigation',
    description: 'Location trail; the last item is the current page.',
    render: () => (
      <Breadcrumb
        items={[
          { label: 'Base', href: '#breadcrumb' },
          { label: 'Hangar', href: '#breadcrumb' },
          { label: 'Level B2', href: '#breadcrumb' },
          { label: 'Storage' },
        ]}
      />
    ),
    code: `<Breadcrumb items={[
  { label: 'Base', href: '/' },
  { label: 'Hangar', href: '/hangar' },
  { label: 'Storage' },
]} />`,
  },
  {
    id: 'pagination',
    name: 'Pagination',
    group: 'Navigation',
    description: 'Zero-padded page selector with gaps for long ranges.',
    render: () => <PaginationDemo />,
    code: `const [page, setPage] = useState(4)
<Pagination page={page} pageCount={12} onPageChange={setPage} />`,
  },
  {
    id: 'table',
    name: 'Table',
    group: 'Data',
    description: 'Plain semantic table primitives.',
    render: () => (
      <div style={{ width: '100%', maxWidth: 520 }}>
        <Table compact striped>
          <TableCaption>Supply inventory</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>Item</TableHead>
              <TableHead>Qty</TableHead>
              <TableHead>Weight</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell>Field ration</TableCell>
              <TableCell>3</TableCell>
              <TableCell>0.6 kg</TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Smoke charge</TableCell>
              <TableCell>2</TableCell>
              <TableCell>0.4 kg</TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Rope (20 m)</TableCell>
              <TableCell>1</TableCell>
              <TableCell>1.8 kg</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    ),
    code: `<Table compact striped>
  <TableCaption>Supply inventory</TableCaption>
  <TableHeader><TableRow><TableHead>Item</TableHead>…</TableRow></TableHeader>
  <TableBody><TableRow><TableCell>Field ration</TableCell>…</TableRow></TableBody>
</Table>`,
  },
  {
    id: 'data-table',
    name: 'Data Table',
    group: 'Data',
    description: 'Column definitions, sortable headers (aria-sort) and row selection.',
    render: () => <DataTableDemo />,
    code: `<DataTable
  columns={[
    { key: 'callsign', header: 'Callsign', sortable: true },
    { key: 'readiness', header: 'Ready', sortable: true, cell: (r) => r.readiness + '%' },
  ]}
  rows={roster}
  getRowId={(r) => r.callsign}
  selectable
/>`,
  },
  {
    id: 'chart',
    name: 'Chart',
    group: 'Data',
    description:
      'Dependency-free SVG charts in theme colours: bar, line and sparkline, with a hidden data table for screen readers.',
    render: () => (
      <div className="demo-col" style={{ width: '100%', maxWidth: 620 }}>
        <Chart
          type="bar"
          title="Patrol sightings per sector"
          labels={['North', 'East', 'Dock', 'Tower', 'Camp']}
          series={[
            { name: 'Day', values: [4, 7, 3, 9, 2] },
            { name: 'Night', values: [2, 5, 6, 4, 1] },
          ]}
        />
        <Chart
          type="line"
          title="Signal strength over time"
          labels={['00', '04', '08', '12', '16', '20']}
          series={[{ name: 'Signal', values: [32, 48, 41, 76, 64, 88] }]}
          format={(v) => `${v}%`}
        />
        <span>
          Noise level{' '}
          <Chart type="sparkline" title="Noise level" series={[{ name: 'Noise', values: [3, 5, 2, 8, 6, 9, 4, 7] }]} />
        </span>
      </div>
    ),
    code: `<Chart type="bar" title="Patrol sightings" labels={['North', 'East']}
  series={[{ name: 'Day', values: [4, 7] }, { name: 'Night', values: [2, 5] }]} />
<Chart type="line" title="Signal" labels={…} series={[{ name: 'Signal', values: […] }]} />
<Chart type="sparkline" title="Noise" series={[{ name: 'Noise', values: […] }]} />`,
  },
  {
    id: 'calendar',
    name: 'Calendar',
    group: 'Data',
    description: 'Month grid with arrow-key navigation, PageUp/PageDown for months and min/max bounds.',
    render: () => <Calendar defaultSelected={new Date()} />,
    code: `<Calendar selected={date} onSelect={setDate} min={new Date()} />`,
  },
  {
    id: 'date-picker',
    name: 'Date Picker',
    group: 'Data',
    description: 'A trigger button opening the Calendar in a popover. Escape or a click outside closes it.',
    render: () => <DatePickerDemo />,
    code: `<DatePicker value={date} onValueChange={setDate} placeholder="Insertion date" />`,
  },
  {
    id: 'resizable',
    name: 'Resizable',
    group: 'Data',
    description: 'Split panes. Drag the handle, or focus it and use the arrow keys (Shift for bigger steps).',
    render: () => (
      <ResizablePanelGroup direction="horizontal" style={{ height: 180, maxWidth: 620 }}>
        <ResizablePanel defaultSize={35} minSize={20}>
          <div style={{ padding: 12 }}>
            <div className="mgs-label">Map</div>
            Sector grid
          </div>
        </ResizablePanel>
        <ResizableHandle />
        <ResizablePanel>
          <ResizablePanelGroup direction="vertical" style={{ height: '100%', border: 0 }}>
            <ResizablePanel defaultSize={60}>
              <div style={{ padding: 12 }}>
                <div className="mgs-label">Feed</div>
                Camera 04
              </div>
            </ResizablePanel>
            <ResizableHandle />
            <ResizablePanel>
              <div style={{ padding: 12 }}>
                <div className="mgs-label">Log</div>
                All quiet
              </div>
            </ResizablePanel>
          </ResizablePanelGroup>
        </ResizablePanel>
      </ResizablePanelGroup>
    ),
    code: `<ResizablePanelGroup direction="horizontal">
  <ResizablePanel defaultSize={35} minSize={20}>Map</ResizablePanel>
  <ResizableHandle />
  <ResizablePanel>Feed</ResizablePanel>
</ResizablePanelGroup>`,
  },
  {
    id: 'scroll-area',
    name: 'Scroll Area',
    group: 'Data',
    description: 'Themed scroll viewport, keyboard focusable.',
    render: () => (
      <ScrollArea maxHeight={160} label="Transmission log" style={{ maxWidth: 420 }}>
        {Array.from({ length: 20 }, (_, i) => (
          <div key={i} className="mgs-mono">
            {String(i + 1).padStart(2, '0')}:00 — Checkpoint {((i * 7) % 9) + 1} clear
          </div>
        ))}
      </ScrollArea>
    ),
    code: `<ScrollArea maxHeight={160} label="Transmission log">…</ScrollArea>`,
  },
]
