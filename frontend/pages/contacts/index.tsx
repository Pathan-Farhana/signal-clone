import { useEffect, useState } from 'react'
import Layout from '../../components/Layout'
import { getJson } from '../../lib/api'

export default function Contacts(){
  const [contacts, setContacts] = useState<any[]>([])

  useEffect(()=>{
    const id = typeof window !== 'undefined' ? localStorage.getItem('user_id') : null
    if (!id) return
    getJson(`/contacts/?owner_id=${id}`).then(setContacts).catch(err=>console.error(err))
  },[])

  return (
    <Layout>
      <div style={{padding:24}}>
        <h3>Contacts</h3>
        <a href="/contacts/add">Add contact</a>
        <ul>
          {contacts.map(c=> (
            <li key={c.id}>{c.contact_user_id} {c.nickname ? `(${c.nickname})` : ''}</li>
          ))}
        </ul>
      </div>
    </Layout>
  )
}
