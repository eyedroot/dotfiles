import type { Register, ThemeColor, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

// Light only, pixel-art shapes in the default Claude desktop palette (sampled from a
// screenshot, unverified against its source): white conversation, #ececec sidebar,
// #f1f1f1 cards, near-black ink, terracotta accent and a peach user bubble. Shapes are
// stair-step corners at 2 pt per pixel with hard drop shadows; body text stays sans.
// surface-0 (sidebar) is darker than surface-1 (conversation), as in the default look.
const { theme, problems } = makeColors({
  label: 'Pixel Claude',
  only: 'light',
  roles: { accent: '#b4532a', danger: '#b3261e', success: '#1f6b34', warning: '#8a5a00', pro: '#5a3ea0' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#ececec',
        'surface-1': '#ffffff',
        'surface-2': '#ffffff',
        'text-primary': '#111111',
        'text-secondary': '#2a2a2a',
        'text-muted': '#4a4a4a',
      },
    },
  },
})

const INK: ThemeColor = '#111111'
const WHITE: ThemeColor = '#ffffff'
const SHADOW_COLOR: ThemeColor = '#11111133'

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
  backdrop: { color: WHITE },
  style: {
    Text: { fontFamily: ['sans'], fontSize: 15, lineHeight: 25, letterSpacing: 0.1, color: INK },
    Heading: { fontFamily: ['mono'], fontWeight: 'bold', color: INK },
    UserMessage: {
      ...box,
      backgroundColor: '#f7dacb',
      ...(isPixelCorner ? { fill: pane('#f7dacb', '#fcebe2', '#e6bca6') } : {}),
    },
    AssistantMessage: {
      ...box,
      backgroundColor: '#ffffff',
      ...(isPixelCorner ? { fill: pane('#ffffff', '#ffffff', '#e4e4e4') } : {}),
    },
    ToolUse: {
      fontFamily: ['mono'],
      color: INK,
      backgroundColor: '#f1f1f1',
      radius: 0,
      paddingX: 12,
      paddingY: 6,
      borderWidth: 2,
      borderColor: INK,
      shadow: { x: 3, y: 3, blur: 0, color: SHADOW_COLOR },
      ...(isPixelCorner ? { fill: pane('#f1f1f1', '#fafafa', '#d9d9d9') } : {}),
    },
  },
})

export const register: Register = on => {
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
        await $.theme.set({ overrideColorScheme: 'light', colors: theme, backdrop: { color: WHITE } })
      }
    }

    return next(e)
  })
}
