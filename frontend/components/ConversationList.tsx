import React from 'react'
import ConversationItem from './ConversationItem'

export default function ConversationList({conversations, onSelect}:{conversations:any[], onSelect:(c:any)=>void}){
  return (
    <div style={{display:'flex',flexDirection:'column',gap:8}}>
      {conversations.map(c => (
        <ConversationItem key={c.id} conv={c} onClick={onSelect} />
      ))}
    </div>
  )
}
