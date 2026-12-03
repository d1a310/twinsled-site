import { useEffect, useMemo, useRef, useState } from 'react'
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowLeft,
  ArrowRight,
  Bold,
  Check,
  ChevronDown,
  Download,
  Image as ImageIcon,
  Italic,
  LayoutTemplate,
  Maximize2,
  MessageCircle,
  Minus,
  Move,
  Palette,
  Plus,
  Power,
  Redo2,
  RotateCcw,
  RotateCw,
  Ruler,
  Save,
  Send,
  ShoppingCart,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Type,
  Undo2,
  Upload,
  X,
} from 'lucide-react'

import { useCart } from '../../context/CartContext'
import './Designer.css'

const STORAGE_KEY = 'neonlab-saved-designs'

const neonColors = [
  { name: 'Beyaz', value: '#ffffff', glow: '255,255,255' },
  { name: 'Günışığı', value: '#fff3b0', glow: '255,243,176' },
  { name: 'Amber', value: '#ffb000', glow: '255,176,0' },
  { name: 'Kırmızı', value: '#ff304f', glow: '255,48,79' },
  { name: 'Pembe', value: '#ff4fd8', glow: '255,79,216' },
  { name: 'Limon Sarısı', value: '#e8ff1a', glow: '232,255,26' },
  { name: 'Mavi', value: '#2997ff', glow: '41,151,255' },
  { name: 'Buz Mavisi', value: '#7fe9ff', glow: '127,233,255' },
  { name: 'Yeşil', value: '#4cff8f', glow: '76,255,143' },
]

// TWINSLED Designer için kullanılan gerçek 40 font ailesi.
// Font aile adları customneon kaynağındaki isimlerle birebir eşleştirilir.
const fonts = [
  { name: 'Alexa', family: 'Alexa' },
  { name: 'Amanda', family: 'Amanda' },
  { name: 'Amsterdam', family: 'Amsterdam' },
  { name: 'Austin', family: 'Austin' },
  { name: 'Avante', family: 'Avante' },
  { name: 'Barcelona', family: 'Barcelona' },
  { name: 'Bayview', family: 'Bayview' },
  { name: 'Beachfront', family: 'Beachfront' },
  { name: 'Bellview', family: 'Bellview' },
  { name: 'Buttercup', family: 'Buttercup' },
  { name: 'Chelsea', family: 'Chelsea' },
  { name: 'ClassicType', family: 'ClassicType' },
  { name: 'Freehand', family: 'Freehand' },
  { name: 'Freespirit', family: 'Freespirit' },
  { name: 'Greenworld', family: 'Greenworld' },
  { name: 'LoveNeon', family: 'LoveNeon' },
  { name: 'LoveNote', family: 'LoveNote' },
  { name: 'Marquee', family: 'Marquee' },
  { name: 'Mayfair', family: 'Mayfair' },
  { name: 'Melbourne', family: 'Melbourne' },
  { name: 'Monaco', family: 'Monaco' },
  { name: 'NeonGlow', family: 'NeonGlow' },
  { name: 'NeonLite', family: 'NeonLite' },
  { name: 'Neonscript', family: 'Neonscript' },
  { name: 'Neontrace', family: 'Neontrace' },
  { name: 'NeoTokyo', family: 'NeoTokyo' },
  { name: 'Nevada', family: 'Nevada' },
  { name: 'NewCursive', family: 'NewCursive' },
  { name: 'Northshore', family: 'Northshore' },
  { name: 'Photogenic', family: 'Photogenic' },
  { name: 'Rocket', family: 'Rocket' },
  { name: 'Royalty', family: 'Royalty' },
  { name: 'SciFi', family: 'SciFi' },
  { name: 'Signature', family: 'Signature' },
  { name: 'Sorrento', family: 'Sorrento' },
  { name: 'Typewriter', family: 'Typewriter' },
  { name: 'Venetian', family: 'Venetian' },
  { name: 'Vintage', family: 'Vintage' },
  { name: 'Waikiki', family: 'Waikiki' },
  { name: 'WildScript', family: 'WildScript' },
]

// Her özel font için, o fontta bulunmayan Türkçe harflerde kullanılacak
// benzer karakterli yardımcı font. Tarayıcı bunu yalnızca eksik gliflerde kullanır.
// Böylece Ş/Ö/Ü gibi harflerin aksanları ayrı katman olarak kaymaz.
const turkishFallbackByFont = {
  Alexa: 'Allura',
  Amanda: 'Great Vibes',
  Amsterdam: 'Parisienne',
  Austin: 'Yellowtail',
  Avante: 'Josefin Sans',
  Barcelona: 'Dancing Script',
  Bayview: 'Sacramento',
  Beachfront: 'Allura',
  Bellview: 'Sacramento',
  Buttercup: 'Cookie',
  Chelsea: 'Great Vibes',
  ClassicType: 'Libre Baskerville',
  Freehand: 'Pacifico',
  Freespirit: 'Yellowtail',
  Greenworld: 'Lobster',
  LoveNeon: 'Sora',
  LoveNote: 'Mrs Saint Delafield',
  Marquee: 'Bebas Neue',
  Mayfair: 'Playfair Display',
  Melbourne: 'Josefin Sans',
  Monaco: 'Montserrat',
  NeonGlow: 'Montserrat',
  NeonLite: 'Sora',
  Neonscript: 'Great Vibes',
  Neontrace: 'Sora',
  NeoTokyo: 'Space Grotesk',
  Nevada: 'Josefin Sans',
  NewCursive: 'Qwitcher Grypen',
  Northshore: 'Yellowtail',
  Photogenic: 'Alex Brush',
  Rocket: 'Pacifico',
  Royalty: 'Parisienne',
  SciFi: 'Space Mono',
  Signature: 'Arizonia',
  Sorrento: 'Cormorant Garamond',
  Typewriter: 'Space Mono',
  Venetian: 'Cinzel',
  Vintage: 'Abril Fatface',
  Waikiki: 'Lobster',
  WildScript: 'Dancing Script',
}

const getFontFamilyStack = (font) => {
  const primaryFamily = font?.family || 'sans-serif'
  const fallbackFamily = turkishFallbackByFont[font?.name] || 'Noto Sans'
  return `"${primaryFamily}", "${fallbackFamily}", sans-serif`
}

// Custom Neon CDN fontları. Dosya yanıt türleri HAR kaydındaki gerçek MIME türlerine göre ayarlandı.
const customFontFiles = [
  ['Alexa', `https://cdn.shopify.com/s/files/1/0987/5269/2594/files/Alexa.ttf`, 'woff2'], // HAR kaydında görülmedi; CDN adresi henüz doğrulanmadı.
  ['Amanda', `https://cdn.shopify.com/s/files/1/0987/5269/2594/files/Amanda.ttf`, 'woff2'],
  ['Amsterdam', `https://cdn.shopify.com/s/files/1/0987/5269/2594/files/Amsterdam.ttf`, 'woff2'],
  ['Austin', `https://cdn.shopify.com/s/files/1/0987/5269/2594/files/Austin.ttf`, 'woff2'],
  ['Avante', `https://cdn.shopify.com/s/files/1/0987/5269/2594/files/Avante.ttf`, 'woff2'],
  ['Barcelona', `https://cdn.shopify.com/s/files/1/0987/5269/2594/files/Barcelona.ttf`, 'woff2'],
  ['Bayview', `https://cdn.shopify.com/s/files/1/0987/5269/2594/files/Bayview.ttf`, 'woff2'],
  ['Beachfront', `https://cdn.shopify.com/s/files/1/0987/5269/2594/files/Beachfront.ttf`, 'woff2'],
  ['Bellview', `https://cdn.shopify.com/s/files/1/0987/5269/2594/files/Bellview.ttf`, 'woff2'],
  ['Buttercup', `https://cdn.shopify.com/s/files/1/0987/5269/2594/files/Buttercup.ttf`, 'woff2'],
  ['Chelsea', `https://cdn.shopify.com/s/files/1/0987/5269/2594/files/Chelsea.ttf`, 'woff2'],
  ['ClassicType', `https://cdn.shopify.com/s/files/1/0987/5269/2594/files/ClassicType.ttf`, 'woff2'],
  ['Freehand', `https://cdn.shopify.com/s/files/1/0987/5269/2594/files/Freehand.ttf`, 'woff2'],
  ['Freespirit', `https://cdn.shopify.com/s/files/1/0987/5269/2594/files/Freespirit.ttf`, 'woff2'],
  ['Greenworld', `https://cdn.shopify.com/s/files/1/0987/5269/2594/files/Greenworld.ttf`, 'woff2'],
  ['LoveNeon', `https://cdn.shopify.com/s/files/1/0987/5269/2594/files/Loveneon.ttf`, 'woff2'],
  ['LoveNote', `https://cdn.shopify.com/s/files/1/0987/5269/2594/files/LoveNote.ttf`, 'woff2'],
  ['Marquee', `https://cdn.shopify.com/s/files/1/0987/5269/2594/files/Marquee.ttf`, 'woff2'],
  ['Mayfair', `https://cdn.shopify.com/s/files/1/0987/5269/2594/files/Mayfair.ttf`, 'woff2'],
  ['Melbourne', `https://cdn.shopify.com/s/files/1/0987/5269/2594/files/Melbourne.ttf`, 'woff2'],
  ['Monaco', `https://cdn.shopify.com/s/files/1/0987/5269/2594/files/Monaco.ttf`, 'woff2'],
  ['NeonGlow', `https://cdn.shopify.com/s/files/1/0987/5269/2594/files/NeonGlow.otf`, 'opentype'],
  ['NeonLite', `https://cdn.shopify.com/s/files/1/0987/5269/2594/files/NeonLite.ttf`, 'woff2'],
  ['Neonscript', `https://cdn.shopify.com/s/files/1/0987/5269/2594/files/Neonscript.ttf`, 'woff2'],
  ['Neontrace', `https://cdn.shopify.com/s/files/1/0987/5269/2594/files/Neontrace.ttf`, 'woff2'],
  ['NeoTokyo', `https://cdn.shopify.com/s/files/1/0987/5269/2594/files/NeoTokyo.ttf`, 'woff2'],
  ['Nevada', `https://cdn.shopify.com/s/files/1/0987/5269/2594/files/Nevada.ttf`, 'woff2'],
  ['NewCursive', `https://cdn.shopify.com/s/files/1/0987/5269/2594/files/NewCursive.ttf`, 'woff2'],
  ['Northshore', `https://cdn.shopify.com/s/files/1/0987/5269/2594/files/Northshore.ttf`, 'woff2'],
  ['Photogenic', `https://cdn.shopify.com/s/files/1/0987/5269/2594/files/Photogenic.ttf`, 'woff2'],
  ['Rocket', `https://cdn.shopify.com/s/files/1/0987/5269/2594/files/Rocket.ttf`, 'woff2'],
  ['Royalty', `https://cdn.shopify.com/s/files/1/0987/5269/2594/files/Royalty.ttf`, 'woff2'],
  ['SciFi', `https://cdn.shopify.com/s/files/1/0987/5269/2594/files/SciFi.ttf`, 'woff2'],
  ['Signature', `https://cdn.shopify.com/s/files/1/0987/5269/2594/files/Signature.ttf`, 'woff2'],
  ['Sorrento', `https://cdn.shopify.com/s/files/1/0987/5269/2594/files/Sorrento.ttf`, 'woff2'],
  ['Typewriter', `https://cdn.shopify.com/s/files/1/0987/5269/2594/files/Typewriter.ttf`, 'woff2'],
  ['Venetian', `https://cdn.shopify.com/s/files/1/0987/5269/2594/files/Venetian.ttf`, 'woff2'],
  ['Vintage', `https://cdn.shopify.com/s/files/1/0987/5269/2594/files/Vintage.ttf`, 'woff2'],
  ['Waikiki', `https://cdn.shopify.com/s/files/1/0987/5269/2594/files/Waikiki.ttf`, 'woff2'],
  ['WildScript', `https://cdn.shopify.com/s/files/1/0987/5269/2594/files/WildScript.ttf`, 'woff2'],
]

const loadTurkishFallbackFonts = () => {
  const id = 'twinsled-turkish-fallback-fonts'
  if (document.getElementById(id)) return

  const link = document.createElement('link')
  link.id = id
  link.rel = 'stylesheet'
  link.href = 'https://fonts.googleapis.com/css2?family=Allura&family=Alex+Brush&family=Parisienne&family=Great+Vibes&family=Josefin+Sans&family=Lobster&family=Montserrat&family=Sacramento&family=Playfair+Display&family=Yellowtail&family=Ballet&family=Libre+Baskerville&family=Dancing+Script&family=Italianno&family=Kaushan+Script&family=Pacifico&family=Mrs+Saint+Delafield&family=Bebas+Neue&family=Cormorant+Garamond&family=Abril+Fatface&family=Space+Mono&family=Sora&family=Poppins&family=Qwitcher+Grypen&family=Tangerine&family=Space+Grotesk&family=Oswald&family=Arizonia&family=Outfit&family=Cinzel&family=DM+Serif+Display&family=Bodoni+Moda&family=Cookie&family=Quicksand&family=Noto+Sans&display=swap'
  document.head.appendChild(link)
}

const loadCustomFonts = async () => {
  loadTurkishFallbackFonts()

  const styleId = 'twinsled-real-neon-fonts'
  let style = document.getElementById(styleId)

  if (!style) {
    style = document.createElement('style')
    style.id = styleId
    style.textContent = customFontFiles
      .map(
        ([name, url, format]) => `
          @font-face {
            font-family: '${name}';
            src: url('${url}') format('${format}');
            font-display: block;
            font-style: normal;
            font-weight: 400;
          }
        `,
      )
      .join('\n')

    document.head.appendChild(style)
  }

  const loads = customFontFiles.map(async ([name, url]) => {
    try {
      const face = new FontFace(name, `url("${url}")`, {
        style: 'normal',
        weight: '400',
      })

      await face.load()
      document.fonts.add(face)
      return true
    } catch {
      return false
    }
  })

  await Promise.all(loads)

  // Google fallback font stylesheet ve gerçek neon fontları birlikte hazırla.
  await document.fonts.ready
}

const environments = [
  {
    id: 'brown',
    name: 'Toprak Duvar',
    type: 'WARM',
    image: '/designer-environments/wall-brown.jpg',
  },
  {
    id: 'cream',
    name: 'Krem Duvar',
    type: 'LIGHT',
    image: '/designer-environments/wall-cream.jpg',
  },
  {
    id: 'blue',
    name: 'Mavi Duvar',
    type: 'COLOR',
    image: '/designer-environments/wall-blue.jpg',
  },
  {
    id: 'black',
    name: 'Siyah Duvar',
    type: 'DARK',
    image: '/designer-environments/wall-black.jpg',
  },
  {
    id: 'light-gray',
    name: 'Açık Gri Duvar',
    type: 'MINIMAL',
    image: '/designer-environments/wall-light-gray.jpg',
  },
  {
    id: 'dark-gray',
    name: 'Antrasit Duvar',
    type: 'DARK',
    image: '/designer-environments/wall-dark-gray.jpg',
  },
  {
    id: 'pink',
    name: 'Pembe Duvar',
    type: 'SOFT',
    image: '/designer-environments/wall-pink.jpg',
  },
  {
    id: 'orange',
    name: 'Turuncu Duvar',
    type: 'WARM',
    image: '/designer-environments/wall-orange.jpg',
  },
]

const backgrounds = [
  { id: 'none', name: 'Zemin Yok', short: 'Yok', multiplier: 1, className: 'none' },
  { id: 'clear', name: 'Şeffaf Pleksi', short: 'Şeffaf', multiplier: 1.1, className: 'clear' },
  { id: 'black', name: 'Siyah Pleksi', short: 'Siyah', multiplier: 1.16, className: 'black' },
  { id: 'white', name: 'Beyaz Pleksi', short: 'Beyaz', multiplier: 1.12, className: 'white' },
  { id: 'wood', name: 'Ahşap', short: 'Ahşap', multiplier: 1.2, className: 'wood' },
  { id: 'mirror', name: 'Ayna', short: 'Ayna', multiplier: 1.3, className: 'mirror' },
  { id: 'circle', name: 'Daire', short: 'Daire', multiplier: 1.24, className: 'circle' },
  { id: 'oval', name: 'Oval', short: 'Oval', multiplier: 1.25, className: 'oval' },
  { id: 'arch', name: 'Kemer', short: 'Kemer', multiplier: 1.27, className: 'arch' },
  { id: 'capsule', name: 'Kapsül', short: 'Kapsül', multiplier: 1.26, className: 'capsule' },
  { id: 'hex', name: 'Altıgen', short: 'Altıgen', multiplier: 1.28, className: 'hex' },
  { id: 'organic', name: 'Organik', short: 'Organik', multiplier: 1.32, className: 'organic' },
]


const iconLibrary = [
  { id: 'none', label: 'Yok', char: '' },
  { id: 'heart', label: 'Kalp', char: '♥' },
  { id: 'star', label: 'Yıldız', char: '★' },
  { id: 'spark', label: 'Parıltı', char: '✦' },
  { id: 'bolt', label: 'Şimşek', char: '⚡' },
  { id: 'crown', label: 'Taç', char: '♛' },
  { id: 'music', label: 'Müzik', char: '♫' },
  { id: 'infinity', label: 'Sonsuzluk', char: '∞' },
  { id: 'diamond', label: 'Elmas', char: '◆' },
  { id: 'flower', label: 'Çiçek', char: '✿' },
  { id: 'moon', label: 'Ay', char: '☾' },
  { id: 'sun', label: 'Güneş', char: '☼' },
]

const templates = [
  {
    id: 'love',
    name: 'LOVE',
    subtitle: 'Romantik',
    lines: ['LOVE', 'IS HERE'],
    colors: [4, 3],
    fonts: [15, 32],
    icon: 'heart',
    placement: 'after',
  },
  {
    id: 'coffee',
    name: 'COFFEE',
    subtitle: 'Kafe',
    lines: ['COFFEE', 'FIRST'],
    colors: [2, 0],
    fonts: [17, 20],
    icon: 'diamond',
    placement: 'before',
  },
  {
    id: 'barber',
    name: 'BARBER',
    subtitle: 'Berber',
    lines: ['BARBER', 'SHOP'],
    colors: [3, 0],
    fonts: [17, 24],
    icon: 'star',
    placement: 'after',
  },
  {
    id: 'welcome',
    name: 'WELCOME',
    subtitle: 'Giriş',
    lines: ['WELCOME', 'HOME'],
    colors: [7, 0],
    fonts: [2, 25],
    icon: 'spark',
    placement: 'before',
  },
  {
    id: 'game',
    name: 'GAME ON',
    subtitle: 'Gaming',
    lines: ['GAME', 'ON'],
    colors: [8, 6],
    fonts: [25, 32],
    icon: 'bolt',
    placement: 'after',
  },
  {
    id: 'marry',
    name: 'MARRY ME',
    subtitle: 'Etkinlik',
    lines: ['MARRY', 'ME'],
    colors: [4, 0],
    fonts: [31, 2],
    icon: 'heart',
    placement: 'after',
  },
]

function createWord(text = '', color = neonColors[4], font = fonts[2]) {
  return {
    id: `word-${Math.random().toString(36).slice(2, 10)}`,
    text,
    color,
    font,
    size: 100,
    weight: 400,
    italic: false,
    letterSpacing: 0,
    rotate: 0,
    skew: 0,
  }
}

function wordsFromText(text, previousWords = [], color, font) {
  const tokens = text.match(/\S+/g) || []

  return tokens.map((token, index) => {
    const previous = previousWords[index]
    return {
      ...createWord(token, color, font),
      ...(previous || {}),
      id: previous?.id || `word-${Math.random().toString(36).slice(2, 10)}`,
      text: token,
      color: previous?.color || color,
      font: previous?.font || font,
    }
  })
}

function createLine(text, color, font) {
  return {
    id: `line-${Math.random().toString(36).slice(2, 10)}`,
    text,
    color,
    font,
    words: wordsFromText(text, [], color, font),
    align: 'center',
    lineSpacing: 1,
  }
}

function createInitialDesign() {
  const lines = [
    createLine('', neonColors[4], fonts[2]),
  ]

  return {
    lines,
    activeLine: 0,
    activeWord: null,
    selectedEnvironment: environments.find((environment) => environment.id === 'black') || environments[0],
    brightness: 100,
    previewScale: 100,
    customWidth: 120,
    customHeight: 45,
    quantity: 1,
    background: backgrounds[0],
    icon: 'none',
    iconPlacement: 'after',
    iconSize: 100,
    iconColor: neonColors[4],
    logo: '',
    logoName: '',
    logoSize: 100,
    logoX: 80,
    logoY: 18,
    previewMode: 'mobile',
    offsetX: 0,
    offsetY: 0,
  }
}

function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

function toBase64Url(str) {
  const bytes = new TextEncoder().encode(str)
  let binary = ''
  bytes.forEach((b) => {
    binary += String.fromCharCode(b)
  })
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}

function fromBase64Url(token) {
  const base64 = token.replace(/-/g, '+').replace(/_/g, '/')
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4)
  const binary = atob(padded)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return new TextDecoder().decode(bytes)
}

function findColorIndex(color) {
  const idx = neonColors.findIndex((item) => item.name === color?.name || item.value === color?.value)
  return idx >= 0 ? idx : 4
}

function findFontIndex(font) {
  const idx = fonts.findIndex((item) => item.name === font?.name || item.family === font?.family)
  return idx >= 0 ? idx : 2
}

function encodeDesignShare(design) {
  try {
    const activeLines = (design.lines || []).filter((line) => line.text?.trim())
    if (!activeLines.length) return ''

    const rawEnvIdx = environments.findIndex((item) => item.id === design.selectedEnvironment?.id)
    const defaultEnvIdx = Math.max(0, environments.findIndex((item) => item.id === 'black'))
    const envIdx = rawEnvIdx >= 0 ? rawEnvIdx : defaultEnvIdx
    const bgIdx = Math.max(0, backgrounds.findIndex((item) => item.id === design.background?.id))

    const payload = {
      v: 1,
      e: envIdx,
      b: bgIdx,
      w: Number(design.customWidth) || 120,
      h: Number(design.customHeight) || 45,
      q: Number(design.quantity) || 1,
      l: activeLines.map((line) => {
        const lineColorIdx = findColorIndex(line.color)
        const lineFontIdx = findFontIndex(line.font)
        const wordsCompact = (line.words || []).map((word) => {
          const entry = [
            findColorIndex(word.color),
            findFontIndex(word.font),
            Number(word.size) || 100,
            Number(word.weight) || 400,
            word.italic ? 1 : 0,
            Number(word.letterSpacing) || 0,
            Number(word.rotate) || 0,
            Number(word.skew) || 0,
          ]
          // Trim trailing default values for shorter URLs
          const defaults = [lineColorIdx, lineFontIdx, 100, 400, 0, 0, 0, 0]
          while (entry.length > 2 && entry[entry.length - 1] === defaults[entry.length - 1]) {
            entry.pop()
          }
          return entry
        })
        return [
          line.text,
          lineColorIdx,
          lineFontIdx,
          line.align || 'center',
          Number(line.lineSpacing) || 1,
          wordsCompact,
        ]
      }),
    }

    if (design.brightness !== 100) payload.br = design.brightness
    if (design.previewScale !== 100) payload.sc = design.previewScale
    if (design.offsetX) payload.ox = design.offsetX
    if (design.offsetY) payload.oy = design.offsetY
    if (design.icon && design.icon !== 'none') {
      payload.i = design.icon
      if (design.iconPlacement !== 'after') payload.ip = design.iconPlacement
      if (design.iconSize !== 100) payload.is = design.iconSize
      payload.ic = findColorIndex(design.iconColor)
    }

    return toBase64Url(JSON.stringify(payload))
  } catch {
    return ''
  }
}

function decodeDesignShare(token) {
  if (!token) return null
  try {
    const parsed = JSON.parse(fromBase64Url(token))
    if (!parsed || !Array.isArray(parsed.l) || !parsed.l.length) return null

    const base = createInitialDesign()
    const restoredLines = parsed.l.map((rawLine) => {
      const [text, colorIdx, fontIdx, align, lineSpacing, wordsCompact] = rawLine
      const lineColor = neonColors[colorIdx] || neonColors[4]
      const lineFont = fonts[fontIdx] || fonts[2]
      const line = createLine(String(text || ''), lineColor, lineFont)
      line.align = align === 'left' || align === 'right' ? align : 'center'
      line.lineSpacing = Number(lineSpacing) || 1

      if (Array.isArray(wordsCompact)) {
        line.words = line.words.map((word, idx) => {
          const w = wordsCompact[idx]
          if (!Array.isArray(w)) return word
          return {
            ...word,
            color: neonColors[w[0]] || lineColor,
            font: fonts[w[1]] || lineFont,
            size: Number.isFinite(w[2]) ? w[2] : 100,
            weight: Number.isFinite(w[3]) ? w[3] : 400,
            italic: Boolean(w[4]),
            letterSpacing: Number.isFinite(w[5]) ? w[5] : 0,
            rotate: Number.isFinite(w[6]) ? w[6] : 0,
            skew: Number.isFinite(w[7]) ? w[7] : 0,
          }
        })
      }

      return line
    })

    return {
      ...base,
      lines: restoredLines,
      activeLine: 0,
      activeWord: null,
      selectedEnvironment: environments[parsed.e] || base.selectedEnvironment,
      background: backgrounds[parsed.b] || base.background,
      customWidth: Math.max(30, Math.min(500, Number(parsed.w) || 120)),
      customHeight: Math.max(15, Math.min(250, Number(parsed.h) || 45)),
      quantity: Math.max(1, Number(parsed.q) || 1),
      brightness: Number.isFinite(parsed.br) ? parsed.br : 100,
      previewScale: Number.isFinite(parsed.sc) ? parsed.sc : 100,
      offsetX: Number.isFinite(parsed.ox) ? parsed.ox : 0,
      offsetY: Number.isFinite(parsed.oy) ? parsed.oy : 0,
      icon: parsed.i && iconLibrary.some((item) => item.id === parsed.i) ? parsed.i : 'none',
      iconPlacement: parsed.ip === 'before' ? 'before' : 'after',
      iconSize: Number.isFinite(parsed.is) ? parsed.is : 100,
      iconColor: neonColors[parsed.ic] || base.iconColor,
    }
  } catch {
    return null
  }
}

function buildDesignShareUrl(design) {
  const token = encodeDesignShare(design)
  if (!token || typeof window === 'undefined') return ''
  return `${window.location.origin}/designer?t=${token}`
}

function loadDesignFromUrl() {
  if (typeof window === 'undefined') return null
  const token = new URLSearchParams(window.location.search).get('t')
  return token ? decodeDesignShare(token) : null
}

function formatPrice(value) {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0)
}

function getActiveWord(design) {
  if (design.activeWord === null || design.activeWord === undefined) return null
  return design.lines[design.activeLine]?.words?.[design.activeWord] || null
}

function getBaseWordSize(text, lineCount) {
  const length = text.trim().length
  let size = 62

  if (length <= 4) size = 72
  else if (length <= 7) size = 66
  else if (length <= 10) size = 60
  else if (length <= 14) size = 54
  else if (length <= 20) size = 47
  else if (length <= 28) size = 40
  else if (length <= 38) size = 34
  else size = 29

  if (lineCount >= 3) size *= 0.86
  if (lineCount >= 5) size *= 0.9

  return Math.max(18, Math.round(size))
}

function Designer() {
  const { addToCart } = useCart()
  const fileInputRef = useRef(null)
  const wallInputRef = useRef(null)
  const textInputRef = useRef(null)
  const historyRef = useRef([])
  const futureRef = useRef([])
  const noticeTimerRef = useRef(null)
  const mobilePreviewRef = useRef(null)

  const [design, setDesign] = useState(() => loadDesignFromUrl() || createInitialDesign())
  const [, forceHistory] = useState(0)
  const [fontSearch, setFontSearch] = useState('')
  const [showAllFonts, setShowAllFonts] = useState(false)
  const [saveName, setSaveName] = useState('')
  const [savedDesigns, setSavedDesigns] = useState([])
  const [notice, setNotice] = useState('')
  const [fullscreen, setFullscreen] = useState(false)
  const [activePanel, setActivePanel] = useState('design')
  const [showEnvironmentPanel, setShowEnvironmentPanel] = useState(false)
  const [mobilePreviewHeight, setMobilePreviewHeight] = useState(0)
  const [neonOn, setNeonOn] = useState(true)
  const [downloadingPreview, setDownloadingPreview] = useState(false)

  useEffect(() => {
    const element = mobilePreviewRef.current
    if (!element) return undefined

    const measure = () => {
      const nextHeight = Math.ceil(element.getBoundingClientRect().height)
      setMobilePreviewHeight((current) => (Math.abs(current - nextHeight) > 1 ? nextHeight : current))
    }

    measure()
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null
    observer?.observe(element)
    window.addEventListener('resize', measure)

    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [design.previewMode, design.selectedEnvironment.id])

  useEffect(() => {
    document.title = 'Kendin Tasarla | TWINSLED'
    if (new URLSearchParams(window.location.search).has('t')) {
      showNotice('Paylaşılan tasarım yüklendi.')
    }
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
      setSavedDesigns(Array.isArray(stored) ? stored : [])
    } catch {
      setSavedDesigns([])
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    loadCustomFonts().then(() => {
      if (cancelled) return
      document.fonts.ready.then(() => {
        window.dispatchEvent(new Event('resize'))
      })
    })

    return () => {
      cancelled = true
    }
  }, [])

  const showNotice = (message) => {
    setNotice(message)
    if (noticeTimerRef.current) {
      window.clearTimeout(noticeTimerRef.current)
    }
    noticeTimerRef.current = window.setTimeout(() => {
      setNotice('')
      noticeTimerRef.current = null
    }, 1800)
  }

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) {
        window.clearTimeout(noticeTimerRef.current)
      }
    }
  }, [])

  const commit = (updater) => {
    setDesign((current) => {
      const next = typeof updater === 'function' ? updater(current) : updater
      historyRef.current.push(clone(current))
      if (historyRef.current.length > 40) historyRef.current.shift()
      futureRef.current = []
      forceHistory((value) => value + 1)
      return next
    })
  }

  const undo = () => {
    if (!historyRef.current.length) return
    const previous = historyRef.current.pop()
    futureRef.current.push(clone(design))
    setDesign(previous)
    forceHistory((value) => value + 1)
  }

  const redo = () => {
    if (!futureRef.current.length) return
    const next = futureRef.current.pop()
    historyRef.current.push(clone(design))
    setDesign(next)
    forceHistory((value) => value + 1)
  }

  useEffect(() => {
    const handleKeyDown = (event) => {
      const modifier = event.ctrlKey || event.metaKey

      if (modifier && event.key.toLowerCase() === 'z') {
        event.preventDefault()
        if (event.shiftKey) redo()
        else undo()
      }

      if (modifier && event.key.toLowerCase() === 'y') {
        event.preventDefault()
        redo()
      }

      if (event.key === 'Escape') {
        setFullscreen(false)
        setActivePanel('design')
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [design, redo, undo])

  const lines = design.lines
  const activeLine = lines[design.activeLine] || lines[0]
  const activeWord = getActiveWord(design)

  const previewLines = useMemo(
    () => lines.filter((line) => line.text.trim()),
    [lines],
  )

  const totalTextLength = useMemo(
    () => lines.reduce((sum, line) => sum + line.text.trim().length, 0),
    [lines],
  )

  const totalWords = useMemo(
    () => lines.reduce((sum, line) => sum + line.words.length, 0),
    [lines],
  )

  const estimatedPrice = useMemo(() => {
    const basePrice = 1290
    const textMultiplier = 1 + Math.min(totalTextLength / 250, 0.5)
    const lineMultiplier =
      previewLines.length <= 1
        ? 1
        : previewLines.length === 2
          ? 1.08
          : previewLines.length === 3
            ? 1.16
            : 1.24

    const sizeMultiplier = Math.max(
      1,
      Math.min(
        (design.customWidth * design.customHeight) / (100 * 35),
        2.8,
      ),
    )

    const materialMultiplier = design.background.multiplier
    const iconMultiplier = design.icon !== 'none' ? 1.08 : 1
    const logoMultiplier = design.logo ? 1.12 : 1

    return Math.round(
      (basePrice *
        textMultiplier *
        lineMultiplier *
        sizeMultiplier *
        materialMultiplier *
        iconMultiplier *
        logoMultiplier *
        design.quantity) /
        10,
    ) * 10
  }, [
    design,
    previewLines.length,
    totalTextLength,
  ])

  const sizeLabel = `${design.customWidth} × ${design.customHeight} cm`

  const setLineText = (value) => {
    commit((current) => {
      const nextLines = current.lines.map((line, index) => {
        if (index !== current.activeLine) return line
        const defaultColor = line.color || neonColors[4]
        const defaultFont = line.font || fonts[2]
        const words = wordsFromText(value, line.words, defaultColor, defaultFont)
        return {
          ...line,
          text: value,
          words,
          color: defaultColor,
          font: defaultFont,
        }
      })

      const wordCount = nextLines[current.activeLine].words.length
      const nextActiveWord =
        current.activeWord === null
          ? null
          : wordCount > 0
            ? Math.min(current.activeWord, wordCount - 1)
            : null

      return {
        ...current,
        lines: nextLines,
        activeWord: nextActiveWord,
      }
    })
  }

  const updateLine = (key, value) => {
    commit((current) => ({
      ...current,
      lines: current.lines.map((line, index) =>
        index === current.activeLine ? { ...line, [key]: value } : line,
      ),
    }))
  }

  const updateActiveWord = (key, value) => {
    commit((current) => {
      const applyToAll = current.activeWord === null

      return {
        ...current,
        lines: current.lines.map((line, lineIndex) => {
          if (!applyToAll && lineIndex !== current.activeLine) return line

          const nextLine = {
            ...line,
            words: line.words.map((word, wordIndex) =>
              applyToAll || wordIndex === current.activeWord
                ? { ...word, [key]: value }
                : word,
            ),
          }

          if (applyToAll && (key === 'color' || key === 'font')) {
            nextLine[key] = value
          }

          return nextLine
        }),
      }
    })
  }

  const updateWordColor = (color) => updateActiveWord('color', color)
  const updateWordFont = (font) => updateActiveWord('font', font)

  const createNextLine = () => {
    commit((current) => {
      if (current.lines.length >= 6) return current
      const currentLine = current.lines[current.activeLine]
      const baseColor = currentLine?.color || neonColors[4]
      const baseFont = currentLine?.font || fonts[2]
      const line = createLine('', baseColor, baseFont)
      const nextLines = [...current.lines]
      nextLines.splice(current.activeLine + 1, 0, line)

      return {
        ...current,
        lines: nextLines,
        activeLine: current.activeLine + 1,
        activeWord: null,
      }
    })
  }

  const removeActiveLine = () => {
    commit((current) => {
      if (current.lines.length <= 1) return current
      const nextLines = current.lines.filter((_, idx) => idx !== current.activeLine)
      const nextIndex = Math.max(0, Math.min(current.activeLine, nextLines.length - 1))
      return {
        ...current,
        lines: nextLines,
        activeLine: nextIndex,
        activeWord: null,
      }
    })
  }

  const handleCustomWallUpload = (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    if (file.size > 10 * 1024 * 1024) {
      showNotice('Duvar fotoğrafı en fazla 10 MB olabilir.')
      return
    }

    if (!file.type.startsWith('image/')) {
      showNotice('Lütfen bir fotoğraf dosyası seç.')
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      const rawUrl = String(reader.result || '')
      const img = new Image()
      img.onload = () => {
        try {
          const maxDim = 1600
          const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1))
          const canvas = document.createElement('canvas')
          canvas.width = Math.max(1, Math.round(img.width * scale))
          canvas.height = Math.max(1, Math.round(img.height * scale))
          const ctx = canvas.getContext('2d')
          if (ctx) {
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
            const optimized = canvas.toDataURL('image/jpeg', 0.86)
            chooseEnvironment({
              id: 'custom-wall',
              name: 'Kendi Duvarım',
              type: 'CUSTOM',
              image: optimized,
            })
            showNotice('Kendi duvar fotoğrafın yüklendi.')
            return
          }
        } catch {
          // Fallback to raw data URL
        }
        chooseEnvironment({
          id: 'custom-wall',
          name: 'Kendi Duvarım',
          type: 'CUSTOM',
          image: rawUrl,
        })
        showNotice('Kendi duvar fotoğrafın yüklendi.')
      }
      img.onerror = () => {
        showNotice('Fotoğraf okunamadı, lütfen başka bir görsel dene.')
      }
      img.src = rawUrl
    }
    reader.readAsDataURL(file)
  }

  const clearCustomWall = () => {
    const defaultWall = environments.find((item) => item.id === 'black') || environments[0]
    chooseEnvironment(defaultWall)
    showNotice('Siyah duvara dönüldü.')
  }

  const handleTextKeyDown = (event) => {
    if (event.key !== 'Enter') return

    event.preventDefault()

    if (!currentLineText.trim()) return

    createNextLine()
  }

  const resetDesign = () => {
    commit(createInitialDesign())
    showNotice('Tasarım sıfırlandı.')
  }

  const chooseTemplate = (template) => {
    commit((current) => {
      const nextLines = template.lines.map((text, index) =>
        createLine(
          text,
          neonColors[template.colors[index] ?? 0],
          fonts[template.fonts[index] ?? 0],
        ),
      )
      return {
        ...current,
        lines: nextLines,
        activeLine: 0,
        activeWord: null,
        icon: template.icon,
        iconPlacement: template.placement,
        iconColor: neonColors[template.colors[0] ?? 0],
      }
    })
    setActivePanel('design')
    showNotice(`${template.name} şablonu uygulandı.`)
  }

  const chooseEnvironment = (environment) =>
    commit((current) => ({ ...current, selectedEnvironment: environment }))

  const chooseBackground = (background) =>
    commit((current) => ({ ...current, background }))

  const chooseIcon = (icon) =>
    commit((current) => ({ ...current, icon }))

  const updateSettings = (key, value) =>
    commit((current) => ({ ...current, [key]: value }))

  const moveEnvironment = (direction) => {
    const currentIndex = environments.findIndex(
      (item) => item.id === design.selectedEnvironment.id,
    )
    const nextIndex =
      (currentIndex + direction + environments.length) % environments.length
    chooseEnvironment(environments[nextIndex])
  }

  const handleLogoUpload = (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      showNotice('Logo dosyası en fazla 5 MB olabilir.')
      event.target.value = ''
      return
    }

    if (!file.type.startsWith('image/')) {
      showNotice('Lütfen bir görsel dosyası seç.')
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      commit((current) => ({
        ...current,
        logo: String(reader.result || ''),
        logoName: file.name,
      }))
      showNotice('Logo tasarıma eklendi.')
    }
    reader.readAsDataURL(file)
  }

  const saveDesign = () => {
    const name = saveName.trim() || `Neon Tasarım ${savedDesigns.length + 1}`
    const entry = {
      id: `saved-${Date.now()}`,
      name: name.slice(0, 48),
      createdAt: new Date().toLocaleString('tr-TR'),
      design: clone(design),
    }

    const next = [entry, ...savedDesigns].slice(0, 12)

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      setSavedDesigns(next)
      setSaveName('')
      setActivePanel('saved')
      showNotice('Tasarım kaydedildi.')
    } catch {
      showNotice('Tasarım kaydedilemedi. Tarayıcı depolama alanı dolu olabilir.')
    }
  }

  const loadSavedDesign = (entry) => {
    const base = createInitialDesign()
    const loaded = clone(entry.design || {})
    const mergedLines = Array.isArray(loaded.lines) && loaded.lines.length
      ? loaded.lines.map((line) => ({
          ...createLine(
            line.text || '',
            line.color || neonColors[4],
            line.font || fonts[2],
          ),
          ...line,
          words: Array.isArray(line.words)
            ? line.words
            : wordsFromText(
                line.text || '',
                [],
                line.color || neonColors[4],
                line.font || fonts[2],
              ),
        }))
      : base.lines

    const normalized = {
      ...base,
      ...loaded,
      lines: mergedLines,
      customWidth: Number(loaded.customWidth) || 120,
      customHeight: Number(loaded.customHeight) || 45,
      logoSize: Number(loaded.logoSize) || 100,
      logoX: Number.isFinite(loaded.logoX) ? loaded.logoX : 80,
      logoY: Number.isFinite(loaded.logoY) ? loaded.logoY : 18,
    }

    commit(normalized)
    setActivePanel('design')
    showNotice(`${entry.name} açıldı.`)
  }

  const deleteSavedDesign = (id) => {
    const next = savedDesigns.filter((item) => item.id !== id)
    setSavedDesigns(next)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      showNotice('Kayıt silinirken bir hata oluştu.')
      return
    }
    showNotice('Kayıt silindi.')
  }

  const buildWhatsAppMessage = () => {
    const shareUrl = buildDesignShareUrl(design)
    const linesForMessage = [
      'Merhaba, TWINSLED üzerinden özel neon tabela tasarımı oluşturmak istiyorum.',
      '',
      '--- TASARIM ---',
      ...previewLines.flatMap((line, lineIndex) => [
        `Satır ${lineIndex + 1}: ${line.text}`,
        ...line.words.map(
          (word) =>
            `  ${word.text} → ${word.color?.name || '-'} / ${word.font?.name || '-'}`,
        ),
      ]),
      '',
      `Ölçü: ${sizeLabel}`,
      `Zemin: ${design.background.name}`,
      `Duvar: ${design.selectedEnvironment.name}`,
      `Parlaklık: %${design.brightness}`,
      `Yatay konum: ${design.offsetX || 0}px`,
      `Dikey konum: ${design.offsetY || 0}px`,
      `İkon: ${iconLibrary.find((item) => item.id === design.icon)?.label || 'Yok'}${design.icon !== 'none' ? ` (${design.iconPlacement === 'before' ? 'önce' : 'sonra'})` : ''}`,
      `Logo: ${design.logo ? design.logoName || 'Yüklendi' : 'Yok'}`,
      `Adet: ${design.quantity}`,
      ...(shareUrl ? ['', '--- CANLI TASARIM ÖNİZLEME ---', shareUrl] : []),
    ]

    return linesForMessage.join('\n')
  }

  const sendWhatsApp = (number) => {
    if (!previewLines.length) return
    const url = `https://wa.me/${number}?text=${encodeURIComponent(buildWhatsAppMessage())}`
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  const focusVisibleTextInput = () => {
    const selector =
      window.innerWidth <= 760
        ? '.designer-mobile-text-editor textarea'
        : '.designer-desktop-text-editor textarea'
    const target = document.querySelector(selector) || textInputRef.current
    target?.focus()
  }

  const renderPreviewCanvas = async (width = 1200, height = 800, includeWatermark = true) => {
    await document.fonts?.ready

    const W = width
    const H = height
    const unitScale = W / 1200
    const canvas = document.createElement('canvas')
    canvas.width = W
    canvas.height = H
    const ctx = canvas.getContext('2d')
    if (!ctx) return null

    const loadImage = (src) =>
      new Promise((resolve) => {
        const img = new Image()
        img.crossOrigin = 'anonymous'
        img.onload = () => resolve(img)
        img.onerror = () => resolve(null)
        img.src = src
      })

    const roundedRectPath = (x, y, w, h, r) => {
      const rr = Math.min(r, w / 2, h / 2)
      ctx.beginPath()
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(x, y, w, h, rr)
        return
      }
      ctx.moveTo(x + rr, y)
      ctx.arcTo(x + w, y, x + w, y + h, rr)
      ctx.arcTo(x + w, y + h, x, y + h, rr)
      ctx.arcTo(x, y + h, x, y, rr)
      ctx.arcTo(x, y, x + w, y, rr)
      ctx.closePath()
    }

    // 1) Wall background
    ctx.fillStyle = '#090b10'
    ctx.fillRect(0, 0, W, H)
    const wallImg = await loadImage(design.selectedEnvironment.image)
    if (wallImg) {
      const coverScale = Math.max(W / wallImg.width, H / wallImg.height)
      const dw = wallImg.width * coverScale
      const dh = wallImg.height * coverScale
      ctx.drawImage(wallImg, (W - dw) / 2, (H - dh) / 2, dw, dh)
    }

    // Subtle scene overlay
    const overlay = ctx.createLinearGradient(0, 0, 0, H)
    overlay.addColorStop(0, 'rgba(0, 0, 0, 0.04)')
    overlay.addColorStop(1, 'rgba(0, 0, 0, 0.24)')
    ctx.fillStyle = overlay
    ctx.fillRect(0, 0, W, H)

    // 2) Optional backing plate
    if (design.background.id !== 'none') {
      ctx.save()
      const plateStyles = {
        clear: { fill: 'rgba(225, 248, 255, 0.14)', stroke: 'rgba(210, 245, 255, 0.35)' },
        black: { fill: 'rgba(5, 7, 11, 0.82)', stroke: 'rgba(255, 255, 255, 0.12)' },
        white: { fill: 'rgba(250, 251, 252, 0.88)', stroke: 'rgba(0, 0, 0, 0.12)' },
        wood: { fill: '#7c5333', stroke: 'rgba(255, 255, 255, 0.15)' },
        mirror: { fill: 'rgba(210, 228, 236, 0.48)', stroke: 'rgba(255, 255, 255, 0.45)' },
      }
      const palette = plateStyles[design.background.id] || {
        fill: 'rgba(10, 14, 20, 0.84)',
        stroke: 'rgba(255, 255, 255, 0.14)',
      }
      ctx.fillStyle = palette.fill
      ctx.strokeStyle = palette.stroke
      ctx.lineWidth = Math.max(1, 2 * unitScale)
      const px = W * 0.14
      const py = H * 0.14
      const pw = W * 0.72
      const ph = H * 0.72
      const radius =
        design.background.id === 'capsule'
          ? ph / 2
          : design.background.id === 'circle' || design.background.id === 'oval'
            ? Math.min(pw, ph) / 2
            : 18 * unitScale
      roundedRectPath(px, py, pw, ph, radius)
      ctx.fill()
      ctx.stroke()
      ctx.restore()
    }

    // 3) Optional uploaded logo
    if (design.logo) {
      const logoImg = await loadImage(design.logo)
      if (logoImg) {
        const logoW = 140 * unitScale * ((design.logoSize || 100) / 100)
        const logoH = (logoImg.height / Math.max(logoImg.width, 1)) * logoW
        const lx = (design.logoX / 100) * W - logoW / 2
        const ly = (design.logoY / 100) * H - logoH / 2
        ctx.save()
        ctx.shadowColor = 'rgba(255, 255, 255, 0.5)'
        ctx.shadowBlur = 12 * unitScale
        ctx.drawImage(logoImg, lx, ly, logoW, logoH)
        ctx.restore()
      }
    }

    // Helpers for letter-spaced text
    const measureSpaced = (text, spacing) => {
      const chars = Array.from(text)
      if (!chars.length) return 0
      if (!spacing) return ctx.measureText(text).width
      return (
        chars.reduce((sum, ch) => sum + ctx.measureText(ch).width, 0) +
        Math.max(0, chars.length - 1) * spacing
      )
    }

    const drawSpaced = (text, startX, y, spacing) => {
      if (!spacing) {
        ctx.fillText(text, startX, y)
        return
      }
      let cursor = startX
      for (const ch of Array.from(text)) {
        ctx.fillText(ch, cursor, y)
        cursor += ctx.measureText(ch).width + spacing
      }
    }

    // 4) Render neon lines
    const iconItem = iconLibrary.find((item) => item.id === design.icon)
    const scaleFactor = (design.previewScale || 100) / 100
    const lineMetrics = previewLines.map((line, lineIdx) => {
      const baseSize = getBaseWordSize(line.text, previewLines.length) * 1.45 * unitScale
      const parts = line.text.split(/(\s+)/).filter(Boolean)
      let wordCursor = 0
      const items = []

      if (design.icon !== 'none' && design.iconPlacement === 'before' && lineIdx === 0 && iconItem?.char) {
        const iconPx = (baseSize * design.iconSize) / 100
        ctx.font = `400 ${iconPx}px Arial, sans-serif`
        items.push({
          type: 'icon',
          text: iconItem.char,
          color: design.iconColor.value,
          fontSize: iconPx,
          fontSpec: `400 ${iconPx}px Arial, sans-serif`,
          width: ctx.measureText(iconItem.char).width + iconPx * 0.28,
        })
      }

      parts.forEach((part) => {
        if (/^\s+$/.test(part)) {
          items.push({
            type: 'space',
            width: baseSize * 0.35 * part.length,
          })
          return
        }
        const word = line.words[wordCursor] || createWord(part)
        wordCursor += 1
        const fontSize = (baseSize * word.size) / 100
        const fontSpec = `${word.italic ? 'italic' : 'normal'} ${word.weight} ${fontSize}px ${getFontFamilyStack(word.font)}`
        const spacing = (Number(word.letterSpacing) || 0) * 1.35 * unitScale
        ctx.font = fontSpec
        items.push({
          type: 'word',
          text: part,
          word,
          fontSize,
          fontSpec,
          spacing,
          width: measureSpaced(part, spacing),
        })
      })

      if (design.icon !== 'none' && design.iconPlacement === 'after' && lineIdx === 0 && iconItem?.char) {
        const iconPx = (baseSize * design.iconSize) / 100
        ctx.font = `400 ${iconPx}px Arial, sans-serif`
        items.push({
          type: 'icon',
          text: iconItem.char,
          color: design.iconColor.value,
          fontSize: iconPx,
          fontSpec: `400 ${iconPx}px Arial, sans-serif`,
          width: ctx.measureText(iconItem.char).width + iconPx * 0.28,
        })
      }

      const rawWidth = items.reduce((sum, item) => sum + item.width, 0)
      const fit = Math.min(1, (W * 0.8) / Math.max(rawWidth, 1))
      const rowHeight = baseSize * (line.lineSpacing || 1) * fit * 1.18

      return { line, items, rawWidth, fit, rowHeight }
    })

    const totalHeight = lineMetrics.reduce((sum, m) => sum + m.rowHeight, 0)
    let currentY = H / 2 - totalHeight / 2 + (design.offsetY || 0) * 1.4 * unitScale

    ctx.save()
    ctx.translate(W / 2 + (design.offsetX || 0) * 1.4 * unitScale, H / 2)
    ctx.scale(scaleFactor, scaleFactor)
    ctx.translate(-W / 2, -H / 2)
    ctx.textBaseline = 'middle'
    ctx.textAlign = 'left'

    lineMetrics.forEach(({ line, items, rawWidth, fit, rowHeight }) => {
      const y = currentY + rowHeight / 2
      currentY += rowHeight

      const renderedWidth = rawWidth * fit
      let cursorX =
        line.align === 'left'
          ? W * 0.1
          : line.align === 'right'
            ? W * 0.9 - renderedWidth
            : (W - renderedWidth) / 2

      items.forEach((item) => {
        const itemW = item.width * fit
        if (item.type === 'space') {
          cursorX += itemW
          return
        }

        ctx.save()
        const centerX = cursorX + itemW / 2
        ctx.translate(centerX, y)
        if (item.type === 'word') {
          if (item.word.rotate) ctx.rotate((item.word.rotate * Math.PI) / 180)
          if (item.word.skew) ctx.transform(1, 0, Math.tan((item.word.skew * Math.PI) / 180), 1, 0, 0)
        }
        ctx.scale(fit, fit)
        ctx.font = item.fontSpec
        const drawX = -item.width / 2

        const glowColor = item.type === 'icon' ? item.color : item.word.color.value
        const spacing = item.type === 'word' ? item.spacing : 0

        if (neonOn) {
          ctx.shadowOffsetX = 0
          ctx.shadowOffsetY = 0

          ctx.fillStyle = glowColor
          ctx.shadowColor = glowColor
          ctx.shadowBlur = 46 * unitScale
          drawSpaced(item.text, drawX, 0, spacing)

          ctx.shadowBlur = 20 * unitScale
          drawSpaced(item.text, drawX, 0, spacing)

          ctx.shadowBlur = 8 * unitScale
          ctx.fillStyle = '#ffffff'
          drawSpaced(item.text, drawX, 0, spacing)
        } else {
          ctx.shadowColor = 'rgba(0, 0, 0, 0.7)'
          ctx.shadowBlur = 6 * unitScale
          ctx.shadowOffsetY = 3 * unitScale
          ctx.fillStyle = 'rgba(232, 238, 246, 0.88)'
          drawSpaced(item.text, drawX, 0, spacing)
        }

        ctx.restore()
        cursorX += itemW
      })
    })

    ctx.restore()

    // 5) Optional subtle studio footer watermark
    if (includeWatermark) {
      ctx.save()
      ctx.fillStyle = 'rgba(5, 7, 11, 0.64)'
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)'
      ctx.lineWidth = 1
      roundedRectPath(28, H - 64, 178, 36, 10)
      ctx.fill()
      ctx.stroke()

      ctx.font = '700 15px Poppins, sans-serif'
      ctx.fillStyle = '#91edff'
      ctx.textBaseline = 'middle'
      ctx.fillText('TWINSLED', 46, H - 46)

      const metaText = `${sizeLabel}  •  ${design.selectedEnvironment.name}`
      ctx.font = '600 13px Poppins, sans-serif'
      const metaW = ctx.measureText(metaText).width + 32
      roundedRectPath(W - metaW - 28, H - 64, metaW, 36, 10)
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = '#dce4ec'
      ctx.fillText(metaText, W - metaW - 12, H - 46)
      ctx.restore()
    }

    return canvas
  }

  const downloadPreviewImage = async () => {
    if (!previewLines.length || downloadingPreview) return

    setDownloadingPreview(true)
    try {
      const canvas = await renderPreviewCanvas(1200, 800, true)
      if (!canvas) {
        showNotice('Önizleme oluşturulamadı.')
        return
      }

      const triggerDownload = (href, revokeAfter) => {
        const link = document.createElement('a')
        link.href = href
        link.download = 'twinsled-neon-tasarim.png'
        document.body.appendChild(link)
        link.click()
        link.remove()
        if (revokeAfter) {
          window.setTimeout(() => URL.revokeObjectURL(href), 1000)
        }
      }

      if (canvas.toBlob) {
        canvas.toBlob((blob) => {
          if (blob) {
            triggerDownload(URL.createObjectURL(blob), true)
            showNotice('Önizleme görseli indirildi.')
          } else {
            triggerDownload(canvas.toDataURL('image/png'), false)
            showNotice('Önizleme görseli indirildi.')
          }
        }, 'image/png')
      } else {
        triggerDownload(canvas.toDataURL('image/png'), false)
        showNotice('Önizleme görseli indirildi.')
      }
    } catch {
      showNotice('Görsel indirilemedi, lütfen tekrar dene.')
    } finally {
      setDownloadingPreview(false)
    }
  }

  const addDesignToCart = async () => {
    if (!previewLines.length) return

    const cartLines = previewLines.map((line) => line.text)
    const wordStyles = previewLines.map((line) =>
      line.words.map((word) => ({
        text: word.text,
        color: word.color,
        font: word.font,
        size: word.size,
        weight: word.weight,
        italic: word.italic,
        letterSpacing: word.letterSpacing,
        rotate: word.rotate,
        skew: word.skew,
      })),
    )

    let previewImage = design.selectedEnvironment.image
    try {
      const thumbCanvas = await renderPreviewCanvas(480, 320, false)
      if (thumbCanvas) {
        previewImage = thumbCanvas.toDataURL('image/jpeg', 0.82)
      }
    } catch {
      // Fallback to environment wall image
    }

    const previewUrl = buildDesignShareUrl(design)

    addToCart({
      productId: `custom-${Date.now()}`,
      name: 'Özel Neon Tasarım',
      category: 'Özel Tasarım',
      image: previewImage,
      fallbackImage: design.selectedEnvironment.image,
      previewUrl,
      color: previewLines[0]?.words[0]?.color || neonColors[4],
      colors: previewLines.map((line) => line.words[0]?.color || line.color),
      fonts: previewLines.map((line) => line.words[0]?.font || line.font),
      lines: cartLines,
      wordStyles,
      size: {
        name: sizeLabel,
        value: sizeLabel,
        multiplier: Math.max(1, Math.min((design.customWidth * design.customHeight) / (100 * 35), 2.8)),
      },
      quantity: design.quantity,
      totalPrice: estimatedPrice,
      background: design.background,
      environment: design.selectedEnvironment.name,
      icon: design.icon,
      logo: Boolean(design.logo),
    })

    showNotice('Tasarım sepete eklendi.')
  }

  const currentLineText = activeLine?.text || ''

  useEffect(() => {
    const input = textInputRef.current
    if (!input) return

    input.focus()
    requestAnimationFrame(() => {
      const end = input.value.length
      input.setSelectionRange(end, end)
    })
  }, [design.activeLine])

  const visibleFonts = fonts.filter((font) =>
    font.name.toLowerCase().includes(fontSearch.toLowerCase()),
  )
  const fontItems = showAllFonts ? visibleFonts : visibleFonts.slice(0, 10)
  const activeColor = activeWord?.color || activeLine?.color || neonColors[4]
  const activeFont = activeWord?.font || activeLine?.font || fonts[2]
  const styleTargetWord = activeWord || activeLine?.words?.[0] || null

  const productionWarnings = useMemo(() => {
    const warnings = []
    if (totalTextLength > 55) warnings.push('Metin oldukça uzun; genişlik/ölçü yeniden değerlendirilmelidir.')
    if (previewLines.length > 5) warnings.push('5 satırdan fazla tasarımlar üretimde daha küçük yazı gerektirebilir.')
    if (styleTargetWord && styleTargetWord.size < 75) warnings.push('Seçili kelimenin boyutu normalden küçük.')
    if (design.customWidth < 50 || design.customHeight < 20) warnings.push('Ölçü çok küçük; üretim uygunluğu teyit edilmelidir.')
    return warnings
  }, [styleTargetWord, design.customHeight, design.customWidth, previewLines.length, totalTextLength])

  const setLogoPosition = (x, y) => {
    setDesign((current) => ({
      ...current,
      logoX: Math.max(5, Math.min(95, x)),
      logoY: Math.max(5, Math.min(95, y)),
    }))
  }

  // Türkçe harfleri tek Unicode karakteri olarak bırakıyoruz.
  // Önce seçili neon fontu denenir; o fontta ilgili Türkçe glif yoksa
  // getFontFamilyStack ile eşleştirilmiş yardımcı font yalnızca o harfi çizer.
  // Birleşik aksan veya elle konumlandırılmış nokta kullanılmadığı için işaretler kaymaz.
  const renderTurkishText = (value = '') => value

  const handleLogoPointerDown = (event) => {
    if (!design.logo) return
    const mount = event.currentTarget.closest('.designer-mount')
    if (!mount) return

    event.preventDefault()
    const rect = mount.getBoundingClientRect()

    const handleMove = (moveEvent) => {
      const x = ((moveEvent.clientX - rect.left) / rect.width) * 100
      const y = ((moveEvent.clientY - rect.top) / rect.height) * 100
      setLogoPosition(x, y)
    }

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerup', handleUp)
    }

    window.addEventListener('pointermove', handleMove)
    window.addEventListener('pointerup', handleUp, { once: true })
  }

  const renderNeonLines = (isFullscreen = false) => (
    <div
      className={`designer-neon ${isFullscreen ? 'designer-neon--fullscreen' : ''} ${!neonOn ? 'designer-neon--off' : ''}`}
      style={{
        transform: `translate(${design.offsetX}px, ${design.offsetY}px) scale(${design.previewScale / 100})`,
        filter: neonOn ? `brightness(${design.brightness / 100})` : 'none',
      }}
    >
      {previewLines.length === 0 && (
        <button
          type="button"
          className="designer-neon__placeholder"
          onClick={focusVisibleTextInput}
          style={{
            color: activeColor.value,
            fontFamily: getFontFamilyStack(activeFont),
            '--word-rgb': activeColor.glow,
          }}
        >
          <span>Metnini Yaz</span>
          <small>Seçtiğin renk ve font burada anında parlar</small>
        </button>
      )}
      {previewLines.map((line) => {
        const originalIndex = lines.findIndex((item) => item.id === line.id)
        const baseSize = getBaseWordSize(line.text, previewLines.length)
        const icon = iconLibrary.find((item) => item.id === design.icon)

        // Satırın gerçek içerik uzunluğuna göre neon yazıyı preview içine sığdır.
        // Bu sayede uzun metinler sağdan/ soldan taşmaz.
        const parts = line.text.split(/(\s+)/).filter(Boolean)
        let estimatedWidth = 0

        parts.forEach((part) => {
          if (/^\s+$/.test(part)) {
            estimatedWidth += baseSize * 0.35 * part.length
            return
          }

          const wordIndex = line.words.findIndex((word) => word.text === part)
          const word = line.words[wordIndex] || createWord(part)
          const wordFontSize = (baseSize * word.size) / 100
          const spacing = Math.abs(Number(word.letterSpacing) || 0)
          estimatedWidth += (part.length * wordFontSize * 0.68) + (part.length * spacing)
        })

        if (design.icon !== 'none' && icon && previewLines.length > 0) {
          estimatedWidth += (baseSize * design.iconSize) / 100 * 0.9
        }

        const availableWidth = isFullscreen ? 1120 : 340
        const fitScale = Math.min(
          1,
          availableWidth / Math.max(estimatedWidth + 28, 1),
        )
        const safeScale = Math.max(
          isFullscreen ? 0.42 : 0.55,
          fitScale,
        )

        return (
          <div
            key={line.id}
            className={`designer-neon__line designer-neon__line--${line.align}`}
            onClick={() =>
              commit((current) => ({
                ...current,
                activeLine: originalIndex,
                activeWord: null,
              }))
            }
            style={{
              lineHeight: line.lineSpacing,
            }}
          >
            {design.icon !== 'none' && design.iconPlacement === 'before' && originalIndex === 0 && icon && (
              <span
                className="designer-neon__icon"
                style={{
                  color: design.iconColor.value,
                  fontSize: `${((baseSize * design.iconSize) / 100) * safeScale}px`,
                }}
              >
                {icon.char}
              </span>
            )}

            {(() => {
              let wordIndex = 0

              return line.text.split(/(\s+)/).map((part, partIndex) => {
                if (!part) return null

                if (/^\s+$/.test(part)) {
                  const spaceWidth = baseSize * 0.35 * safeScale * part.length

                  return (
                    <span
                      key={`space-${line.id}-${partIndex}`}
                      className="designer-neon__space"
                      aria-hidden="true"
                      style={{
                        width: `${spaceWidth}px`,
                        minWidth: `${spaceWidth}px`,
                      }}
                    >
                      {part}
                    </span>
                  )
                }

                const currentWordIndex = wordIndex
                const word = line.words[currentWordIndex] || createWord(part)
                wordIndex += 1

                const isActive =
                  design.activeWord !== null &&
                  originalIndex === design.activeLine &&
                  currentWordIndex === design.activeWord

                const fittedFontSize =
                  ((baseSize * word.size) / 100) * safeScale
                const fittedLetterSpacing =
                  (Number(word.letterSpacing) || 0) * safeScale

                return (
                  <button
                    key={word.id || `word-${line.id}-${partIndex}`}
                    type="button"
                    className={`designer-neon__word ${isActive ? 'is-active' : ''}`}
                    onClick={(event) => {
                      event.stopPropagation()
                      commit((current) => ({
                        ...current,
                        activeLine: originalIndex,
                        activeWord:
                          current.activeLine === originalIndex && current.activeWord === currentWordIndex
                            ? null
                            : currentWordIndex,
                      }))
                    }}
                    style={{
                      color: word.color.value,
                      fontFamily: getFontFamilyStack(word.font),
                      fontSize: `${fittedFontSize}px`,
                      fontWeight: word.weight,
                      fontStyle: word.italic ? 'italic' : 'normal',
                      letterSpacing: `${fittedLetterSpacing}px`,
                      transform: `rotate(${word.rotate}deg) skewX(${word.skew}deg)`,
                      '--word-rgb': word.color.glow,
                    }}
                  >
                    {renderTurkishText(part)}
                  </button>
                )
              })
            })()}

            {design.icon !== 'none' && design.iconPlacement === 'after' && originalIndex === 0 && icon && (
              <span
                className="designer-neon__icon"
                style={{
                  color: design.iconColor.value,
                  fontSize: `${((baseSize * design.iconSize) / 100) * safeScale}px`,
                }}
              >
                {icon.char}
              </span>
            )}
          </div>
        )
      })}
    </div>
  )

  const renderTextEditor = (className = '') => (
    <div className={`control-section designer-text-editor ${className}`}>
      <div className="control-section__title">
        <div className="control-icon"><Type size={17} /></div>
        <div>
          <span>METİN</span>
          <strong>Enter ile yeni satır · Önizlemeden kelime seç</strong>
        </div>
      </div>
      <div className="text-input-wrapper">
        <textarea
          ref={textInputRef}
          value={currentLineText}
          maxLength={250}
          onChange={(event) => setLineText(event.target.value.replace(/[\r\n]+/g, ' '))}
          onKeyDown={handleTextKeyDown}
          placeholder="Metnini yaz... Enter ile yeni satır"
          rows={3}
          inputMode="text"
          enterKeyHint="next"
        />
      </div>
      <div className="text-stats">
        Aktif satır {design.activeLine + 1} / {lines.length} • {currentLineText.trim().length}/250 karakter
      </div>
      <div className="designer-line-bar">
        {lines.map((line, index) => (
          <button
            key={line.id}
            type="button"
            className={`designer-line-pill ${index === design.activeLine ? 'is-active' : ''}`}
            onClick={() =>
              commit((current) => ({
                ...current,
                activeLine: index,
                activeWord: null,
              }))
            }
          >
            Satır {index + 1}
          </button>
        ))}
        {lines.length < 6 && (
          <button
            type="button"
            className="designer-line-pill designer-line-pill--add"
            onClick={createNextLine}
          >
            <Plus size={12} />
            Satır Ekle
          </button>
        )}
        {lines.length > 1 && (
          <button
            type="button"
            className="designer-line-pill designer-line-pill--delete"
            onClick={removeActiveLine}
            aria-label="Aktif satırı sil"
            title="Aktif satırı sil"
          >
            <Trash2 size={12} />
          </button>
        )}
      </div>
    </div>
  )

  const backgroundStyle = {
    '--background-class': design.background.className,
  }

  return (
    <main className="designer-page">
      <div className="designer-page__background" />

      <div className="designer">
        <header className="designer-header">
          <div>
            <div className="designer-header__eyebrow">
              <Sparkles size={15} />
              <span>NEON STUDIO / DESIGN LAB</span>
            </div>
            <h1>
              Neon Tabela <span>Tasarım Stüdyosu</span>
            </h1>
            <p>
              Yazını, kelimelerini, renklerini, ölçünü ve ikonunu tek ekranda tasarla. Önizlemeyi anında gör ve hazır olduğunda sepete gönder.
            </p>
          </div>

          <div className="designer-header__actions">
            <button className="designer-history" type="button" onClick={undo} disabled={!historyRef.current.length}>
              <Undo2 size={15} />
            </button>
            <button className="designer-history" type="button" onClick={redo} disabled={!futureRef.current.length}>
              <Redo2 size={15} />
            </button>
            <button className="designer-reset" type="button" onClick={resetDesign}>
              <RotateCcw size={16} />
              Sıfırla
            </button>
          </div>
        </header>

        {notice && (
          <div className="designer-toast">
            <Check size={15} />
            {notice}
          </div>
        )}

        <div className="designer-workflow-hint">Ctrl/Cmd + Z: geri al · Ctrl/Cmd + Shift + Z: ileri al · Esc: paneli kapat</div>

        <div className="designer-tabs designer-tabs--single">
          <button type="button" className="is-active" aria-current="page">
            <SlidersHorizontal size={15} />
            Tasarım
          </button>
        </div>

        <section
          className="designer-workspace"
          style={{ "--mobile-preview-height": `${mobilePreviewHeight}px` }}
        >
          <div className="designer-preview-card" ref={mobilePreviewRef}>
            <div className="designer-preview-sticky">
            <div className="designer-preview-card__top">
              <div className="designer-preview-card__status">
                <span className="status-dot" />
                <span>CANLI ÖNİZLEME</span>
              </div>

              <div className="designer-preview-card__top-controls">
                <button
                  type="button"
                  className={`neon-power-toggle ${neonOn ? 'is-on' : 'is-off'}`}
                  onClick={() => setNeonOn((current) => !current)}
                  aria-pressed={neonOn}
                  aria-label={neonOn ? 'Neon ışığını kapat' : 'Neon ışığını aç'}
                  title={neonOn ? 'Işığı kapat (kapalı görünüm)' : 'Işığı aç (neon görünüm)'}
                >
                  <Power size={13} />
                  <span>{neonOn ? 'ON' : 'OFF'}</span>
                </button>
                <div className="preview-mode-switch">
                  <button type="button" className={design.previewMode === 'desktop' ? 'is-active' : ''} onClick={() => updateSettings('previewMode', 'desktop')}>DESKTOP</button>
                  <button type="button" className={design.previewMode === 'mobile' ? 'is-active' : ''} onClick={() => updateSettings('previewMode', 'mobile')}>MOBILE</button>
                </div>
                <button type="button" onClick={() => moveEnvironment(-1)} aria-label="Önceki ortam"><ArrowLeft size={16} /></button>
                <button type="button" onClick={() => moveEnvironment(1)} aria-label="Sonraki ortam"><ArrowRight size={16} /></button>
                <button
                  type="button"
                  className="designer-top-download"
                  onClick={downloadPreviewImage}
                  disabled={!previewLines.length || downloadingPreview}
                  aria-label="Önizlemeyi görsel olarak indir"
                  title="Önizlemeyi PNG indir"
                >
                  <Download size={15} />
                </button>
                <button type="button" onClick={() => setFullscreen(true)} aria-label="Tam ekran"><Maximize2 size={16} /></button>
              </div>
            </div>

            <div className={`designer-scene designer-scene--${design.previewMode}`} style={backgroundStyle}>
              <img src={design.selectedEnvironment.image} alt={design.selectedEnvironment.name} className="designer-scene__image" />
              <div className="designer-scene__overlay" />

              <div className={`designer-mount designer-mount--${design.background.className}`}>
                {design.logo && (
                  <img
                    src={design.logo}
                    alt="Yüklenen logo"
                    className="designer-uploaded-logo"
                    onPointerDown={handleLogoPointerDown}
                    style={{
                      left: `${design.logoX}%`,
                      top: `${design.logoY}%`,
                      width: `${110 * ((design.logoSize || 100) / 100)}px`,
                    }}
                  />
                )}
                {renderNeonLines()}
              </div>

              <div className="designer-scene__environment">
                <div><span>DUVAR</span><strong>{design.selectedEnvironment.name}</strong></div>
                <span>{design.selectedEnvironment.type}</span>
              </div>

              <div className="designer-scene__scale">
                <Ruler size={12} />
                <span>{sizeLabel}</span>
              </div>
            </div>
            </div>
          </div>
          <div className="designer-mobile-preview-spacer" aria-hidden="true" />

          {renderTextEditor('designer-mobile-text-editor')}

            <div className={`environment-selector ${showEnvironmentPanel ? 'is-open' : ''}`}>
              <input
                ref={wallInputRef}
                type="file"
                accept="image/*"
                onChange={handleCustomWallUpload}
                hidden
              />
              <button
                type="button"
                className="environment-selector__toggle"
                onClick={() => setShowEnvironmentPanel((current) => !current)}
                aria-expanded={showEnvironmentPanel}
              >
                <span>
                  <small>ORTAM</small>
                  <strong>Duvarını seç veya fotoğraf yükle</strong>
                  <em>{design.selectedEnvironment.name}</em>
                </span>
                <ChevronDown size={18} className="environment-selector__chevron" />
              </button>

              {showEnvironmentPanel && (
                <div className="environment-selector__panel">
                  <div className="environment-selector__heading">
                    <span>ORTAM SEÇENEKLERİ</span>
                    <strong>Bir duvar seç veya kendi fotoğrafını yükle</strong>
                  </div>

                  <div className="custom-wall-row">
                    <button
                      type="button"
                      className="custom-wall-upload"
                      onClick={() => wallInputRef.current?.click()}
                    >
                      <Upload size={15} />
                      <span>Kendi Duvar Fotoğrafını Yükle</span>
                    </button>

                    {design.selectedEnvironment.id === 'custom-wall' && (
                      <button
                        type="button"
                        className="custom-wall-clear"
                        onClick={clearCustomWall}
                        aria-label="Özel duvarı kaldır"
                        title="Özel duvarı kaldır"
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>

                  <div className="environment-grid">
                    {environments.map((environment) => (
                      <button key={environment.id} type="button" className={`environment-item ${design.selectedEnvironment.id === environment.id ? 'is-active' : ''}`} onClick={() => chooseEnvironment(environment)}>
                        <img src={environment.image} alt={environment.name} />
                        <span>{environment.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

          <aside className="designer-controls">
            <div className="controls-heading">
              <div>
                <span className="control-label">KENDİN TASARLA</span>
                <h2>Her detayı sen belirle</h2>
              </div>
              <div className="controls-heading__icon"><Sparkles size={18} /></div>
            </div>

            {renderTextEditor('designer-desktop-text-editor')}

            <div className="control-section">
              <div className="control-section__title">
                <div className="control-icon"><Type size={17} /></div>
                <div>
                  <span>KELİMELER</span>
                  <strong>{activeWord ? `${activeWord.text} seçili (tek kelime)` : 'Tüm cümle · Tek kelime için seç'}</strong>
                </div>
              </div>

              {activeLine?.words.length ? (
                <div className="word-picker">
                  <button
                    type="button"
                    className={design.activeWord === null ? 'is-active' : ''}
                    onClick={() => commit((current) => ({ ...current, activeWord: null }))}
                  >
                    <span>Tümü</span>
                    <i style={{ background: activeColor.value, boxShadow: `0 0 8px ${activeColor.value}` }} />
                  </button>
                  {activeLine.words.map((word, index) => (
                    <button
                      key={word.id}
                      type="button"
                      className={index === design.activeWord ? 'is-active' : ''}
                      onClick={() =>
                        commit((current) => ({
                          ...current,
                          activeWord: current.activeWord === index ? null : index,
                        }))
                      }
                    >
                      <span>{word.text}</span>
                      <i style={{ background: word.color.value, boxShadow: `0 0 8px ${word.color.value}` }} />
                    </button>
                  ))}
                </div>
              ) : (
                <div className="control-empty">Bu satıra kelime eklemek için metin yaz.</div>
              )}
            </div>

            <div className="control-section">
              <div className="control-section__title">
                <div className="control-icon"><Palette size={17} /></div>
                <div><span>RENK</span><strong>{activeWord ? `${activeWord.text} rengi` : 'Tüm cümle rengi'}</strong></div>
              </div>

              <div className="color-grid">
                {neonColors.map((color) => (
                  <button key={color.name} type="button" className={`color-option ${activeColor.name === color.name ? 'is-active' : ''}`} onClick={() => updateWordColor(color)}>
                    <span className="color-option__dot" style={{ background: color.value, boxShadow: `0 0 14px ${color.value}` }} />
                    <span>{color.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="control-section">
              <div className="control-section__title">
                <div className="control-icon"><Type size={17} /></div>
                <div>
                  <span>FONT</span>
                  <strong>{activeWord ? `${activeWord.text} · ${activeFont.name}` : `Tüm cümle · ${activeFont.name}`}</strong>
                </div>
              </div>

              <input className="font-search" value={fontSearch} onChange={(event) => setFontSearch(event.target.value)} placeholder="Font ara..." />
              <div className="font-grid">
                {fontItems.map((font) => (
                  <button key={font.name} type="button" className={`font-option ${activeFont.name === font.name ? 'is-active' : ''}`} onClick={() => updateWordFont(font)} style={{ fontFamily: getFontFamilyStack(font) }}>
                    <span>{font.name}</span>
                  </button>
                ))}
              </div>
              <button type="button" className="font-show-more" onClick={() => setShowAllFonts((value) => !value)}>
                {showAllFonts ? 'Daha az göster' : `Tüm fontları göster (${visibleFonts.length})`}
              </button>
            </div>

            <div className="control-section">
              <div className="control-section__title">
                <div className="control-icon"><SlidersHorizontal size={17} /></div>
                <div><span>KELİME STİLİ</span><strong>{activeWord ? `${activeWord.text} ince ayarı` : 'Tüm cümle ince ayarı'}</strong></div>
              </div>

              {styleTargetWord ? (
                <>
                  <div className="style-row style-row--split">
                    <label>Boyut <strong>%{styleTargetWord.size}</strong><input type="range" min="60" max="145" value={styleTargetWord.size} onChange={(event) => updateActiveWord('size', Number(event.target.value))} /></label>
                    <label>Kalınlık <strong>{styleTargetWord.weight}</strong><input type="range" min="300" max="700" step="100" value={styleTargetWord.weight} onChange={(event) => updateActiveWord('weight', Number(event.target.value))} /></label>
                  </div>

                  <label className="style-range">Harf aralığı <strong>{styleTargetWord.letterSpacing}px</strong><input type="range" min="-2" max="10" step="0.5" value={styleTargetWord.letterSpacing} onChange={(event) => updateActiveWord('letterSpacing', Number(event.target.value))} /></label>
                  <label className="style-range">Döndürme <strong>{styleTargetWord.rotate}°</strong><input type="range" min="-15" max="15" value={styleTargetWord.rotate} onChange={(event) => updateActiveWord('rotate', Number(event.target.value))} /></label>
                  <label className="style-range">Eğme <strong>{styleTargetWord.skew}°</strong><input type="range" min="-20" max="20" value={styleTargetWord.skew} onChange={(event) => updateActiveWord('skew', Number(event.target.value))} /></label>

                  <div className="toggle-row">
                    <button type="button" className={styleTargetWord.weight >= 600 ? 'is-active' : ''} onClick={() => updateActiveWord('weight', styleTargetWord.weight >= 600 ? 400 : 700)}><Bold size={15} /> Kalın</button>
                    <button type="button" className={styleTargetWord.italic ? 'is-active' : ''} onClick={() => updateActiveWord('italic', !styleTargetWord.italic)}><Italic size={15} /> İtalik</button>
                  </div>
                </>
              ) : (
                <div className="control-empty">Önizlemeden veya kelime listesinden bir kelime seç.</div>
              )}
            </div>

            <div className="control-section">
              <div className="control-section__title">
                <div className="control-icon"><AlignCenter size={17} /></div>
                <div><span>HİZALAMA</span><strong>Satır düzeni</strong></div>
              </div>

              <div className="align-grid">
                <button type="button" className={activeLine?.align === 'left' ? 'is-active' : ''} onClick={() => updateLine('align', 'left')}><AlignLeft size={15} /> Sol</button>
                <button type="button" className={activeLine?.align === 'center' ? 'is-active' : ''} onClick={() => updateLine('align', 'center')}><AlignCenter size={15} /> Orta</button>
                <button type="button" className={activeLine?.align === 'right' ? 'is-active' : ''} onClick={() => updateLine('align', 'right')}><AlignRight size={15} /> Sağ</button>
              </div>
              <label className="style-range">Satır aralığı <strong>{activeLine?.lineSpacing.toFixed(2)}</strong><input type="range" min="0.75" max="1.6" step="0.05" value={activeLine?.lineSpacing || 1} onChange={(event) => updateLine('lineSpacing', Number(event.target.value))} /></label>
            </div>

            <div className="control-section">
              <div className="control-section__title">
                <div className="control-icon"><Move size={17} /></div>
                <div><span>KONUM</span><strong>Önizlemeyi yerleştir</strong></div>
              </div>
              <label className="style-range">Yatay <strong>{design.offsetX}px</strong><input type="range" min="-160" max="160" value={design.offsetX} onChange={(event) => updateSettings('offsetX', Number(event.target.value))} /></label>
              <label className="style-range">Dikey <strong>{design.offsetY}px</strong><input type="range" min="-120" max="120" value={design.offsetY} onChange={(event) => updateSettings('offsetY', Number(event.target.value))} /></label>
              <label className="style-range">Önizleme ölçeği <strong>%{design.previewScale}</strong><input type="range" min="75" max="125" value={design.previewScale} onChange={(event) => updateSettings('previewScale', Number(event.target.value))} /></label>
            </div>

            <div className="control-section">
              <div className="control-section__title">
                <div className="control-icon"><Ruler size={17} /></div>
                <div><span>ÖLÇÜ</span><strong>Müşteri ölçüsünü belirle</strong></div>
              </div>

              <div className="custom-size-pro">
                <div className="custom-size-pro__field">
                  <span>GENİŞLİK</span>
                  <div>
                    <input
                      type="number"
                      min="30"
                      max="500"
                      value={design.customWidth}
                      onChange={(event) => updateSettings('customWidth', Math.max(30, Math.min(500, Number(event.target.value) || 30)))}
                    />
                    <b>cm</b>
                  </div>
                </div>

                <div className="custom-size-pro__x">×</div>

                <div className="custom-size-pro__field">
                  <span>YÜKSEKLİK</span>
                  <div>
                    <input
                      type="number"
                      min="15"
                      max="250"
                      value={design.customHeight}
                      onChange={(event) => updateSettings('customHeight', Math.max(15, Math.min(250, Number(event.target.value) || 15)))}
                    />
                    <b>cm</b>
                  </div>
                </div>
              </div>

              <div className="size-live-info">
                <span>ÖNİZLEME ÖLÇEK ORANI</span>
                <strong>{Math.round((design.customWidth / Math.max(design.customHeight, 1)) * 10) / 10} : 1</strong>
              </div>
              <p className="control-helper">30–500 cm genişlik, 15–250 cm yükseklik. Üretim ölçüsü sipariş öncesi teyit edilir.</p>
            </div>

            <div className="control-section">
              <div className="control-section__title">
                <div className="control-icon"><Sparkles size={17} /></div>
                <div><span>İKON</span><strong>Hazır sembol ekle</strong></div>
              </div>
              <div className="icon-grid">
                {iconLibrary.map((icon) => (
                  <button key={icon.id} type="button" className={design.icon === icon.id ? 'is-active' : ''} onClick={() => chooseIcon(icon.id)} title={icon.label}>
                    <span style={{ color: design.iconColor.value }}>{icon.char || '—'}</span>
                    <small>{icon.label}</small>
                  </button>
                ))}
              </div>
              {design.icon !== 'none' && (
                <>
                  <div className="icon-placement">
                    <button type="button" className={design.iconPlacement === 'before' ? 'is-active' : ''} onClick={() => updateSettings('iconPlacement', 'before')}>Önce</button>
                    <button type="button" className={design.iconPlacement === 'after' ? 'is-active' : ''} onClick={() => updateSettings('iconPlacement', 'after')}>Sonra</button>
                  </div>
                  <div className="mini-palette">
                    {neonColors.map((color) => (
                      <button key={color.name} type="button" className={design.iconColor.name === color.name ? 'is-active' : ''} style={{ background: color.value, boxShadow: `0 0 8px ${color.value}` }} onClick={() => updateSettings('iconColor', color)} aria-label={color.name} />
                    ))}
                  </div>
                  <label className="style-range">İkon boyutu <strong>%{design.iconSize}</strong><input type="range" min="60" max="140" value={design.iconSize} onChange={(event) => updateSettings('iconSize', Number(event.target.value))} /></label>
                </>
              )}
            </div>

            <div className="control-section">
              <div className="control-section__title">
                <div className="control-icon"><ShoppingCart size={17} /></div>
                <div><span>ADET</span><strong>{design.quantity} adet</strong></div>
              </div>
              <div className="quantity-selector">
                <button type="button" onClick={() => updateSettings('quantity', Math.max(1, design.quantity - 1))}><Minus size={15} /></button>
                <strong>{design.quantity}</strong>
                <button type="button" onClick={() => updateSettings('quantity', design.quantity + 1)}><Plus size={15} /></button>
              </div>
            </div>

            <div className="designer-summary">
              <div><span>TASARIM</span><strong>{previewLines.length} satır / {totalWords} kelime</strong></div>
              <div><span>ÖLÇÜ</span><strong>{sizeLabel}</strong></div>
              <div><span>ZEMİN</span><strong>{design.background.name}</strong></div>
            </div>

            {productionWarnings.length > 0 && (
              <div className="production-warning">
                <strong>ÜRETİM KONTROLÜ</strong>
                {productionWarnings.map((warning) => <span key={warning}>• {warning}</span>)}
              </div>
            )}

            <div className="save-design-row">
              <input value={saveName} onChange={(event) => setSaveName(event.target.value)} placeholder="Tasarım adı..." />
              <button type="button" onClick={saveDesign}><Save size={15} /> Kaydet</button>
            </div>

            <button
              type="button"
              className="designer-download-button"
              onClick={downloadPreviewImage}
              disabled={!previewLines.length || downloadingPreview}
            >
              <Download size={16} />
              {downloadingPreview ? 'Görsel hazırlanıyor...' : 'Önizlemeyi Görsel İndir (PNG)'}
            </button>

            <button type="button" className="designer-cart-button" onClick={addDesignToCart} disabled={!previewLines.length}><ShoppingCart size={18} /> Sepete Ekle <ArrowRight size={17} /></button>

            <div className="designer-whatsapp-grid">
              <button type="button" className="designer-whatsapp" onClick={() => sendWhatsApp('905439103247')} disabled={!previewLines.length}><MessageCircle size={16} /> WhatsApp 1</button>
              <button type="button" className="designer-whatsapp" onClick={() => sendWhatsApp('905439103246')} disabled={!previewLines.length}><MessageCircle size={16} /> WhatsApp 2</button>
            </div>

          </aside>
        </section>
      </div>

      {fullscreen && (
        <div className="designer-fullscreen">
          <button type="button" className="designer-fullscreen__close" onClick={() => setFullscreen(false)}><X size={16} /> Kapat</button>
          <div className="designer-fullscreen__scene">
            <img src={design.selectedEnvironment.image} alt={design.selectedEnvironment.name} />
            <div className="designer-fullscreen__overlay" />
            <div className={`designer-mount designer-mount--${design.background.className}`}>
              {design.logo && (
                <img
                  src={design.logo}
                  alt="Logo"
                  className="designer-uploaded-logo"
                  style={{
                    left: `${design.logoX}%`,
                    top: `${design.logoY}%`,
                    width: `${110 * ((design.logoSize || 100) / 100)}px`,
                  }}
                />
              )}
              {renderNeonLines(true)}
            </div>
          </div>
        </div>
      )}
    </main>
  )
}

function LayersIconFallback() {
  return <SlidersHorizontal size={17} />
}

function CopyIconFallback() {
  return <span className="copy-fallback">⧉</span>
}

function SunIconFallback() {
  return <span className="sun-fallback">☼</span>
}

export default Designer
