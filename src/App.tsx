import './App.css'
import { SpellingPractice } from './components/SpellingPractice'
import { useNaturalSpeech } from './hooks/useNaturalSpeech'

function App() {
  const naturalSpeech = useNaturalSpeech()

  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="brand" href="#top" aria-label="SoundSteps home">
          <span className="brand-mark">s</span>
          <span>SoundSteps</span>
        </a>
        <div className={`device-badge voice-${naturalSpeech.status}`}>
          <span className="status-dot" />
          {naturalSpeech.status === 'ready' && 'Natural Qwen voice'}
          {naturalSpeech.status === 'generating' && 'Preparing voice...'}
          {naturalSpeech.status === 'checking' && 'Checking local voice'}
          {naturalSpeech.status === 'fallback' && 'Device voice fallback'}
        </div>
      </header>

      <SpellingPractice
        prepareSpeech={naturalSpeech.prepareSpeech}
        speak={naturalSpeech.speak}
      />

      <footer>
      </footer>
    </div>
  )
}

export default App
