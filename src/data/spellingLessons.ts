import type { PhonicsRuleId } from './phonicsRules'

export type SpellingChunk = {
  letters: string
  sound: string
  spokenSound: string
  instruction: string
  spokenInstruction: string
  focus?: boolean
  ruleIds?: PhonicsRuleId[]
}

export type SpellingLesson = {
  id: string
  word: string
  sentence: string
  chunks: SpellingChunk[]
  focusPattern: string
  ruleIds: PhonicsRuleId[]
  rule: string
  hint: string
}

export const spellingLessons: SpellingLesson[] = [
  {
    id: 'spell-ship',
    word: 'ship',
    sentence: 'The ship sails on the sea.',
    chunks: [
      {
        letters: 'sh',
        sound: 'sh sound',
        spokenSound: 'sh',
        instruction: 'The sh sound is spelled with s and h together',
        spokenInstruction: 'Sha is spelled with s and h together',
        focus: true,
        ruleIds: ['sh-digraph'],
      },
      {
        letters: 'i',
        sound: 'short i',
        spokenSound: 'i',
        instruction: 'The short i sound is spelled i',
        spokenInstruction: 'The short ih sound is spelled i',
        ruleIds: ['closed-syllable-short-vowel'],
      },
      { letters: 'p', sound: 'p sound', spokenSound: 'p', instruction: 'The final p sound is spelled p', spokenInstruction: 'The final p sound is spelled p' },
    ],
    focusPattern: 'sh + short i',
    ruleIds: ['sh-digraph', 'closed-syllable-short-vowel'],
    rule: 'Build “ship” as sh, i, p. The letters s and h make one sh sound, and the final p closes the syllable so i stays short.',
    hint: 'Listen for sh, short i, and p. The sh sound uses two letters: s and h.',
  },
  {
    id: 'spell-chop',
    word: 'chop',
    sentence: 'We chop the vegetables carefully.',
    chunks: [
      {
        letters: 'ch',
        sound: 'ch sound',
        spokenSound: 'ch',
        instruction: 'The ch sound is spelled with c and h together',
        spokenInstruction: 'Cha is spelled with c and h together',
        focus: true,
        ruleIds: ['ch-digraph'],
      },
      {
        letters: 'o',
        sound: 'short o',
        spokenSound: 'o',
        instruction: 'The short o sound is spelled o',
        spokenInstruction: 'The short aw sound is spelled o',
        ruleIds: ['closed-syllable-short-vowel'],
      },
      { letters: 'p', sound: 'p sound', spokenSound: 'p', instruction: 'The final p sound is spelled p', spokenInstruction: 'The final p sound is spelled p' },
    ],
    focusPattern: 'ch + short o',
    ruleIds: ['ch-digraph', 'closed-syllable-short-vowel'],
    rule: 'Build “chop” as ch, o, p. The letters c and h make one ch sound, and the final p closes the syllable so o stays short.',
    hint: 'Listen for ch, short o, and p. The ch sound uses two letters: c and h.',
  },
  {
    id: 'spell-thin',
    word: 'thin',
    sentence: 'The book has thin pages.',
    chunks: [
      {
        letters: 'th',
        sound: 'th sound',
        spokenSound: 'th',
        instruction: 'The th sound is spelled with t and h together',
        spokenInstruction: 'Tha is spelled with t and h together',
        focus: true,
        ruleIds: ['th-digraph'],
      },
      {
        letters: 'i',
        sound: 'short i',
        spokenSound: 'i',
        instruction: 'The short i sound is spelled i',
        spokenInstruction: 'The short ih sound is spelled i',
        ruleIds: ['closed-syllable-short-vowel'],
      },
      { letters: 'n', sound: 'n sound', spokenSound: 'n', instruction: 'The final n sound is spelled n', spokenInstruction: 'The final n sound is spelled n' },
    ],
    focusPattern: 'th + short i',
    ruleIds: ['th-digraph', 'closed-syllable-short-vowel'],
    rule: 'Build “thin” as th, i, n. The letters t and h make one th sound, and the final n closes the syllable so i stays short.',
    hint: 'Listen for th, short i, and n. The th sound uses two letters: t and h.',
  },
  {
    id: 'spell-bee',
    word: 'bee',
    sentence: 'A bee lands on the flower.',
    chunks: [
      { letters: 'b', sound: 'b sound', spokenSound: 'b', instruction: 'The opening b sound is spelled b', spokenInstruction: 'The opening b sound is spelled b' },
      {
        letters: 'ee',
        sound: 'long e',
        spokenSound: 'ee',
        instruction: 'The long e sound is spelled with two e letters together',
        spokenInstruction: 'The long ee sound is spelled with two e letters together',
        focus: true,
        ruleIds: ['ee-vowel-team'],
      },
    ],
    focusPattern: 'ee vowel team',
    ruleIds: ['ee-vowel-team'],
    rule: 'Build “bee” as b, ee. The two e letters work together to make the long e sound.',
    hint: 'Listen for b and long e. Use the ee vowel team for the long e sound.',
  },
  {
    id: 'spell-green',
    word: 'green',
    sentence: 'The leaves are bright green.',
    chunks: [
      {
        letters: 'gr',
        sound: 'g and r blend',
        spokenSound: 'g, r',
        instruction: 'The g and r blend is spelled with g and r',
        spokenInstruction: 'The blended ga and ra sounds are spelled g and r',
        focus: true,
        ruleIds: ['consonant-blend'],
      },
      {
        letters: 'ee',
        sound: 'long e',
        spokenSound: 'ee',
        instruction: 'The long e sound is spelled with two e letters together',
        spokenInstruction: 'The long ee sound is spelled with two e letters together',
        focus: true,
        ruleIds: ['ee-vowel-team'],
      },
      { letters: 'n', sound: 'n sound', spokenSound: 'n', instruction: 'The final n sound is spelled n', spokenInstruction: 'The final n sound is spelled n' },
    ],
    focusPattern: 'gr blend + ee',
    ruleIds: ['consonant-blend', 'ee-vowel-team'],
    rule: 'Build “green” as gr, ee, n. Keep both letters in the gr blend, then use the ee vowel team for long e.',
    hint: 'Stretch it into gr, ee, n. Keep both blend letters and use two e letters for long e.',
  },
  {
    id: 'spell-moon',
    word: 'moon',
    sentence: 'The moon shines at night.',
    chunks: [
      { letters: 'm', sound: 'm sound', spokenSound: 'm', instruction: 'The opening m sound is spelled m', spokenInstruction: 'The opening m sound is spelled m' },
      {
        letters: 'oo',
        sound: 'long oo',
        spokenSound: 'oo',
        instruction: 'The long oo sound is spelled with two o letters together',
        spokenInstruction: 'The long oo sound is spelled with two o letters together',
        focus: true,
        ruleIds: ['oo-vowel-team'],
      },
      { letters: 'n', sound: 'n sound', spokenSound: 'n', instruction: 'The final n sound is spelled n', spokenInstruction: 'The final n sound is spelled n' },
    ],
    focusPattern: 'oo vowel team',
    ruleIds: ['oo-vowel-team'],
    rule: 'Build “moon” as m, oo, n. The two o letters work together to make the long oo sound.',
    hint: 'Listen for m, long oo, and n. Use the oo vowel team for the middle sound.',
  },
  {
    id: 'spell-bike',
    word: 'bike',
    sentence: 'I ride my bike to the park.',
    chunks: [
      { letters: 'b', sound: 'b sound', spokenSound: 'b', instruction: 'The opening b sound is spelled b', spokenInstruction: 'The opening b sound is spelled b' },
      {
        letters: 'i_e',
        sound: 'long i',
        spokenSound: 'i',
        instruction: 'The long i sound is spelled with i and a silent e',
        spokenInstruction: 'The long eye sound is spelled with i and a silent e',
        focus: true,
        ruleIds: ['long-i-silent-e'],
      },
      { letters: 'k', sound: 'k sound', spokenSound: 'k', instruction: 'The k sound is spelled k before the silent e', spokenInstruction: 'The k sound is spelled k before the silent e' },
    ],
    focusPattern: 'i + silent e',
    ruleIds: ['long-i-silent-e'],
    rule: 'Build “bike” as b, then i with silent e, then k before the silent e. The final e helps i say its long sound.',
    hint: 'Listen for b, long i, and k. Use i with silent e, placing k before the final e.',
  },
  {
    id: 'spell-cake',
    word: 'cake',
    sentence: 'We shared a slice of cake.',
    chunks: [
      { letters: 'c', sound: 'k sound', spokenSound: 'c', instruction: 'The opening k sound is spelled c', spokenInstruction: 'The opening k sound is spelled c' },
      {
        letters: 'a_e',
        sound: 'long a',
        spokenSound: 'a',
        instruction: 'The long a sound is spelled with a and a silent e',
        spokenInstruction: 'The long ay sound is spelled with a and a silent e',
        focus: true,
        ruleIds: ['long-a-silent-e'],
      },
      { letters: 'k', sound: 'k sound', spokenSound: 'k', instruction: 'The k sound is spelled k before the silent e', spokenInstruction: 'The k sound is spelled k before the silent e' },
    ],
    focusPattern: 'a + silent e',
    ruleIds: ['long-a-silent-e'],
    rule: 'Build “cake” as c, then a with silent e, then k before the silent e. The final e helps a say its long sound.',
    hint: 'Listen for k, long a, and k. Use a with silent e, placing k before the final e.',
  },
]
