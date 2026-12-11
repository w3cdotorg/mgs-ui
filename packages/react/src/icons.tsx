import * as React from 'react'

/**
 * Original, generic line icons for equipment slots. Simple geometric drawings
 * using currentColor; not traced from any game asset.
 */
export interface MgsIconProps extends React.SVGProps<SVGSVGElement> {
  size?: number
}

function makeIcon(name: string, paths: React.ReactNode) {
  const Icon = ({ size = 32, ...rest }: MgsIconProps) => (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {paths}
    </svg>
  )
  Icon.displayName = `MgsIcons.${name}`
  return Icon
}

export const MgsIcons = {
  /** Field ration: a sealed rectangular pack with a tear strip. */
  Ration: makeIcon(
    'Ration',
    <>
      <rect x="5" y="9" width="22" height="15" />
      <path d="M5 13h22M9 17h8M9 20h5" />
      <path d="M22 17l3 3" />
    </>,
  ),
  /** Cardboard box: isometric carton with flaps. */
  Box: makeIcon(
    'Box',
    <>
      <path d="M4 11l12-5 12 5v12l-12 5-12-5z" />
      <path d="M4 11l12 5 12-5M16 16v12" />
      <path d="M10 8.5l12 5" />
    </>,
  ),
  /** Access keycard with chip and level digit stripe. */
  Keycard: makeIcon(
    'Keycard',
    <>
      <rect x="4" y="8" width="24" height="16" />
      <rect x="7" y="12" width="6" height="5" />
      <path d="M16 13h9M16 17h6M7 21h18" />
    </>,
  ),
  /** Binoculars: two barrels with a bridge. */
  Binoculars: makeIcon(
    'Binoculars',
    <>
      <circle cx="9" cy="21" r="5" />
      <circle cx="23" cy="21" r="5" />
      <path d="M6 16l2-8h4l1 9M26 16l-2-8h-4l-1 9M13 17h6" />
    </>,
  ),
  /** Thermal goggles: strap with twin lenses. */
  Goggles: makeIcon(
    'Goggles',
    <>
      <path d="M3 16h4M25 16h4" />
      <rect x="7" y="11" width="18" height="10" />
      <circle cx="12" cy="16" r="3" />
      <circle cx="20" cy="16" r="3" />
    </>,
  ),
  /** Cigarette pack: generic carton with protruding sticks. */
  Pack: makeIcon(
    'Pack',
    <>
      <rect x="8" y="10" width="16" height="18" />
      <path d="M8 15h16" />
      <path d="M12 10V5M15 10V6M18 10V5" />
    </>,
  ),
  /** Generic sidearm silhouette (blocky, schematic). */
  Pistol: makeIcon(
    'Pistol',
    <>
      <path d="M4 10h22v5H14l-2 9H7l2-9H4z" />
      <path d="M14 15l1 3h3" />
    </>,
  ),
  /** Empty slot marker. */
  None: makeIcon(
    'None',
    <>
      <rect x="6" y="6" width="20" height="20" strokeDasharray="3 3" />
      <path d="M11 11l10 10M21 11L11 21" />
    </>,
  ),
}

export type MgsIconName = keyof typeof MgsIcons
