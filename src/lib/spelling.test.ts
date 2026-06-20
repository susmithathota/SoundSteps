import { describe, expect, it } from 'vitest'
import { spellingLessons } from '../data/spellingLessons'
import {
  analyzeSpelling,
  buildSpellingFeedbackSpeech,
  buildSpellingGuideSegments,
  buildSpellingSlots,
  normalizeSpelling,
  spellForDisplay,
} from './spelling'

const shipLesson = spellingLessons[0]
const beeLesson = spellingLessons[3]
const bikeLesson = spellingLessons[6]

const expectedRuleIdsByWord = {
  ship: ['sh-digraph', 'closed-syllable-short-vowel'],
  chop: ['ch-digraph', 'closed-syllable-short-vowel'],
  thin: ['th-digraph', 'closed-syllable-short-vowel'],
  bee: ['ee-vowel-team'],
  green: ['consonant-blend', 'ee-vowel-team'],
  moon: ['oo-vowel-team'],
  bike: ['long-i-silent-e'],
  cake: ['long-a-silent-e'],
} as const

it('uses the requested spelling words in order', () => {
  expect(spellingLessons.map((lesson) => lesson.word)).toEqual([
    'ship',
    'chop',
    'thin',
    'bee',
    'green',
    'moon',
    'bike',
    'cake',
  ])
})

it('maps every spelling word to its saved rule catalog entries', () => {
  spellingLessons.forEach((lesson) => {
    expect(lesson.ruleIds).toEqual(expectedRuleIdsByWord[lesson.word])
    expect(analyzeSpelling(lesson, 'x').rules.map((rule) => rule.id)).toEqual(lesson.ruleIds)
  })
})

it('keeps chunk-level rule ids inside the lesson-level rule ids', () => {
  spellingLessons.forEach((lesson) => {
    lesson.chunks.forEach((chunk) => {
      chunk.ruleIds?.forEach((ruleId) => {
        expect(lesson.ruleIds).toContain(ruleId)
      })
    })
  })
})

it('keeps rules visual instead of reading them in the guide speech', () => {
  spellingLessons.forEach((lesson) => {
    const result = analyzeSpelling(lesson, 'x')
    const speech = buildSpellingFeedbackSpeech(result)

    expect(result.rules.map((rule) => rule.id)).toEqual(lesson.ruleIds)
    expect(speech).not.toContain('Rules we used')
    result.rules.forEach((rule) => {
      expect(speech).not.toContain(rule.spokenRecap)
    })
  })
})

it('teaches spelling choices without command language', () => {
  spellingLessons.forEach((lesson) => {
    lesson.chunks.forEach((chunk) => {
      expect(chunk.instruction).not.toMatch(/\b[Ww]rite\b/)
    })
  })
})

describe('normalizeSpelling', () => {
  it('keeps letters and ignores case, spaces, and punctuation', () => {
    expect(normalizeSpelling(' Gr-een! ')).toBe('green')
  })
})

describe('spellForDisplay', () => {
  it('shows a child-friendly letter build', () => {
    expect(spellForDisplay('ship')).toBe('s-h-i-p')
  })
})

describe('analyzeSpelling', () => {
  it('accepts the correct spelling', () => {
    expect(analyzeSpelling(beeLesson, 'BEE').outcome).toBe('correct')
  })

  it('teaches the correct build path without diagnosing the attempt', () => {
    const result = analyzeSpelling(shipLesson, 'sip')
    expect(result.outcome).toBe('incorrect')
    expect(result.title).toBe('Let’s build the spelling')
    expect(result.explanation).toContain('one sound chunk at a time')
    expect(result.explanation).not.toContain('missing')
    expect(result.explanation).not.toContain('sip')
  })

  it('uses the same neutral explanation for different incorrect attempts', () => {
    const result = analyzeSpelling(bikeLesson, 'bik')
    expect(result.explanation).toBe('The word is bike. We will build it one sound chunk at a time.')
  })

  it('does not count an empty answer', () => {
    expect(analyzeSpelling(beeLesson, '---').outcome).toBe('empty')
  })
})

describe('buildSpellingFeedbackSpeech', () => {
  it('narrates the correct spelling path without slash notation', () => {
    const speech = buildSpellingFeedbackSpeech(analyzeSpelling(shipLesson, 'sip'))

    expect(speech).toBe('Incorrect. sh. i. p. ship')
    expect(speech).not.toContain('/sh/')
    expect(speech).not.toContain('You wrote')
  })

  it('announces a correct answer before saying only the sounds', () => {
    const speech = buildSpellingFeedbackSpeech(analyzeSpelling(beeLesson, 'bee'))

    expect(speech).toBe('Correct. b. ee. bee')
  })

  it('teaches each requested word with concrete child-facing spelling choices', () => {
    const speechByWord = Object.fromEntries(
      spellingLessons.map((lesson) => [
        lesson.word,
        buildSpellingFeedbackSpeech(analyzeSpelling(lesson, 'x')),
      ]),
    )

    expect(speechByWord.ship).toBe('Incorrect. sh. i. p. ship')
    expect(speechByWord.chop).toBe('Incorrect. ch. o. p. chop')
    expect(speechByWord.thin).toBe('Incorrect. th. i. n. thin')
    expect(speechByWord.bee).toBe('Incorrect. b. ee. bee')
    expect(speechByWord.green).toBe('Incorrect. g, r. ee. n. green')
    expect(speechByWord.moon).toBe('Incorrect. m. oo. n. moon')
    expect(speechByWord.bike).toBe('Incorrect. b. i. k. bike')
    expect(speechByWord.cake).toBe('Incorrect. c. a. k. cake')
  })
})

describe('buildSpellingGuideSegments', () => {
  it('marks chunk segments so the UI can highlight them during playback', () => {
    const segments = buildSpellingGuideSegments(analyzeSpelling(shipLesson, 'sip'))

    expect(segments.map((segment) => segment.chunkIndex)).toEqual([
      0,
      1,
      2,
      undefined,
    ])
  })
})

describe('buildSpellingSlots', () => {
  function visibleLetters(revealedChunkIndex: number) {
    return buildSpellingSlots(bikeLesson, revealedChunkIndex)
      .map((slot) => slot.revealed ? slot.letter : '--')
  }

  it('reveals bike in the silent-e teaching sequence', () => {
    expect(visibleLetters(-1)).toEqual([])
    expect(visibleLetters(0)).toEqual(['b'])
    expect(visibleLetters(1)).toEqual(['b', 'i', '--', 'e'])
    expect(visibleLetters(2)).toEqual(['b', 'i', 'k', 'e'])
  })
})
