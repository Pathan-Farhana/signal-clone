import React from 'react'

export default function ConversationItem({conv, onClick}:{conv:any,onClick:(c:any)=>void}){
  return (
    <div className="conversation-item" onClick={()=>onClick(conv)}>
      <div style={{display:'flex',alignItems:'center',gap:12}}>
        <div style={{width:40,height:40,borderRadius:20,background:'#c7d2fe',display:'flex',alignItems:'center',justifyContent:'center',color:'#1e293b',fontWeight:700}}>
          {conv.is_group ? 'G' : 'U'}
        </div>
        <div style={{flex:1}}>
          <div className="title">{conv.title || (conv.is_group? 'Group' : 'Direct')}</div>
          <div className="preview">{conv.last_message_preview || 'No messages yet'}</div>
        </div>
      </div>
    </div>
  )
}
