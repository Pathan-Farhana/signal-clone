import { useState } from 'react'
import Layout from '../../components/Layout'
import { postJson } from '../../lib/api'
import { useRouter } from 'next/router'

export default function CreateGroup(){
  const [title, setTitle] = useState('')
  const [memberIds, setMemberIds] = useState('')
  const router = useRouter()

  async function submit(e:any){
    e.preventDefault()
    const ids = memberIds.split(',').map(s=>Number(s.trim())).filter(Boolean)
    try{
      const conv = await postJson('/conversations/', { title, is_group: true, member_ids: ids })
      router.push('/app')
    }catch(err:any){ alert(err.message) }
  }

  return (
    <Layout>
      <div style={{padding:24}}>
        <h3>Create Group</h3>
        <form onSubmit={submit}>
          <div><label>Group name<br /><input value={title} onChange={e=>setTitle(e.target.value)} required /></label></div>
          <div><label>Member IDs (comma-separated)<br /><input value={memberIds} onChange={e=>setMemberIds(e.target.value)} placeholder="2,3" /></label></div>
          <button type="submit">Create</button>
        </form>
      </div>
    </Layout>
  )
}
