import { useEffect, useState } from 'react'
import { ArrowRight, Mic } from 'lucide-react'
import { ExerciseFooter } from './ExerciseFooter'
import './word-repeat.css'

const words = ['Начар', 'Шәп', 'Күңелсез', 'Яхшы', 'Ярыйсы', 'Әйбәт']
type Phase = 'listening' | 'correct' | 'wrong' | 'flying'

export default function WordRepeatDemo() {
  const [index, setIndex] = useState(0)
  const [attempt, setAttempt] = useState(0)
  const [phase, setPhase] = useState<Phase>('listening')
  const word = words[index]
  const failed = index === 2

  useEffect(() => {
    if (!word) return
    let feedback: HTMLAudioElement | undefined
    // Temporary browser voice until recorded word audio is supplied.
    if (phase === 'listening' && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(word)
      utterance.lang = 'tt-RU'
      utterance.rate = 0.85
      window.speechSynthesis.speak(utterance)
    }
    if (phase === 'correct' || phase === 'wrong') {
      feedback = new Audio(`/assets/audio/${phase}.mp3`)
      void feedback.play().catch(() => {})
    }
    const timer = window.setTimeout(() => {
      if (phase === 'listening') setPhase(failed ? 'wrong' : 'correct')
      else if (phase === 'wrong' && attempt === 0) {
        setAttempt(1)
        setPhase('listening')
      } else if (phase === 'correct' || phase === 'wrong') setPhase('flying')
      else {
        setIndex(current => current + 1)
        setAttempt(0)
        setPhase('listening')
      }
    }, phase === 'listening' ? 3000 : phase === 'flying' ? 360 : 1000)
    return () => {
      window.clearTimeout(timer)
      feedback?.pause()
      if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    }
  }, [word, phase, attempt, failed])

  return <div className="groups-swipe-demo word-repeat-demo">
    <div className="demo-heading"><h2>Повтори слова вслух</h2></div>
    <div className="swipe-deck-area">
      {word ? <div className="swipe-deck">
        <i aria-hidden="true"/>
        <div className="swipe-next-card" aria-hidden="true">{words[index + 1]}</div>
        <div key={index} className={`word-repeat-card ${phase} ${phase === 'flying' ? failed ? 'failed' : 'passed' : ''}`} role="status" aria-live="polite" aria-label={`${word}. ${phase === 'listening' ? 'Запись, попытка ' + (attempt + 1) : failed ? 'Неверно' : 'Верно'}`}>
          <span>{word}</span>
          {phase === 'listening' && <Mic className="word-repeat-mic" aria-hidden="true"/>}
        </div>
      </div> : <div className="swipe-empty"><span>бетте</span></div>}
    </div>
    <div className="swipe-action-slot"><ExerciseFooter>{!word && <button className="swipe-complete" aria-label="Далее" onClick={() => {}}><ArrowRight/></button>}</ExerciseFooter></div>
  </div>
}
