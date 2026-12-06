import { useEffect, useRef, useState } from 'react'
import { ArrowRight, RotateCcw } from 'lucide-react'
import { ExerciseFooter } from './ExerciseFooter'
import './endings.css'

const steps = [
 { choices:['ләр','лар','нар'], correct:'лар', meaning:'книги', explanation:'После твёрдых гласных: -лар. Китаплар — книги.' },
 { choices:['ем','га','ым'], correct:'ым', meaning:'мои книги', explanation:'-ым обозначает «мои»: китапларым — мои книги.' },
]

export default function EndingsDemo(){
 const [step,setStep]=useState(0),[suffixes,setSuffixes]=useState<string[]>([]),[answer,setAnswer]=useState(''),[attempt,setAttempt]=useState(0)
 const [state,setState]=useState<'ready'|'success'|'wrong'|'revealed'|'done'>('ready')
 const timer=useRef<number|undefined>(undefined),audio=useRef<HTMLAudioElement|null>(null),locked=useRef(false)
 useEffect(()=>()=>{window.clearTimeout(timer.current);audio.current?.pause()},[])
 const current=steps[step]
 const advance=()=>{if(step===steps.length-1){setState('done');return}setStep(step+1);setAnswer('');setAttempt(0);setState('ready');locked.current=false}
 const choose=(value:string)=>{
  if(locked.current)return
  locked.current=true;setAnswer(value)
  const correct=value===current.correct
  audio.current?.pause();audio.current=new Audio(`/assets/audio/${correct?'correct':'wrong'}.mp3`);void audio.current.play().catch(()=>{})
  if(correct){setSuffixes(previous=>[...previous,value]);setState('success');timer.current=window.setTimeout(advance,700)}
  else if(attempt===0){setAttempt(1);setState('wrong')}
  else{setSuffixes(previous=>[...previous,current.correct]);setState('revealed')}
 }
 return <div className="endings-demo">
  <div className="demo-heading"><h2>Добавь правильное окончание</h2></div>
  <div className="endings-stage" aria-live="polite"><p className="endings-meaning">{current.meaning}</p><div className="endings-word"><span>китап</span>{suffixes.map((suffix,index)=><span className="endings-suffix" key={index}>{suffix}</span>)}{state!=='done'&&state!=='success'&&state!=='revealed'&&<span className="endings-blank"/>}</div><p className="endings-explanation">{state==='revealed'?current.explanation:''}</p></div>
  <div className="demo-chips endings-options">{current.choices.map(value=><button key={`${step}-${value}`} disabled={state!=='ready'} className={value===answer?(value===current.correct?'correct':'wrong'):state==='revealed'&&value===current.correct?'correct':''} onClick={()=>choose(value)}>-{value}</button>)}</div>
  <ExerciseFooter>{state==='wrong'?<button className="endings-action retry" aria-label="Снова" onClick={()=>{setAnswer('');setState('ready');locked.current=false}}><RotateCcw/></button>:state==='revealed'||state==='done'?<button className="endings-action" aria-label={state==='done'?'Далее':'Продолжить'} onClick={state==='revealed'?advance:()=>{}}><ArrowRight/></button>:null}</ExerciseFooter>
 </div>
}
