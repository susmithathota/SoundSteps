type VoiceDescription = Pick<SpeechSynthesisVoice, 'default' | 'lang' | 'name'>

function voiceScore(voice: VoiceDescription): number {
  const language = voice.lang.toLocaleLowerCase('en-US')
  const name = voice.name.toLocaleLowerCase('en-US')
  let score = 0

  if (language === 'en-in') score += 100
  else if (language.startsWith('en')) score += 20

  if (name.includes('india') || name.includes('indian')) score += 45
  if (/natural|neural|premium|enhanced/.test(name)) score += 25
  if (/google|microsoft|siri/.test(name)) score += 10
  if (voice.default) score += 2

  return score
}

export function selectIndianEnglishVoice<T extends VoiceDescription>(
  voices: readonly T[],
): T | undefined {
  return [...voices]
    .filter((voice) => voice.lang.toLocaleLowerCase('en-US').startsWith('en'))
    .sort((left, right) => voiceScore(right) - voiceScore(left))[0]
}
