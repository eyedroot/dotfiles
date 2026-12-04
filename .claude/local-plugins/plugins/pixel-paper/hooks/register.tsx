import type { Register, ThemeColor, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

// Light only, pixel-art shapes on a cool neutral grey with the Claude Code clay orange as
// the single accent, plus small pixel mascots in the margins. The ground is off-white to
// cut glare: luminance about 0.86 against 1.00 for white, and the assistant bubble is a
// pale yellow paper tone of about the same luminance. Body text stays above 10:1 on every
// surface (computed 2026-12-04). Shapes are stair-step corners at 2 pt per pixel with hard
// drop shadows; body text stays sans. surface-0 (sidebar) is a blue-grey about 1.4:1
// darker than surface-1 (conversation) so the two areas read as separate. The clay
// orange (#d97757) is the mascot's orange, unverified against Claude Code's own source.
const CLAY = '#d97757'

const { theme, problems } = makeColors({
  label: 'Pixel Clay',
  only: 'light',
  roles: { accent: CLAY, danger: '#b42334', success: '#15803d', warning: '#8a5a00', pro: '#6d3fc4' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#bccade',
        'surface-1': '#eeeff2',
        'surface-2': '#f8f8fa',
        'text-primary': '#171a21',
        'text-secondary': '#2c313c',
        'text-muted': '#46505f',
      },
    },
  },
})

const INK: ThemeColor = '#171a21'
const GROUND: ThemeColor = '#eeeff2'
const SHADOW_COLOR: ThemeColor = '#171a2126'

// One 48 by 31 pixel mascot with a soft ground shadow, placed by its top-left corner.
const clawd = (x: number, y: number, scale: number) => `<g transform="translate(${x} ${y}) scale(${scale})">
<ellipse cx="24" cy="36" rx="22" ry="3.5" fill="${INK}" fill-opacity="0.12"/>
<rect x="0" y="6" width="5" height="12" fill="${CLAY}"/>
<rect x="43" y="6" width="5" height="12" fill="${CLAY}"/>
<rect x="5" y="0" width="38" height="22" fill="${CLAY}"/>
<rect x="13" y="7" width="4" height="7" fill="${INK}"/>
<rect x="31" y="7" width="4" height="7" fill="${INK}"/>
<rect x="8" y="22" width="4" height="9" fill="${CLAY}"/>
<rect x="16" y="22" width="4" height="9" fill="${CLAY}"/>
<rect x="28" y="22" width="4" height="9" fill="${CLAY}"/>
<rect x="36" y="22" width="4" height="9" fill="${CLAY}"/>
</g>`

// A small plus-shaped sparkle made of three pixel squares.
const sparkle = (x: number, y: number) => `<g fill="${CLAY}" fill-opacity="0.7">
<rect x="${x + 4}" y="${y}" width="4" height="4"/>
<rect x="${x}" y="${y + 4}" width="12" height="4"/>
<rect x="${x + 4}" y="${y + 8}" width="4" height="4"/>
</g>`

// The ground repeats surface-1 so the opaque composer strip over the lower scene shows
// no edge. Mascots stay in the upper two thirds and in the side margins, away from the
// words and the message box. Most sit along the right edge because the sidebar covers
// the left one. Still, with no animation.
const SCENE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" shape-rendering="crispEdges">
<rect width="1000" height="600" fill="${GROUND}"/>
${clawd(912, 34, 1)}
${sparkle(868, 40)}
${clawd(936, 132, 0.5)}
${clawd(920, 214, 0.8)}
${sparkle(884, 226)}
${clawd(931, 318, 0.6)}
${clawd(938, 392, 0.45)}
${clawd(58, 52, 0.45)}
${clawd(44, 250, 0.7)}
${sparkle(104, 236)}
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
  paddingY: 11,
  borderWidth: 2,
  borderColor: INK,
  shadow: { x: 3, y: 3, blur: 0, color: SHADOW_COLOR },
} as const

// With isPixelCorner false the boxes are plain squares with the same outline and
// shadow, in case the drawn corners are refused.
const look = (isPixelCorner: boolean): ThemeSetArgs => ({
  overrideColorScheme: 'light',
  colors: theme,
  backdrop: { scene: 'pixel-clawd', glass: false },
  style: {
    Text: { fontFamily: ['sans'], fontSize: 15, lineHeight: 25, letterSpacing: 0.1, color: INK },
    Heading: { fontFamily: ['mono'], fontWeight: 'bold', color: INK },
    UserMessage: {
      ...box,
      backgroundColor: '#f5d9cb',
      ...(isPixelCorner ? { fill: pane('#f5d9cb', '#fbe9e0', '#dfb39d') } : {}),
    },
    AssistantMessage: {
      ...box,
      backgroundColor: '#f6eeca',
      ...(isPixelCorner ? { fill: pane('#f6eeca', '#fbf6dd', '#dcd29f') } : {}),
    },
    ToolUse: {
      fontFamily: ['mono'],
      color: INK,
      backgroundColor: '#e5e7eb',
      radius: 0,
      paddingX: 12,
      paddingY: 5,
      borderWidth: 2,
      borderColor: INK,
      shadow: { x: 2, y: 2, blur: 0, color: SHADOW_COLOR },
      ...(isPixelCorner ? { fill: pane('#e5e7eb', '#eff0f3', '#c9ccd4') } : {}),
    },
  },
})

export const register: Register = on => {
  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Small orange pixel mascots in the margins" />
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
        await $.theme.set({ overrideColorScheme: 'light', colors: theme, backdrop: { color: GROUND } })
      }
    }

    return next(e)
  })
}
