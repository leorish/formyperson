import React,{useRef,useState,useLayoutEffect} from 'react'
import {gsap} from 'gsap'
import {animate} from 'animejs'
import {motion,useReducedMotion} from 'motion/react'
import {Heart,Play,Stars,Cake,Infinity as Forever,Orbit,Camera,Gift,X,Menu,Mail,Globe,Download} from 'lucide-react'
import './landing.css'

const ideas=[
 {name:'Birthday',icon:Cake,img:'birthday',slug:'birthday',title:'Another trip around the sun',note:'My favorite part of your birthday is going through old photos to find the most embarrassing one. Love you forever.'},
 {name:'Anniversary',icon:Forever,img:'golden',slug:'anniversary',title:'Us, on repeat',note:'I still have the receipt from our first coffee. You were ten minutes late. I’d wait all over again.'},
 {name:'Friendship',icon:Camera,img:'midnight',slug:'friendship',title:'Our camera roll',note:'You’re the only person I’d trust with the aux on a six-hour drive. Same time next summer?'},
 {name:'Long distance',icon:Globe,img:'ocean',slug:'long-distance',title:'Same sky',note:'I took this because I knew you’d like the colors. I can’t wait to watch the next one together.'},
 {name:'Just because',icon:Heart,img:'golden',slug:'just-because',title:'A little love letter',note:'I caught myself smiling at this photo on the train today. Even a Tuesday at the grocery store is a good time with you.'}
]
export function Landing({go}:{go?:(path:string)=>void}){
 const root=useRef<HTMLDivElement>(null),modal=useRef<HTMLDialogElement>(null),card=useRef<HTMLCanvasElement>(null)
 const reduced=useReducedMotion(),[mode,setMode]=useState(''),[menu,setMenu]=useState(false),[index,pick]=useState(4)
 const idea=ideas[index]
 const [name,setName]=useState(''),[note,setNote]=useState(''),[photo,setPhoto]=useState(''),[error,warn]=useState('')
 const [ready,setReady]=useState(false),[png,setPng]=useState('')
 const base=go?'/':'./'
 useLayoutEffect(()=>{
 if(reduced)return
 const ctx=gsap.context(()=>{gsap.timeline().from('.fp-enter',{y:22,opacity:0,stagger:.075,duration:.57,ease:'power3.out'}).from('.fp-art',{opacity:0,rotation:6,scale:.91,duration:.86,ease:'power3.out'},.07)},root)
 return ()=>ctx.revert()
 },[reduced])
 function show(next:string,i=index){
 setMenu(false);warn('');pick(i);setMode(next);modal.current?.showModal();if(modal.current)modal.current.scrollTop=0
 }
 function make(i:number){
 if(go){modal.current?.close();go('/occasions/'+ideas[i].slug);return}
 show('edit',i)
 }
 function jump(id:string){setMenu(false);document.getElementById(id)?.scrollIntoView({behavior:reduced?'instant':'smooth'})}
 useLayoutEffect(()=>{
 if(mode!=='sample'&&mode!=='result')return
 const demo=mode==='sample',c=card.current!,ctx=c.getContext('2d')!,im=new Image()
 setReady(false);setPng('')
 im.onload=()=>{
 ctx.fillStyle='#141416';ctx.fillRect(0,0,900,1160)
 const scale=Math.max(820/im.width,590/im.height)
 ctx.save();ctx.beginPath();ctx.rect(40,40,820,590);ctx.clip()
 ctx.drawImage(im,450-im.width*scale/2,335-im.height*scale/2,im.width*scale,im.height*scale);ctx.restore()
 ctx.fillStyle='#fff';ctx.font='italic 72px Georgia';ctx.fillText('For '+(demo?'Riya':name.trim()),58,737,780)
 ctx.font='36px Arial';ctx.fillStyle='#eee'
 let lines=['']
 for(const word of (demo?idea.note:note).trim().split(/\s+/)){
 let n=lines.length-1
 if(ctx.measureText(lines[n]+word).width>775&&lines[n])lines.push(word+' ')
 else lines[n]+=word+' '
 }
 lines.forEach((line,j)=>ctx.fillText(line,60,815+j*Math.min(48,252/lines.length),780))
 ctx.fillStyle='#ff3949';ctx.fillText('♥',60,1102)
 if(!demo)setPng(c.toDataURL());setReady(true)
 }
 im.onerror=()=>warn('This photo could not be read. Try a JPEG or PNG.')
 im.src=(!demo&&photo)||base+idea.img+'.jpg'
 const sparks=!reduced?Array.from(root.current!.querySelectorAll('.fp-sparks i')).map((el,i)=>animate(el,{x:Math.cos(i*2.4)*155,y:Math.sin(i*2.4)*170,rotate:i*31,opacity:[1,0],duration:820,delay:i*18,ease:'outExpo'})):[]
 return ()=>{im.onload=null;im.onerror=null;sparks.forEach(s=>s.revert())}
 },[mode,index,reduced])
 const tap=reduced?{}:{whileHover:{scale:1.035},whileTap:{scale:.96}}
 return <div className="fp" ref={root}>
 <header><a href="#" className="fp-brand" onClick={e=>{e.preventDefault();window.scrollTo({top:0,behavior:'instant'});setMenu(false)}}><Heart size={26} fill="currentColor"/>ForMyPerson</a>
 <nav className={menu?'open':''}><button onClick={()=>jump('occasions')}>Occasions</button><button onClick={()=>go?go('/templates'):jump('templates')}>Templates</button>{go&&<button onClick={()=>go('/playground')}>Playground</button>}<button onClick={()=>jump('how-it-works')}>How it works</button>{go&&<button onClick={()=>go('/dashboard')}>My creations</button>}</nav>
 <button className="fp-btn light" onClick={()=>show('choose')}>Create a gift</button>
 <button className="fp-menu" aria-label="Menu" aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button></header>
 <main><section className="fp-hero">
 <div><div className="fp-tag fp-enter"><Stars size={18}/> PERSONALIZED DIGITAL GIFTS</div>
 <h1><span className="fp-enter">Make it</span><span className="fp-enter"><em>personal</em><b>.</b></span></h1>
 <p className="fp-enter">Turn your photos, inside jokes, and unsent paragraphs into a digital gift for your person.</p>
 <div className="fp-actions fp-enter"><motion.button {...tap} className="fp-btn red" onClick={()=>show('choose')}><Gift size={19}/>Create a gift</motion.button><motion.button {...tap} className="fp-btn" onClick={()=>show('sample',4)}><Play size={15} fill="currentColor"/>See a demo</motion.button></div></div>
 <div className="fp-art"><motion.button aria-label="Open the sample love letter" whileHover={reduced?{}:{rotate:-3,scale:1.025}} whileTap={reduced?{}:{scale:.95}} onClick={()=>show('sample',4)}><img src={base+'seal.jpg'} alt="Chrome envelope with a ruby heart seal and two snapshots"/></motion.button></div></section>
 <section id="occasions"><span>GIFT FOR</span>{ideas.map(({icon:Icon,name},i)=><button key={name} onClick={()=>make(i)}><Icon/>{name}</button>)}</section>
 <section id="templates"><h2>Pick a starting point.</h2><div className="fp-grid">{ideas.slice(0,4).map(({title,img,name},i)=><motion.button {...tap} key={img} onClick={()=>show('sample',i)}><img src={base+img+'.jpg'} alt=""/><small>{name}</small>{title}</motion.button>)}</div>{go&&<button className="fp-btn" onClick={()=>go('/templates')}>Browse all templates</button>}</section>
 <section id="how-it-works"><h2>How it works</h2><div className="fp-grid">{[[Orbit,'Pick an occasion','A birthday, a milestone, or just a random Tuesday.'],[Camera,'Make it yours','Choose a photo and write the line only they’ll get.'],[Mail,'Send it',go?'Publish your gift and share the link.':'Save your card and send it in your chat.']].map(([Icon,title,body]:any)=><div key={title}><Icon/>{title}<p>{body}</p></div>)}</div><button className="fp-btn red" onClick={()=>show('choose')}>Create a gift</button></section>
 </main>
 {!go&&<footer>ForMyPerson </footer>}
 <dialog ref={modal} aria-label="Gift studio" onClose={()=>setMode('')} onClick={e=>{if(e.target===modal.current)modal.current.close()}}>
 <article><button aria-label="Close" className="fp-close" onClick={()=>modal.current?.close()}><X/></button>
 {mode==='choose'?<><h3>What’s the occasion?</h3>{ideas.map(({icon:Icon,name},i)=><button className="fp-row" key={name} onClick={()=>make(i)}><Icon/>{name}</button>)}</>:mode==='edit'?<form onSubmit={e=>{e.preventDefault();if(name.trim()&&note.trim())show('result');else warn('Add a name and a message first.')}}>
 <h3>{idea.name}</h3><label>For<input required maxLength={32} placeholder="Their name" value={name} onChange={e=>setName(e.target.value)}/></label>
 <label>Your message<textarea required maxLength={140} rows={4} placeholder={idea.note} value={note} onChange={e=>setNote(e.target.value)}/></label>
 <label>Photo (optional)<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>{const f=e.target.files?.[0];if(!f)return;const reader=new FileReader();reader.onload=()=>setPhoto(String(reader.result));reader.readAsDataURL(f)}}/></label>
 <img className="fp-thumb" src={photo||base+idea.img+'.jpg'} alt="Selected photo"/>{photo&&<button type="button" onClick={()=>setPhoto('')}>Remove photo</button>}<button className="fp-btn red">Preview card</button></form>:<>
 <h3>{mode==='sample'?'Sample gift':'Your gift'}</h3>{mode==='result'&&png&&<img className="fp-png" alt={note} src={png}/>}<canvas hidden={mode==='result'&&!!png} width="900" height="1160" ref={card} aria-label={mode==='sample'?idea.note:note}/><div className="fp-sparks" aria-hidden>{Array.from({length:12},(_,i)=><i key={i}>♥</i>)}</div>
 {mode==='sample'?<><button className="fp-btn red" onClick={()=>make(index)}>{go?'Browse this occasion':'Make one like this'}</button>{go&&<button className="fp-btn" onClick={()=>{modal.current?.close();go('/playground#try')}}>Try the live editor</button>}</>:<div className="fp-actions"><button className="fp-btn" onClick={()=>show('edit')}>Edit</button><button className="fp-btn red" disabled={!ready} onClick={()=>{const a=document.createElement('a');a.download='ForMyPerson.png';a.href=png;document.body.append(a);a.click();a.remove()}}><Download size={18}/>Save card</button></div>}</>}
 {mode==='result'&&png&&<small style={{display:'block',marginTop:12}}>You can also press and hold or right-click the image to save it.</small>}{error&&<p role="alert">{error}</p>}</article></dialog></div>
}
