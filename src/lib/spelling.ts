import type { SpellingLesson } from '../data/spellingLessons'
import {
  buildPhonicsRuleRecap,
  getPhonicsRules,
  type PhonicsRule,
} from '../data/phonicsRules'

export type SpellingResult = {
  outcome: 'correct' | 'incorrect' | 'empty'
  title: string
  explanation: string
  attempt: string
  expected: string
  rule: string
  ruleRecap: string
  rules: PhonicsRule[]
  lesson: SpellingLesson
}

export type SpellingGuideSegment = {
  id: string
  text: string
  chunkIndex?: number
  revealAll?: boolean
}

export type SpellingBuildSlot = {
  letter: string
  chunkIndex: number
  revealed: boolean
  active: boolean
}

export function spellForDisplay(word: string): string {
  return word.toLocaleLowerCase('en-US').split('').join('-')
}

export function displayChunkLetters(letters: string): string {
  return letters.replace('_', ' + silent ')
}

function chunkPositions(lesson: SpellingLesson): number[][] {
  const positions = lesson.chunks.map(() => [] as number[])
  let cursor = 0

  lesson.chunks.forEach((chunk, chunkIndex) => {
    if (chunk.letters.includes('_')) {
      const [before, after] = chunk.letters.split('_')
      for (let index = 0; index < before.length; index += 1) {
        positions[chunkIndex].push(cursor)
        cursor += 1
      }

      const endStart = lesson.word.length - after.length
      for (let index = 0; index < after.length; index += 1) {
        positions[chunkIndex].push(endStart + index)
      }
      return
    }

    for (let index = 0; index < chunk.letters.length; index += 1) {
      positions[chunkIndex].push(cursor)
      cursor += 1
    }
  })

  return positions
}

export function buildSpellingSlots(
  lesson: SpellingLesson,
  revealedChunkIndex: number,
  activeChunkIndex?: number,
): SpellingBuildSlot[] {
  const positionsByChunk = chunkPositions(lesson)
  const positionToChunk = new Map<number, number>()

  positionsByChunk.forEach((positions, chunkIndex) => {
    positions.forEach((position) => positionToChunk.set(position, chunkIndex))
  })

  let lastVisiblePosition = -1
  positionsByChunk.forEach((positions, chunkIndex) => {
    if (chunkIndex <= revealedChunkIndex) {
      lastVisiblePosition = Math.max(lastVisiblePosition, ...positions)
    }
  })

  if (lastVisiblePosition < 0) return []

  return lesson.word
    .slice(0, lastVisiblePosition + 1)
    .split('')
    .map((letter, position) => {
      const chunkIndex = positionToChunk.get(position) ?? -1
      const revealed = chunkIndex >= 0 && chunkIndex <= revealedChunkIndex
      return {
        letter,
        chunkIndex,
        revealed,
        active: activeChunkIndex === chunkIndex,
      }
    })
}

function buildChunkSpeech(lesson: SpellingLesson, index: number): SpellingGuideSegment {
  const chunk = lesson.chunks[index]
  return {
    id: `${lesson.id}-chunk-${index}`,
    chunkIndex: index,
    text: `${chunk.spokenSound}.`,
  }
}

export function buildSpellingGuideSegments(result: SpellingResult): SpellingGuideSegment[] {
  if (result.outcome === 'empty') {
    return [{ id: `${result.lesson.id}-empty`, text: result.explanation }]
  }

  const chunkSegments = result.lesson.chunks.map((_, index) =>
    buildChunkSpeech(result.lesson, index),
  )
  const resultAnnouncement = result.outcome === 'correct' ? 'Correct.' : 'Incorrect.'
  const [firstChunk, ...remainingChunks] = chunkSegments

  return [
    {
      ...firstChunk,
      text: `${resultAnnouncement} ${firstChunk.text}`,
    },
    ...remainingChunks,
    {
      id: `${result.lesson.id}-full-word`,
      text: result.expected,
      revealAll: true,
    },
  ]
}

export function buildSpellingFeedbackSpeech(result: SpellingResult): string {
  return buildSpellingGuideSegments(result)
    .map((segment) => segment.text)
    .join(' ')
}

export function normalizeSpelling(value: string): string {
  return value.toLocaleLowerCase('en-US').replace(/[^a-z]/g, '')
}

function buildRuleFields(lesson: SpellingLesson) {
  return {
    rule: lesson.rule,
    ruleRecap: buildPhonicsRuleRecap(lesson.ruleIds),
    rules: getPhonicsRules(lesson.ruleIds),
  }
}

export function analyzeSpelling(
  lesson: SpellingLesson,
  rawAttempt: string,
): SpellingResult {
  const attempt = normalizeSpelling(rawAttempt)
  const ruleFields = buildRuleFields(lesson)

  if (!attempt) {
    return {
      outcome: 'empty',
      title: 'Type the word first',
      explanation: 'Listen once more, say the word slowly, and write the letters you hear.',
      attempt,
      expected: lesson.word,
      ...ruleFields,
      lesson,
    }
  }

  if (attempt === lesson.word) {
    return {
      outcome: 'correct',
      title: 'Correct spelling',
      explanation: `You built ${lesson.word} correctly. Listen to the sound-to-letter path one more time.`,
      attempt,
      expected: lesson.word,
      ...ruleFields,
      lesson,
    }
  }

  return {
    outcome: 'incorrect',
    title: 'Let’s build the spelling',
    explanation: `The word is ${lesson.word}. We will build it one sound chunk at a time.`,
    attempt,
    expected: lesson.word,
    ...ruleFields,
    lesson,
  }
}
