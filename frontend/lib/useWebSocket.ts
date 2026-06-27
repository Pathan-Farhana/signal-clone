import { useEffect, useRef } from 'react'
import { API_BASE } from './api'

function toWs(url: string){
  if (url.startsWith('https')) return url.replace('https', 'wss')
  if (url.startsWith('http')) return url.replace('http', 'ws')
  return url
}

export default function useWebSocket(conversationId: number | null, userId: number | null, onEvent: (ev:any)=>void){
  const wsRef = useRef<WebSocket | null>(null)

  useEffect(()=>{
    if (!conversationId || !userId) return
    if (typeof window === 'undefined') return
    const url = `${toWs(API_BASE)}/ws/${conversationId}/${userId}`
    const ws = new WebSocket(url)
    wsRef.current = ws
    ws.onopen = ()=>{
      console.debug('ws open', url)
    }
    ws.onmessage = (msg)=>{
      try{
        const data = JSON.parse(msg.data)
        onEvent(data)
      }catch(err){
        console.error('ws parse', err)
      }
    }
    ws.onclose = ()=>{
      console.debug('ws closed', url)
    }
    ws.onerror = (e)=>{
      console.error('ws error', e)
    }
    return ()=>{
      try{ ws.close() }catch(e){}
      wsRef.current = null
    }
  }, [conversationId, userId])

  function send(event:string, data:any){
    const ws = wsRef.current
    if (!ws || ws.readyState !== WebSocket.OPEN) throw new Error('WebSocket not connected')
    ws.send(JSON.stringify({ event, data }))
  }

  return { send }
}
