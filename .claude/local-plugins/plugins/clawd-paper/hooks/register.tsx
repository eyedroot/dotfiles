import type { Register, ThemeMessageRule, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

// Light only. A frosted-glass imitation: pale color washes in the backdrop, panels
// that are mostly opaque white with a bright rim and a soft drop shadow. Fills stay
// above ~0.85 average opacity so ink text keeps about 14:1 against whatever lies behind.
const { theme, problems } = makeColors({
  label: 'Clawd glass',
  only: 'light',
  roles: { accent: '#1f5fd1', danger: '#c0281f', success: '#1c6e3d', warning: '#8a5a00', pro: '#6a4bc4' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#e9edf5',
        'surface-1': '#f5f7fb',
        'surface-2': '#ffffff',
        'text-primary': '#12151c',
        'text-secondary': '#2e3440',
        'text-muted': '#4a5262',
      },
    },
  },
})

const INK = '#12151c'
const FLOOR = '#f5f7fb'

// The composer strip paints surface-1 over the scene, so the washes fade to the same
// color at the bottom. The mascot sits in the upper right margin.
const SCENE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" width="100%" height="100%">
<defs>
<radialGradient id="blue"><stop offset="0" stop-color="#b9d3ff" stop-opacity="0.95"/><stop offset="1" stop-color="#b9d3ff" stop-opacity="0"/></radialGradient>
<radialGradient id="lilac"><stop offset="0" stop-color="#d6c9ff" stop-opacity="0.9"/><stop offset="1" stop-color="#d6c9ff" stop-opacity="0"/></radialGradient>
<radialGradient id="peach"><stop offset="0" stop-color="#ffd8c2" stop-opacity="0.9"/><stop offset="1" stop-color="#ffd8c2" stop-opacity="0"/></radialGradient>
<radialGradient id="mint"><stop offset="0" stop-color="#c3efe0" stop-opacity="0.85"/><stop offset="1" stop-color="#c3efe0" stop-opacity="0"/></radialGradient>
<linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0.45" stop-color="${FLOOR}" stop-opacity="0"/><stop offset="0.95" stop-color="${FLOOR}" stop-opacity="1"/></linearGradient>
</defs>
<rect width="1000" height="600" fill="#eef1f8"/>
<ellipse cx="120" cy="90" rx="380" ry="260" fill="url(#blue)"/>
<ellipse cx="860" cy="120" rx="360" ry="250" fill="url(#lilac)"/>
<ellipse cx="520" cy="330" rx="340" ry="200" fill="url(#mint)"/>
<ellipse cx="930" cy="420" rx="300" ry="220" fill="url(#peach)"/>
<rect width="1000" height="600" fill="url(#floor)"/>
<svg x="0" y="0" width="1000" height="110" viewBox="0 0 1000 110" preserveAspectRatio="xMaxYMin meet">
<ellipse cx="946" cy="76" rx="26" ry="4" fill="#2a3b5a" fill-opacity="0.14"/>
<g transform="translate(922 38)">
<rect x="0" y="6" width="5" height="12" fill="#d97757"/>
<rect x="43" y="6" width="5" height="12" fill="#d97757"/>
<rect x="5" y="0" width="38" height="22" fill="#d97757"/>
<rect x="13" y="7" width="4" height="7" fill="#12151c"/>
<rect x="31" y="7" width="4" height="7" fill="#12151c"/>
<rect x="8" y="22" width="4" height="9" fill="#d97757"/>
<rect x="16" y="22" width="4" height="9" fill="#d97757"/>
<rect x="28" y="22" width="4" height="9" fill="#d97757"/>
<rect x="36" y="22" width="4" height="9" fill="#d97757"/>
</g>
</svg>
</svg>`

const glassBase: ThemeMessageRule = {
  color: INK,
  radius: 16,
  paddingX: 14,
  paddingY: 9,
  borderWidth: 1.5,
  borderColor: '#ffffff',
  shadow: { x: 0, y: 3, blur: 14, color: '#2a3b5a2e' },
}

const LOOK: ThemeSetArgs = {
  overrideColorScheme: 'light',
  colors: theme,
  backdrop: { scene: 'clawd-glass', glass: { blur: 28, tint: '#ffffff', opacity: 0.4 } },
  style: {
    Text: { fontFamily: ['sans'], fontSize: 15, lineHeight: 24, letterSpacing: 0.1, color: INK },
    Heading: { fontFamily: ['sans'], fontWeight: 'bold', color: INK },
    // Top edge brighter than the bottom, like light catching the rim of a glass pane.
    UserMessage: {
      ...glassBase,
      backgroundColor: '#dbe7fb',
      fill: { gradient: { angle: 165, stops: ['#e6efffee', '#cfe0fbe0'] } },
    },
    AssistantMessage: {
      ...glassBase,
      backgroundColor: '#ffffff',
      fill: { gradient: { angle: 165, stops: ['#fffffff2', '#f6f8fcdc'] } },
    },
    ToolUse: {
      fontFamily: ['mono'],
      color: '#1d2230',
      backgroundColor: '#f4f7fc',
      fill: { gradient: { angle: 165, stops: ['#fffffff0', '#eef2f9d8'] } },
      borderColor: '#ffffff',
      borderWidth: 1,
      radius: 10,
      paddingX: 9,
      shadow: { x: 0, y: 1, blur: 6, color: '#2a3b5a26' },
    },
  },
}

export const register: Register = on => {
  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Soft pastel color washes with a small orange pixel mascot in the top right" />
  })

  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }

    try {
      const set = await $.theme.set(LOOK)

      if (!set.isDrawn) {
        $.ui.status(set.reason)
      }
    } catch (error) {
      $.ui.log(String(error))
      await $.theme.set({ overrideColorScheme: 'light', colors: theme, backdrop: { color: FLOOR } })
    }

    return next(e)
  })
}
