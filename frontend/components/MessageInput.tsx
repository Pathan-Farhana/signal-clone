import React, { useState } from 'react'

export default function MessageInput({onSend, onTyping}:{onSend:(text:string)=>Promise<void>|void, onTyping?:(isTyping:boolean)=>void}){
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)

  async function submit(e?:any){
    if (e) e.preventDefault()
    if (!text.trim()) return
    try{
      setSending(true)
      await onSend(text.trim())
      setText('')
    }catch(err:any){
      alert(err.message || String(err))
    }finally{ setSending(false) }
  }

  return (
    <form onSubmit={submit} style={{display:'flex',gap:8,marginTop:12}}>
      <input value={text} onChange={e=>{ setText(e.target.value); if (onTyping) onTyping(true)}} onBlur={()=>{ if (onTyping) onTyping(false)}} placeholder="Write a message" style={{flex:1,padding:8}} />
      <button type="submit" disabled={sending}>{sending? '...' : 'Send'}</button>
    </form>
  )
}
