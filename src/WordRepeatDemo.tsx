import { useEffect, useState } from 'react'
import { ArrowRight, Mic } from 'lucide-react'
import { ExerciseFooter } from './ExerciseFooter'
import './word-repeat.css'

const wordAudio: Record<string, string> = {
  'начар': 'asr_nachar.mp3',
  'шәп': 'asr_shep.mp3',
  'күңелсез': 'asr_kungelsez.mp3',
  'яхшы': 'asr_yakhshi.mp3',
  'ярыйсы': 'asr_yariysy.mp3',
  'әйбәт': 'asr_eibet.mp3',
}
const words = Object.keys(wordAudio)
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
    let pronunciation: HTMLAudioElement | undefined
    if (phase === 'listening') {
      pronunciation = new Audio(`/assets/audio/${wordAudio[word]}`)
      void pronunciation.play().catch(() => {})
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
    }, phase === 'listening' ? 3000 : phase === 'flying' ? 500 : 1000)
    return () => {
      window.clearTimeout(timer)
      feedback?.pause()
      pronunciation?.pause()
    }
  }, [word, phase, attempt, failed])

  return <div className="groups-swipe-demo word-repeat-demo">
    <div className="demo-heading"><h2>Повтори слова вслух</h2></div>
    <div className="word-repeat-carousel">
      {word && words.map((text, cardIndex) => {
        const offset = cardIndex - index - (phase === 'flying' ? 1 : 0)
        const position = offset === 0 ? 'center' : offset === 1 ? 'left' : offset > 1 ? 'far-left' : offset === -1 ? 'right' : 'far-right'
        const active = cardIndex === index
        const result = cardIndex < index || (active && phase === 'flying') ? cardIndex === 2 ? 'failed' : 'passed' : active ? phase : ''
        return <div key={cardIndex} className={`word-repeat-position ${position}`} aria-hidden={!active}>
          <div className={`word-repeat-card ${result}`} role={active ? 'status' : undefined} aria-live={active ? 'polite' : undefined} aria-label={active ? `${text}. ${phase === 'listening' ? 'Запись, попытка ' + (attempt + 1) : failed ? 'Неверно' : 'Верно'}` : undefined}>
            <span>{text}</span>
            {active && phase === 'listening' && <Mic className="word-repeat-mic" aria-hidden="true"/>}
          </div>
        </div>
      })}
    </div>
    <div className="swipe-action-slot"><ExerciseFooter>{!word && <button className="swipe-complete" aria-label="Далее" onClick={() => {}}><ArrowRight/></button>}</ExerciseFooter></div>
  </div>
}
