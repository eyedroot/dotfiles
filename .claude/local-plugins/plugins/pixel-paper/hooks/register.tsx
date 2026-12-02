import type { Register, ThemeColor, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

// Light only, pixel art: stair-step corners, 2 pt pixels, hard drop shadows, a small
// palette of mint paper, forest ink and a butter-yellow user bubble. Body text stays sans for legibility;
// ink on every face is above 10:1; faces are tinted, not pure white, to limit glare.
// surface-0 is a darker mint than surface-1 so the sidebar and the conversation read
// as separate areas.
const { theme, problems } = makeColors({
  label: 'Pixel Paper',
  only: 'light',
  roles: { accent: '#1d6a47', danger: '#a8382b', success: '#2a6f2a', warning: '#7a5200', pro: '#5a3a9a' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#dbe9de',
        'surface-1': '#eef6ef',
        'surface-2': '#f6fbf6',
        'text-primary': '#14281d',
        'text-secondary': '#22392c',
        'text-muted': '#34493d',
      },
    },
  },
})

const INK: ThemeColor = '#14281d'
const PAPER: ThemeColor = '#eef6ef'
const SHADOW_COLOR: ThemeColor = '#14281d40'

// A mint checker ground and two pixel clouds. The composer strip paints surface-1 over the
// scene, so the ground fades to the same color at the bottom.
const SCENE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" shape-rendering="crispEdges">
<defs>
<pattern id="checker" width="32" height="32" patternUnits="userSpaceOnUse">
<rect width="32" height="32" fill="${PAPER}"/>
<rect width="16" height="16" fill="#e6f0e8"/>
<rect x="16" y="16" width="16" height="16" fill="#e6f0e8"/>
</pattern>
<linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0.5" stop-color="${PAPER}" stop-opacity="0"/><stop offset="0.95" stop-color="${PAPER}" stop-opacity="1"/></linearGradient>
</defs>
<rect width="1000" height="600" fill="url(#checker)"/>
<g transform="translate(150 70)" fill="#ffffff">
<rect x="16" y="0" width="48" height="16"/>
<rect x="0" y="16" width="96" height="16"/>
<rect x="16" y="32" width="64" height="8" fill="#cfe0d3"/>
</g>
<g transform="translate(760 130)" fill="#ffffff">
<rect x="16" y="0" width="32" height="16"/>
<rect x="0" y="16" width="64" height="16"/>
<rect x="8" y="32" width="48" height="8" fill="#cfe0d3"/>
</g>
<rect width="1000" height="600" fill="url(#floor)"/>
</svg>`

// A pane with stair-step corners as a nine-slice on a 16-unit grid drawn at 2 pt per
// unit: ink outline, face, a light top-left edge and a dark bottom-right edge.
const pane = (face: ThemeColor, light: ThemeColor, dark: ThemeColor) => ({
  vector: {
    viewBox: 16,
    size: [32, 32] as const,
    slice: 4,
    paths: [
      { d: 'M2 0H14V1H15V2H16V14H15V15H14V16H2V15H1V14H0V2H1V1H2Z', color: INK },
      { d: 'M2 1H14V2H15V14H14V15H2V14H1V2H2Z', color: face },
      { d: 'M2 1H14V2H2Z', color: light },
      { d: 'M1 2H2V14H1Z', color: light },
      { d: 'M2 14H14V15H2Z', color: dark },
      { d: 'M14 2H15V14H14Z', color: dark },
    ],
  },
})

const box = {
  color: INK,
  radius: 0,
  paddingX: 18,
  paddingY: 12,
  borderWidth: 2,
  borderColor: INK,
  shadow: { x: 4, y: 4, blur: 0, color: SHADOW_COLOR },
} as const

// With isPixelCorner false the boxes are plain squares with the same outline and
// shadow, in case the drawn corners are refused.
const look = (isPixelCorner: boolean): ThemeSetArgs => ({
  overrideColorScheme: 'light',
  colors: theme,
  backdrop: { scene: 'pixel-paper', glass: false },
  style: {
    Text: { fontFamily: ['sans'], fontSize: 15, lineHeight: 25, letterSpacing: 0.1, color: INK },
    Heading: { fontFamily: ['mono'], fontWeight: 'bold', color: INK },
    UserMessage: {
      ...box,
      backgroundColor: '#fbe9a8',
      ...(isPixelCorner ? { fill: pane('#fbe9a8', '#fff6cf', '#e3cd7c') } : {}),
    },
    AssistantMessage: {
      ...box,
      backgroundColor: '#f6fbf6',
      ...(isPixelCorner ? { fill: pane('#f6fbf6', '#ffffff', '#d3e3d7') } : {}),
    },
    ToolUse: {
      fontFamily: ['mono'],
      color: INK,
      backgroundColor: '#d9e8dc',
      radius: 0,
      paddingX: 12,
      paddingY: 6,
      borderWidth: 2,
      borderColor: INK,
      shadow: { x: 3, y: 3, blur: 0, color: SHADOW_COLOR },
      ...(isPixelCorner ? { fill: pane('#d9e8dc', '#e9f3ec', '#bfd3c4') } : {}),
    },
  },
})

export const register: Register = on => {
  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Mint checkerboard ground with two small pixel clouds" />
  })

  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }

    // Try the stair-step corners, then plain outlined squares, then a plain ground.
    try {
      const set = await $.theme.set(look(true))

      if (!set.isDrawn) {
        $.ui.status(set.reason)
      }
    } catch (cornerError) {
      $.ui.log(String(cornerError))

      try {
        await $.theme.set(look(false))
      } catch (squareError) {
        $.ui.log(String(squareError))
        await $.theme.set({ overrideColorScheme: 'light', colors: theme, backdrop: { color: PAPER } })
      }
    }

    return next(e)
  })
}
