import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { spellingLessons } from '../data/spellingLessons'
import { useSpellingProgress } from '../hooks/useSpellingProgress'
import {
  analyzeSpelling,
  buildSpellingSlots,
  buildSpellingGuideSegments,
  displayChunkLetters,
  type SpellingResult,
} from '../lib/spelling'

type SpellingPracticeProps = {
  prepareSpeech: (text: string, rate?: number) => Promise<number>
  speak: (text: string, rate?: number) => Promise<void>
}

function ListenIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 9v6h4l5 4V5L8 9H4Zm12.5 3a4.5 4.5 0 0 0-2-3.74v7.48A4.5 4.5 0 0 0 16.5 12Z" />
      <path d="M15 3.82v2.06a7 7 0 0 1 0 12.24v2.06a9 9 0 0 0 0-16.36Z" />
    </svg>
  )
}

export function SpellingPractice({ prepareSpeech, speak }: SpellingPracticeProps) {
  const [lessonIndex, setLessonIndex] = useState(0)
  const [answer, setAnswer] = useState('')
  const [result, setResult] = useState<SpellingResult>()
  const [hintVisible, setHintVisible] = useState(false)
  const [activeGuideStep, setActiveGuideStep] = useState<number>()
  const [revealedChunkIndex, setRevealedChunkIndex] = useState(-1)
  const [guidePlaying, setGuidePlaying] = useState(false)
  const guideRunIdRef = useRef(0)
  const lesson = spellingLessons[lessonIndex]
  const { progress, recordAttempt, resetProgress } = useSpellingProgress()
  const completedPercent = Math.round(
    progress.masteredLessonIds.length / spellingLessons.length * 100,
  )
  const guideSegments = useMemo(
    () => result && result.outcome !== 'empty'
      ? buildSpellingGuideSegments(result)
      : [],
    [result],
  )
  const activeChunkIndex = activeGuideStep === undefined
    ? undefined
    : guideSegments[activeGuideStep]?.chunkIndex
  const buildSlots = useMemo(
    () => result && result.outcome !== 'empty'
      ? buildSpellingSlots(result.lesson, revealedChunkIndex, activeChunkIndex)
      : [],
    [activeChunkIndex, result, revealedChunkIndex],
  )

  useEffect(() => () => {
    guideRunIdRef.current += 1
  }, [])

  function stopGuide(resetBuild = true) {
    guideRunIdRef.current += 1
    setGuidePlaying(false)
    setActiveGuideStep(undefined)
    if (resetBuild) setRevealedChunkIndex(-1)
  }

  function playSingle(text: string, rate?: number) {
    stopGuide()
    void speak(text, rate)
  }

  async function playGuide(nextResult: SpellingResult) {
    const segments = buildSpellingGuideSegments(nextResult)
    const runId = guideRunIdRef.current + 1
    guideRunIdRef.current = runId
    setRevealedChunkIndex(nextResult.lesson.chunks.length - 1)
    setActiveGuideStep(0)
    setGuidePlaying(true)

    try {
      const guideText = segments.map((segment) => segment.text).join(' ')
      const durationSeconds = await prepareSpeech(guideText, 0.78)
      if (guideRunIdRef.current !== runId) return
      const totalTextLength = segments.reduce(
        (total, segment) => total + segment.text.length,
        0,
      )
      const playback = speak(guideText, 0.78)

      for (let index = 0; index < segments.length; index += 1) {
        if (guideRunIdRef.current !== runId) return
        const segment = segments[index]
        setActiveGuideStep(index)
        const segmentDurationMs = Math.max(
          250,
          durationSeconds * 1000 * (segment.text.length / totalTextLength),
        )
        await new Promise((resolve) => window.setTimeout(resolve, segmentDurationMs))
        if (guideRunIdRef.current !== runId) return
      }
      await playback
    } catch {
      if (guideRunIdRef.current !== runId) return
      setRevealedChunkIndex(nextResult.lesson.chunks.length - 1)
      await speak(segments.map((segment) => segment.text).join(' '), 0.78)
    } finally {
      if (guideRunIdRef.current === runId) {
        setActiveGuideStep(undefined)
        setGuidePlaying(false)
        setRevealedChunkIndex(nextResult.lesson.chunks.length - 1)
      }
    }
  }

  function selectLesson(index: number, playWord = false) {
    stopGuide()
    setLessonIndex(index)
    setAnswer('')
    setResult(undefined)
    setRevealedChunkIndex(-1)
    setHintVisible(false)
    if (playWord) window.setTimeout(() => playSingle(spellingLessons[index].word, 0.7), 0)
  }

  function submitAnswer(event: FormEvent) {
    event.preventDefault()
    const nextResult = analyzeSpelling(lesson, answer)
    setResult(nextResult)
    setRevealedChunkIndex(-1)
    setHintVisible(false)
    if (nextResult.outcome === 'empty') {
      playSingle(nextResult.explanation, 0.82)
    } else {
      void playGuide(nextResult)
    }
    if (nextResult.outcome !== 'empty') {
      recordAttempt(lesson.id, nextResult.outcome === 'correct')
    }
  }

  function replayFeedback() {
    if (result) void playGuide(result)
  }

  function tryAgain() {
    stopGuide()
    setAnswer('')
    setResult(undefined)
    setHintVisible(true)
    void speak(lesson.word, 0.62)
  }

  function nextWord() {
    selectLesson((lessonIndex + 1) % spellingLessons.length, true)
  }

  return (
    <main id="top" className="spelling-main">
      <section className="intro spelling-intro" aria-labelledby="spelling-title">
        <div>
          <p className="eyebrow">Listen, build, and understand</p>
          <h1 id="spelling-title">Hear the word.<br />Spell the pattern.</h1>
          <p className="intro-copy">
            Listen carefully, write what you hear, and learn which phonics rule
            makes the spelling work.
          </p>
        </div>

        <aside className="progress-card" aria-label="Spelling progress">
          <div className="progress-heading">
            <span>Spelling progress</span>
            <strong>{completedPercent}%</strong>
          </div>
          <div className="progress-track" aria-hidden="true">
            <span style={{ width: `${completedPercent}%` }} />
          </div>
          <div className="progress-stats">
            <span><strong>{progress.masteredLessonIds.length}</strong> words mastered</span>
            <span><strong>{progress.attempts}</strong> attempts</span>
          </div>
          {progress.attempts > 0 && (
            <button className="text-button" type="button" onClick={resetProgress}>
              Reset spelling progress
            </button>
          )}
        </aside>
      </section>

      <section className="spelling-rounds" aria-label="Spelling rounds">
        <div className="lesson-section-heading">
          <div>
            <p className="eyebrow">Choose a round</p>
            <h2>Words to hear</h2>
          </div>
          <span className="lesson-count">Round {lessonIndex + 1} of {spellingLessons.length}</span>
        </div>
        <div className="round-list">
          {spellingLessons.map((item, index) => {
            const mastered = progress.masteredLessonIds.includes(item.id)
            return (
              <button
                className={index === lessonIndex ? 'round-button active' : 'round-button'}
                type="button"
                aria-label={`Spelling round ${index + 1}${mastered ? ', completed' : ''}`}
                aria-pressed={index === lessonIndex}
                onClick={() => selectLesson(index, true)}
                key={item.id}
              >
                <span>{index + 1}</span>
                {mastered && <strong aria-hidden="true">✓</strong>}
              </button>
            )
          })}
        </div>
      </section>

      <section className="spelling-workspace">
        <article className="listen-card">
          <div className="card-topline">
            <span className="step-number">01</span>
            <span>Listen to the word</span>
          </div>
          <div className="listen-stage">
            <button
              className="listen-orb"
              type="button"
              aria-label="Play the spelling word"
              onClick={() => playSingle(lesson.word, 0.68)}
            >
              <ListenIcon />
            </button>
            <h2>Tap, listen, then say it slowly.</h2>
            <p>The answer stays hidden until you check your spelling.</p>
            <div className="listen-controls">
              <button className="primary-action" type="button" onClick={() => playSingle(lesson.word, 0.68)}>
                <ListenIcon /> Play word
              </button>
              <button className="secondary-action" type="button" onClick={() => playSingle(lesson.word, 0.5)}>
                Play slowly
              </button>
              <button className="secondary-action" type="button" onClick={() => playSingle(lesson.sentence, 0.78)}>
                Use in a sentence
              </button>
            </div>
          </div>
        </article>

        <article className="spell-card">
          <div className="card-topline">
            <span className="step-number">02</span>
            <span>Write what you hear</span>
          </div>
          <form className="spelling-form" onSubmit={submitAnswer}>
            <label htmlFor="spelling-answer">Type the word</label>
            <input
              id="spelling-answer"
              value={answer}
              autoCapitalize="none"
              autoComplete="off"
              spellCheck={false}
              inputMode="text"
              maxLength={20}
              placeholder="_ _ _ _"
              aria-describedby="spelling-help"
              onChange={(event) => {
                setAnswer(event.target.value)
                if (result) setResult(undefined)
              }}
            />
            <p id="spelling-help">Use lowercase or uppercase letters. Spaces and punctuation are ignored.</p>
            <div className="spelling-form-actions">
              <button className="check-button" type="submit">Check spelling</button>
              <button
                className="hint-button"
                type="button"
                aria-expanded={hintVisible}
                onClick={() => setHintVisible((visible) => !visible)}
              >
                {hintVisible ? 'Hide sound hint' : 'Show sound hint'}
              </button>
            </div>
          </form>

          {hintVisible && !result && (
            <div className="sound-hint" role="status">
              <strong>Sound it out</strong>
              <p>{lesson.hint}</p>
              <div className="sound-only-chunks">
                {lesson.chunks.map((chunk, index) => (
                  <span key={`${chunk.sound}-${index}`}>{chunk.sound}</span>
                ))}
              </div>
            </div>
          )}
        </article>
      </section>

      {result && result.outcome !== 'empty' && (
        <section className={`spelling-feedback ${result.outcome}`} aria-live="polite">
          <div className="feedback-icon" aria-hidden="true">
            {result.outcome === 'correct' ? '✓' : '→'}
          </div>
          <div className="spelling-feedback-copy">
            <p className="eyebrow">{result.outcome === 'correct' ? 'Pattern matched' : 'Build the spelling'}</p>
            <h2>{result.title}</h2>
            <p>{result.explanation}</p>

            <div className="spelling-build-card" aria-label="Progressive spelling build">
              <span>Watch the word build</span>
              {buildSlots.length > 0 ? (
                <div className="spelling-letter-slots" aria-live="polite">
                  {buildSlots.map((slot, index) => (
                    <strong
                      className={[
                        slot.revealed ? 'revealed' : 'hidden',
                        slot.active ? 'active' : '',
                      ].filter(Boolean).join(' ')}
                      key={`${slot.letter}-${index}`}
                    >
                      {slot.revealed ? slot.letter : '--'}
                    </strong>
                  ))}
                </div>
              ) : (
                <p>Listen and watch each spelling part appear.</p>
              )}
            </div>

            <div className="spelling-rule-card">
              <span>Build path</span>
              <p>{result.rule}</p>
              <div className="spelling-chunks" aria-label="Sound to spelling map">
                {lesson.chunks.map((chunk, index) => {
                  const revealed = index <= revealedChunkIndex
                  if (!revealed) return null
                  return (
                    <div
                      className={[
                        chunk.focus ? 'focus' : '',
                        activeChunkIndex === index ? 'active' : '',
                      ].filter(Boolean).join(' ')}
                      key={`${chunk.letters}-${index}`}
                    >
                      <span>{chunk.sound}</span>
                      <strong>{displayChunkLetters(chunk.letters)}</strong>
                    </div>
                  )
                })}
              </div>
              <div className="applied-rules" aria-label="Phonics rules used">
                <span>Rules used</span>
                {result.rules.map((rule) => (
                  <article key={rule.id}>
                    <strong>{rule.title}</strong>
                    <p>{rule.explanation}</p>
                  </article>
                ))}
              </div>
              {guidePlaying && (
                <p className="guide-status" role="status">
                  Playing step {activeGuideStep === undefined ? 1 : activeGuideStep + 1} of {guideSegments.length}
                </p>
              )}
            </div>
          </div>
          <div className="feedback-actions spelling-feedback-actions">
            <button className="secondary-action" type="button" disabled={guidePlaying} onClick={replayFeedback}>
              <ListenIcon /> Play build guide
            </button>
            {result.outcome === 'incorrect' && (
              <button className="secondary-action" type="button" onClick={tryAgain}>Try again</button>
            )}
            <button className="primary-action" type="button" onClick={nextWord}>Next word</button>
          </div>
        </section>
      )}

      {result?.outcome === 'empty' && (
        <p className="spelling-empty" role="alert">{result.explanation}</p>
      )}

      {/* <section className="accuracy-note">
        <strong>How corrections work</strong>
        <p>
          Spelling feedback is generated from local phonics rules and a guided sound-to-letter build path.
          The natural voice is generated by Qwen on this device, and no answer or learning record leaves it.
        </p>
      </section> */}
    </main>
  )
}
