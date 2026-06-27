import { useState } from 'react'
import Layout from '../../components/Layout'
import { postJson } from '../../lib/api'
import { useRouter } from 'next/router'

export default function AddContact(){
  const [contactId, setContactId] = useState('')
  const [nickname, setNickname] = useState('')
  const router = useRouter()

  async function submit(e:any){
    e.preventDefault()
    const owner = typeof window !== 'undefined' ? localStorage.getItem('user_id') : null
    if (!owner) return alert('Not logged in')
    try{
      await postJson('/contacts/', { owner_id: Number(owner), contact_user_id: Number(contactId), nickname })
      router.push('/contacts')
    }catch(err:any){ alert(err.message) }
  }

  return (
    <Layout>
      <div style={{padding:24}}>
        <h3>Add Contact</h3>
        <form onSubmit={submit}>
          <div><label>User ID<br /><input value={contactId} onChange={e=>setContactId(e.target.value)} required /></label></div>
          <div><label>Nickname (optional)<br /><input value={nickname} onChange={e=>setNickname(e.target.value)} /></label></div>
          <button type="submit">Add</button>
        </form>
      </div>
    </Layout>
  )
}
