import { useEffect, useState } from 'react'
import Layout from '../../components/Layout'
import { getJson, postJson, deleteJson } from '../../lib/api'
import ConversationList from '../../components/ConversationList'
import useWebSocket from '../../lib/useWebSocket'
import MessageInput from '../../components/MessageInput'

export default function AppPage(){
  const [convs, setConvs] = useState<any[]>([])
  const [selected, setSelected] = useState<any|null>(null)
  const [messages, setMessages] = useState<any[]>([])

  useEffect(()=>{
    getJson('/conversations/').then(setConvs).catch(err=>console.error(err))
  },[])

  // user id from localStorage (mocked auth)
  const [userId, setUserId] = useState<number|null>(null)
  useEffect(()=>{
    const id = typeof window !== 'undefined' ? localStorage.getItem('user_id') : null
    if (id) setUserId(Number(id))
  },[])

  useEffect(()=>{
    if (!selected) return
    getJson(`/conversations/${selected.id}/messages`).then(setMessages).catch(err=>console.error(err))
    // load members for group conversations
    getJson(`/conversations/${selected.id}`).then(r=> setSelectedMembers(r.members || [])).catch(()=>{})
  },[selected])
  

  const [messageReceipts, setMessageReceipts] = useState<Record<number, {delivered:number[], read:number[]}>>({})

  const { send } = useWebSocket(selected ? selected.id : null, userId, (payload)=>{
    if (payload.event === 'message.receive'){
      setMessages(prev=>[...prev, payload.data])
    } else if (payload.event === 'typing.update'){
      const d = payload.data
      setTyping(prev=>({ ...prev, [d.user_id]: d.is_typing }))
    } else if (payload.event === 'receipt.update'){
      const d = payload.data
      setMessageReceipts(prev=>{
        const cur = prev[d.message_id] || { delivered: [], read: [] }
        const next = { delivered: cur.delivered.slice(), read: cur.read.slice() }
        if (d.type === 'delivered' && !next.delivered.includes(d.user_id)) next.delivered.push(d.user_id)
        if (d.type === 'read' && !next.read.includes(d.user_id)) next.read.push(d.user_id)
        return { ...prev, [d.message_id]: next }
      })
    }
  })

  // send delivery/read receipts for messages when opening a conversation
  useEffect(()=>{
    if (!selected || !userId) return
    if (messages.length === 0) return
    // send delivered for messages not from me
    messages.forEach(m => {
      if (m.sender_id !== userId) {
        try{ if (send) send('receipt', { message_id: m.id, type: 'delivered' }) }catch(e){
          // fallback to REST
          fetch(`${process.env.NEXT_PUBLIC_API_BASE || 'http://127.0.0.1:8000'}/messages/${m.id}/receipt`, { method: 'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ user_id: userId, receipt_type: 'delivered' }) })
        }
      }
    })
    // mark as read after short delay
    const t = setTimeout(()=>{
      messages.forEach(m => {
        if (m.sender_id !== userId) {
          try{ if (send) send('receipt', { message_id: m.id, type: 'read' }) }catch(e){
            fetch(`${process.env.NEXT_PUBLIC_API_BASE || 'http://127.0.0.1:8000'}/messages/${m.id}/receipt`, { method: 'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ user_id: userId, receipt_type: 'read' }) })
          }
        }
      })
    }, 700)
    return ()=> clearTimeout(t)
  }, [selected, messages, userId, send])

  const [typing, setTyping] = useState<Record<number, boolean>>({})
  const [selectedMembers, setSelectedMembers] = useState<any[]>([])

  return (
    <Layout>
      <div className="main-grid">
        <aside className="sidebar">
          <h3>Chats</h3>
          <div className="search">
            <input placeholder="Search or start new chat" />
          </div>
          <div style={{ marginTop: 20 }}>
            <ConversationList conversations={convs} onSelect={setSelected} />
          </div>
        </aside>

        <section className="chat-panel">
          {!selected && (
            <div style={{ padding: 32, color: '#475569' }}>
              Select a conversation to view messages.
            </div>
          )}

          {selected && (
            <>
              <div className="chat-header">
                <div>
                  <h3 style={{ margin: 0 }}>{selected.title || (selected.is_group ? 'Group chat' : `Conversation ${selected.id}`)}</h3>
                  <div style={{ marginTop: 6, color: '#64748b', fontSize: 13 }}>
                    {selected.is_group ? 'Group conversation' : 'Direct message'}
                  </div>
                </div>
              </div>

              {selected.is_group && (
                <div className="group-members">
                  {selectedMembers.map(m => (
                    <div key={m.user_id} className="member-pill">
                      <span>{m.user_id} {m.is_admin ? '(admin)' : ''}</span>
                      <button onClick={async () => {
                        try {
                          await deleteJson(`/conversations/${selected.id}/members/${m.user_id}`)
                          setSelectedMembers(prev => prev.filter(x => x.user_id !== m.user_id))
                        } catch (err) {
                          alert(String(err))
                        }
                      }}>
                        Remove
                      </button>
                      <button onClick={async () => {
                        try {
                          await fetch(`${process.env.NEXT_PUBLIC_API_BASE || 'http://127.0.0.1:8000'}/conversations/${selected.id}/members/${m.user_id}`, {
                            method: 'PUT',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ is_admin: !m.is_admin }),
                          })
                          setSelectedMembers(prev => prev.map(x => x.user_id === m.user_id ? { ...x, is_admin: !x.is_admin } : x))
                        } catch (err) {
                          alert(String(err))
                        }
                      }}>
                        {m.is_admin ? 'Demote' : 'Promote'}
                      </button>
                    </div>
                  ))}
                  <form style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }} onSubmit={async (e) => {
                    e.preventDefault()
                    const id = Number((e.target as any).elements.user_id.value)
                    try {
                      await postJson(`/conversations/${selected.id}/members`, { user_id: id })
                      setSelectedMembers(prev => [...prev, { conversation_id: selected.id, user_id: id, is_admin: false }])
                    } catch (err) {
                      alert(String(err))
                    }
                  }}>
                    <input name="user_id" placeholder="Add user id" />
                    <button type="submit">Add</button>
                  </form>
                </div>
              )}

              <div className="message-list">
                {messages.length === 0 && <div style={{ color: '#64748b' }}>No messages yet.</div>}
                {messages.map(m => (
                  <div key={m.id} className={`message-row ${m.sender_id === userId ? 'self' : ''}`}>
                    <div className="message-meta">{m.sender_id} • {new Date(m.created_at).toLocaleString()}</div>
                    <div className="message-bubble">{m.content}</div>
                    {m.sender_id === userId && (
                      <div className="receipt-label">
                        {(() => {
                          const r = messageReceipts[m.id]
                          if (!r) return '✓'
                          if (r.read.length > 0) return '✓✓ (read)'
                          if (r.delivered.length > 0) return '✓✓ (delivered)'
                          return '✓'
                        })()}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="message-input-row">
                <MessageInput
                  onSend={async (text) => {
                    if (!send) throw new Error('Not connected')
                    send('message.send', { content: text })
                  }}
                  onTyping={(isTyping) => {
                    try {
                      if (send) send(isTyping ? 'typing.start' : 'typing.stop', {})
                    } catch (e) {
                      // ignore
                    }
                  }}
                />
                <div className="typing-indicator">
                  {Object.entries(typing).map(([uid, val]) => val ? <div key={uid}>{`User ${uid} is typing...`}</div> : null)}
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </Layout>
  )
}

