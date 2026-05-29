import React, { useState, useRef, useEffect } from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'

// ---------------------------------------------------------------------------
// secure-publish — password gate + anti-copy for the hosted demo.
// Only the SHA-256 hash of the password is stored here, never the plaintext.
// ---------------------------------------------------------------------------
const HASH = '5b7a0e7367851759a8f06a1798407eedda4e7d75e28273f570295e9af907fccf'

async function sha256(s: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('')
}

function AuthGate({ children }: { children: React.ReactNode }) {
  const [authed, setAuthed] = useState(() => sessionStorage.getItem('sp-auth') === '1')
  const [error, setError] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  useEffect(() => { inputRef.current?.focus() }, [])
  if (authed) return <>{children}</>
  const handleSubmit = async () => {
    if (await sha256(inputRef.current?.value || '') === HASH) {
      sessionStorage.setItem('sp-auth', '1'); setAuthed(true)
    } else { setError(true) }
  }
  return (
    <div style={{display:'flex',alignItems:'center',justifyContent:'center',height:'100vh',background:'#FAFAFA',fontFamily:'Inter,system-ui,sans-serif'}}>
      <div style={{textAlign:'center',maxWidth:360,width:'100%',padding:'0 24px'}}>
        <div style={{fontSize:24,fontWeight:700,color:'#121212',marginBottom:20}}>Enter password</div>
        <input ref={inputRef} type="password" placeholder="Password"
          onKeyDown={e => e.key==='Enter' && handleSubmit()} onFocus={() => setError(false)}
          style={{width:'100%',padding:'12px 16px',border:`1px solid ${error?'#EF4444':'#E5E7EB'}`,borderRadius:12,fontSize:14,outline:'none',marginBottom:12,boxSizing:'border-box'}} />
        <button onClick={handleSubmit}
          style={{width:'100%',padding:12,background:'#121212',color:'white',border:'none',borderRadius:12,fontSize:14,fontWeight:600,cursor:'pointer'}}>Enter</button>
        {error && <div style={{color:'#EF4444',fontSize:13,marginTop:8}}>Incorrect password</div>}
      </div>
    </div>
  )
}

// Anti-copy: discourage casual copying of the hosted demo.
;(() => {
  document.addEventListener('contextmenu', e => e.preventDefault())
  document.addEventListener('keydown', e => {
    if (e.key === 'F12') e.preventDefault()
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && ['I','J','C'].includes(e.key.toUpperCase())) e.preventDefault()
    if ((e.ctrlKey || e.metaKey) && e.key.toUpperCase() === 'U') e.preventDefault()
    if ((e.ctrlKey || e.metaKey) && e.key.toUpperCase() === 'S') e.preventDefault()
  })
  console.log('%c⚠️ Confidential — unauthorized copying prohibited.','color:#E94D35;font-size:16px;font-weight:bold;')
  const s = document.createElement('style')
  s.textContent = 'body{-webkit-user-select:none;user-select:none;}input,textarea{-webkit-user-select:text;user-select:text;}'
  document.head.appendChild(s)
})()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AuthGate>
      <App />
    </AuthGate>
  </React.StrictMode>,
)
