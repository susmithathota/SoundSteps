export type PhonicsRuleId =
  | 'sh-digraph'
  | 'ch-digraph'
  | 'th-digraph'
  | 'closed-syllable-short-vowel'
  | 'ee-vowel-team'
  | 'consonant-blend'
  | 'oo-vowel-team'
  | 'long-i-silent-e'
  | 'long-a-silent-e'

export type PhonicsRule = {
  id: PhonicsRuleId
  title: string
  shortName: string
  explanation: string
  spokenRecap: string
}

export const phonicsRuleCatalog: Record<PhonicsRuleId, PhonicsRule> = {
  'sh-digraph': {
    id: 'sh-digraph',
    title: 'Sh two-letter sound',
    shortName: 'sh digraph rule',
    explanation: 'The sh sound is made by two letters working together: s and h.',
    spokenRecap: 'Sha uses s and h together.',
  },
  'ch-digraph': {
    id: 'ch-digraph',
    title: 'Ch two-letter sound',
    shortName: 'ch digraph rule',
    explanation: 'The ch sound is made by two letters working together: c and h.',
    spokenRecap: 'Cha uses c and h together.',
  },
  'th-digraph': {
    id: 'th-digraph',
    title: 'Th two-letter sound',
    shortName: 'th digraph rule',
    explanation: 'The th sound is made by two letters working together: t and h.',
    spokenRecap: 'Tha uses t and h together.',
  },
  'closed-syllable-short-vowel': {
    id: 'closed-syllable-short-vowel',
    title: 'Short vowel in a closed syllable',
    shortName: 'short vowel rule',
    explanation: 'When a vowel is followed by a consonant that closes the syllable, the vowel is usually short.',
    spokenRecap: 'A short vowel keeps its short sound inside a closed word.',
  },
  'ee-vowel-team': {
    id: 'ee-vowel-team',
    title: 'Ee vowel team',
    shortName: 'ee vowel team rule',
    explanation: 'Two e letters can work together as a vowel team to spell the long e sound.',
    spokenRecap: 'The long ee sound uses two e letters together.',
  },
  'consonant-blend': {
    id: 'consonant-blend',
    title: 'Consonant blend',
    shortName: 'blend rule',
    explanation: 'In a consonant blend, each consonant keeps its own sound and its own letter.',
    spokenRecap: 'In a blend, we hear both sounds and keep both letters.',
  },
  'oo-vowel-team': {
    id: 'oo-vowel-team',
    title: 'Oo vowel team',
    shortName: 'oo vowel team rule',
    explanation: 'Two o letters can work together as a vowel team to spell the long oo sound.',
    spokenRecap: 'The long oo sound uses two o letters together.',
  },
  'long-i-silent-e': {
    id: 'long-i-silent-e',
    title: 'Long vowel i with silent e',
    shortName: 'silent e rule',
    explanation: 'A silent e at the end can help i say its long vowel sound.',
    spokenRecap: 'A silent e helps i say eye.',
  },
  'long-a-silent-e': {
    id: 'long-a-silent-e',
    title: 'Long vowel a with silent e',
    shortName: 'silent e rule',
    explanation: 'A silent e at the end can help a say its long vowel sound.',
    spokenRecap: 'A silent e helps a say ay.',
  },
}

export function getPhonicsRules(ruleIds: PhonicsRuleId[]): PhonicsRule[] {
  return ruleIds.map((ruleId) => phonicsRuleCatalog[ruleId])
}

export function buildPhonicsRuleRecap(ruleIds: PhonicsRuleId[]): string {
  const rules = getPhonicsRules(ruleIds)
  if (rules.length === 0) return ''

  return `Rules we used. ${rules
    .map((rule, index) => `${index + 1}. ${rule.spokenRecap}`)
    .join(' ')}`
}
