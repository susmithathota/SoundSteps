import { describe, expect, it } from 'vitest'
import { selectIndianEnglishVoice } from './speech'

const voices = [
  { default: true, lang: 'en-US', name: 'Default English' },
  { default: false, lang: 'en-IN', name: 'Indian English' },
  { default: false, lang: 'en-IN', name: 'Indian English Natural' },
  { default: false, lang: 'fr-FR', name: 'French Natural' },
]

describe('selectIndianEnglishVoice', () => {
  it('prefers a natural Indian English voice', () => {
    expect(selectIndianEnglishVoice(voices)?.name).toBe('Indian English Natural')
  })

  it('falls back to another English voice', () => {
    expect(selectIndianEnglishVoice([voices[0], voices[3]])?.lang).toBe('en-US')
  })
})
