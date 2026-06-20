import { useCallback, useEffect, useRef, useState } from 'react'
import { selectIndianEnglishVoice } from '../lib/speech'

export type NaturalVoiceStatus = 'checking' | 'ready' | 'generating' | 'fallback'

const localTtsUrl = import.meta.env.VITE_LOCAL_TTS_URL ?? 'http://127.0.0.1:8000'

function speakWithDeviceVoice(text: string, rate: number): Promise<void> {
  return new Promise((resolve) => {
    if (!('speechSynthesis' in window)) {
      resolve()
      return
    }

    let settled = false
    const finish = () => {
      if (settled) return
      settled = true
      window.clearTimeout(timeout)
      resolve()
    }
    const timeout = window.setTimeout(
      finish,
      Math.min(15000, Math.max(1800, text.length * 75)),
    )

    window.speechSynthesis.cancel()
    const indianVoice = selectIndianEnglishVoice(window.speechSynthesis.getVoices())
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = indianVoice?.lang ?? 'en-IN'
    utterance.voice = indianVoice ?? null
    utterance.rate = rate
    utterance.pitch = 1
    utterance.onend = finish
    utterance.onerror = finish
    window.speechSynthesis.speak(utterance)
  })
}

export function useNaturalSpeech() {
  const [status, setStatus] = useState<NaturalVoiceStatus>('checking')
  const audioContextRef = useRef<AudioContext | null>(null)
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null)
  const abortRef = useRef<AbortController | null>(null)
  const requestIdRef = useRef(0)
  const audioCacheRef = useRef(new Map<string, AudioBuffer>())

  const getAudioContext = useCallback(() => {
    const audioContext = audioContextRef.current ?? new AudioContext()
    audioContextRef.current = audioContext
    return audioContext
  }, [])

  const prepareSpeech = useCallback(async (text: string, rate = 0.82): Promise<number> => {
    const cacheKey = `${rate}\n${text}`
    const cachedAudio = audioCacheRef.current.get(cacheKey)
    if (cachedAudio) return cachedAudio.duration

    // Create and unlock audio while this function is still running inside the
    // user's submit/click event. Browsers may block playback if AudioContext is
    // first created only after the TTS network request finishes.
    const audioContext = getAudioContext()
    void audioContext.resume()
    setStatus('generating')

    const response = await fetch(`${localTtsUrl}/v1/audio/speech`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ input: text, speed: rate }),
    })
    if (!response.ok) throw new Error(`Local TTS returned ${response.status}`)

    const audioData = await response.arrayBuffer()
    const audioBuffer = await audioContext.decodeAudioData(audioData)
    audioCacheRef.current.set(cacheKey, audioBuffer)
    setStatus('ready')
    return audioBuffer.duration
  }, [getAudioContext])

  const stop = useCallback(() => {
    requestIdRef.current += 1
    abortRef.current?.abort()
    abortRef.current = null
    try {
      audioSourceRef.current?.stop()
    } catch {
      // The source may already have ended.
    }
    audioSourceRef.current = null
    window.speechSynthesis?.cancel()
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    fetch(`${localTtsUrl}/health`, { signal: controller.signal })
      .then((response) => setStatus(response.ok ? 'ready' : 'fallback'))
      .catch(() => setStatus('fallback'))
    return () => controller.abort()
  }, [])

  useEffect(() => stop, [stop])

  const speak = useCallback(async (text: string, rate = 0.82): Promise<void> => {
    stop()
    const audioContext = getAudioContext()
    void audioContext.resume()
    const requestId = requestIdRef.current
    const controller = new AbortController()
    abortRef.current = controller
    setStatus('generating')

    try {
      const cacheKey = `${rate}\n${text}`
      let audioBuffer = audioCacheRef.current.get(cacheKey)
      if (!audioBuffer) {
        const response = await fetch(`${localTtsUrl}/v1/audio/speech`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ input: text, speed: rate }),
          signal: controller.signal,
        })
        if (!response.ok) throw new Error(`Local TTS returned ${response.status}`)
        const audioData = await response.arrayBuffer()
        if (requestId !== requestIdRef.current) return
        audioBuffer = await audioContext.decodeAudioData(audioData)
        audioCacheRef.current.set(cacheKey, audioBuffer)
      }
      if (requestId !== requestIdRef.current) return

      await new Promise<void>((resolve) => {
        const source = audioContext.createBufferSource()
        source.buffer = audioBuffer
        source.connect(audioContext.destination)
        source.addEventListener('ended', () => {
          if (requestId === requestIdRef.current) setStatus('ready')
          resolve()
        }, { once: true })
        audioSourceRef.current = source
        source.start()
        setStatus('ready')
      })
    } catch (error: unknown) {
      if (error instanceof DOMException && error.name === 'AbortError') return
      if (requestId !== requestIdRef.current) return
      setStatus('fallback')
      await speakWithDeviceVoice(text, rate)
    }
  }, [getAudioContext, stop])

  return { prepareSpeech, speak, status, stop }
}
