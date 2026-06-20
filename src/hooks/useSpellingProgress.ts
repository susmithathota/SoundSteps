import { useEffect, useState } from 'react'

type SpellingProgress = {
  attempts: number
  masteredLessonIds: string[]
}

const STORAGE_KEY = 'soundsteps-spelling-progress-v3'
const EMPTY_PROGRESS: SpellingProgress = { attempts: 0, masteredLessonIds: [] }

function loadProgress(): SpellingProgress {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return EMPTY_PROGRESS
    const parsed = JSON.parse(stored) as Partial<SpellingProgress>
    return {
      attempts: typeof parsed.attempts === 'number' ? parsed.attempts : 0,
      masteredLessonIds: Array.isArray(parsed.masteredLessonIds)
        ? parsed.masteredLessonIds.filter((id): id is string => typeof id === 'string')
        : [],
    }
  } catch {
    return EMPTY_PROGRESS
  }
}

export function useSpellingProgress() {
  const [progress, setProgress] = useState<SpellingProgress>(loadProgress)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
  }, [progress])

  function recordAttempt(lessonId: string, correct: boolean) {
    setProgress((current) => ({
      attempts: current.attempts + 1,
      masteredLessonIds:
        correct && !current.masteredLessonIds.includes(lessonId)
          ? [...current.masteredLessonIds, lessonId]
          : current.masteredLessonIds,
    }))
  }

  function resetProgress() {
    setProgress(EMPTY_PROGRESS)
  }

  return { progress, recordAttempt, resetProgress }
}
