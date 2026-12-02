import type { Register, ThemeMessageRule, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

// Light only, monochrome: one cool-grey hue from white to graphite, no accent color.
// Panels imitate frosted glass with a translucent gradient, a bright rim and a soft
// shadow, kept near-opaque so ink text holds about 14:1 against what lies behind.
// surface-0 (darker, cooler) and surface-1 differ on purpose so the sidebar and the
// conversation read as separate areas.
const { theme, problems } = makeColors({
  label: 'Mono Glass',
  only: 'light',
  roles: { accent: '#2b2f36', danger: '#a8402f', success: '#2f6b3f', warning: '#7a5a20', pro: '#4a4f58' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#e4e7ec',
        'surface-1': '#f3f5f8',
        'surface-2': '#ffffff',
        'text-primary': '#1c1e22',
        'text-secondary': '#2e3238',
        'text-muted': '#434850',
      },
    },
  },
})

const INK = '#1c1e22'
const GRAPHITE = '#2b2f36'
const FLOOR = '#f3f5f8'

// The composer strip paints surface-1 over the scene, so the washes fade to the same
// color at the bottom.
const SCENE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" width="100%" height="100%">
<defs>
<radialGradient id="white"><stop offset="0" stop-color="#ffffff" stop-opacity="1"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
<radialGradient id="steel"><stop offset="0" stop-color="#c9ced6" stop-opacity="0.85"/><stop offset="1" stop-color="#c9ced6" stop-opacity="0"/></radialGradient>
<linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0.45" stop-color="${FLOOR}" stop-opacity="0"/><stop offset="0.95" stop-color="${FLOOR}" stop-opacity="1"/></linearGradient>
</defs>
<rect width="1000" height="600" fill="#eceff3"/>
<ellipse cx="140" cy="90" rx="380" ry="250" fill="url(#steel)"/>
<ellipse cx="860" cy="130" rx="360" ry="240" fill="url(#white)"/>
<ellipse cx="560" cy="360" rx="340" ry="190" fill="url(#steel)" fill-opacity="0.6"/>
<rect width="1000" height="600" fill="url(#floor)"/>
</svg>`

const glassBase: ThemeMessageRule = {
  color: INK,
  radius: 18,
  paddingX: 18,
  paddingY: 12,
  borderWidth: 1,
  borderColor: '#d6dae1',
  shadow: { x: 0, y: 3, blur: 16, color: '#1c1e2229' },
}

const LOOK: ThemeSetArgs = {
  overrideColorScheme: 'light',
  colors: theme,
  backdrop: { scene: 'mono-glass', glass: { blur: 28, tint: '#ffffff', opacity: 0.4 } },
  style: {
    Text: { fontFamily: ['sans'], fontSize: 15, lineHeight: 24, letterSpacing: 0.1, color: INK },
    Heading: { fontFamily: ['sans'], fontWeight: 'bold', color: INK },
    // Graphite glass for the person's bubble; white glass for replies. The top edge of
    // each gradient is lighter, like light catching the rim of a pane.
    UserMessage: {
      ...glassBase,
      color: '#ffffff',
      borderColor: '#ffffff66',
      backgroundColor: GRAPHITE,
      fill: { gradient: { angle: 165, stops: ['#3d424bf2', '#22252bf2'] } },
    },
    AssistantMessage: {
      ...glassBase,
      backgroundColor: '#ffffff',
      borderColor: '#ffffff',
      fill: { gradient: { angle: 165, stops: ['#fffffff5', '#f4f6f9e6'] } },
    },
    ToolUse: {
      fontFamily: ['mono'],
      color: INK,
      backgroundColor: '#f1f3f6',
      fill: { gradient: { angle: 165, stops: ['#fffffff0', '#eceff3e0'] } },
      borderColor: '#ffffff',
      borderWidth: 1,
      radius: 12,
      paddingX: 12,
      paddingY: 6,
      shadow: { x: 0, y: 1, blur: 6, color: '#1c1e2224' },
    },
  },
}

export const register: Register = on => {
  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Soft grey and white washes" />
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
