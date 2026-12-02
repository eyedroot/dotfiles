import type { Register, ThemeMessageRule, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

// Light only. Palette follows the Freelens "High Contrasts" theme (sampled from a
// screenshot, unverified against its source): white page, near-black text, one strong
// blue (#0037a6), grey #ebebeb for headers, #9b9b9b hairlines, dark green for success.
// Panels keep a faint glass gradient but stay near-opaque so ink text holds about 18:1.
const { theme, problems } = makeColors({
  label: 'High Contrast',
  only: 'light',
  roles: { accent: '#0037a6', danger: '#b00020', success: '#015711', warning: '#7a4f00', pro: '#5a2ca0' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#f2f2f2',
        'surface-1': '#fafafa',
        'surface-2': '#ffffff',
        'text-primary': '#0a0a0a',
        'text-secondary': '#1f1f1f',
        'text-muted': '#404040',
      },
    },
  },
})

const INK = '#0a0a0a'
const FLOOR = '#fafafa'
const BLUE = '#0037a6'
const HAIRLINE = '#9b9b9b'

// The composer strip paints surface-1 over the scene, so the washes fade to the same
// color at the bottom. The mascot sits in the upper right margin.
const SCENE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" width="100%" height="100%">
<defs>
<radialGradient id="blue"><stop offset="0" stop-color="#b5c9f0" stop-opacity="0.85"/><stop offset="1" stop-color="#b5c9f0" stop-opacity="0"/></radialGradient>
<radialGradient id="grey"><stop offset="0" stop-color="#e2e2e2" stop-opacity="0.9"/><stop offset="1" stop-color="#e2e2e2" stop-opacity="0"/></radialGradient>
<linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0.45" stop-color="${FLOOR}" stop-opacity="0"/><stop offset="0.95" stop-color="${FLOOR}" stop-opacity="1"/></linearGradient>
</defs>
<rect width="1000" height="600" fill="#ffffff"/>
<ellipse cx="130" cy="80" rx="380" ry="240" fill="url(#blue)"/>
<ellipse cx="880" cy="110" rx="340" ry="230" fill="url(#grey)"/>
<rect width="1000" height="600" fill="url(#floor)"/>
<rect width="1000" height="5" fill="${BLUE}"/>
<svg x="0" y="0" width="1000" height="110" viewBox="0 0 1000 110" preserveAspectRatio="xMaxYMin meet">
<ellipse cx="946" cy="76" rx="26" ry="4" fill="#000000" fill-opacity="0.14"/>
<g transform="translate(922 38)">
<rect x="0" y="6" width="5" height="12" fill="#d97757"/>
<rect x="43" y="6" width="5" height="12" fill="#d97757"/>
<rect x="5" y="0" width="38" height="22" fill="#d97757"/>
<rect x="13" y="7" width="4" height="7" fill="#0a0a0a"/>
<rect x="31" y="7" width="4" height="7" fill="#0a0a0a"/>
<rect x="8" y="22" width="4" height="9" fill="#d97757"/>
<rect x="16" y="22" width="4" height="9" fill="#d97757"/>
<rect x="28" y="22" width="4" height="9" fill="#d97757"/>
<rect x="36" y="22" width="4" height="9" fill="#d97757"/>
</g>
</svg>
</svg>`

const panelBase: ThemeMessageRule = {
  color: INK,
  radius: 12,
  paddingX: 14,
  paddingY: 9,
  borderWidth: 1,
  borderColor: HAIRLINE,
  shadow: { x: 0, y: 2, blur: 10, color: '#00000024' },
}

const LOOK: ThemeSetArgs = {
  overrideColorScheme: 'light',
  colors: theme,
  backdrop: { scene: 'high-contrast', glass: { blur: 24, tint: '#ffffff', opacity: 0.5 } },
  style: {
    Text: { fontFamily: ['sans'], fontSize: 15, lineHeight: 24, letterSpacing: 0.1, color: INK },
    Heading: { fontFamily: ['sans'], fontWeight: 'bold', color: INK },
    // The person's bubble is a solid theme-blue block like the selected row in Freelens;
    // white on #0b45c0 stays above 8:1. The reply stays white with grey.
    UserMessage: {
      ...panelBase,
      color: '#ffffff',
      borderColor: BLUE,
      backgroundColor: BLUE,
      fill: { gradient: { angle: 165, stops: ['#0b45c0', BLUE] } },
      shadow: { x: 0, y: 3, blur: 12, color: '#0037a64d' },
    },
    AssistantMessage: {
      ...panelBase,
      backgroundColor: '#ffffff',
      fill: { gradient: { angle: 165, stops: ['#fffffff8', '#f7f7f7ee'] } },
    },
    ToolUse: {
      fontFamily: ['mono'],
      color: BLUE,
      backgroundColor: '#ebebeb',
      borderColor: '#b7b7b7',
      borderWidth: 1,
      radius: 8,
      paddingX: 9,
      shadow: 'none',
    },
  },
}

export const register: Register = on => {
  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="White page with faint blue and grey washes and a small orange pixel mascot in the top right" />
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
