import { useState } from 'react'
import { useRouter } from 'next/router'
import Layout from '../../components/Layout'
import { postJson } from '../../lib/api'

export default function Register() {
  const [username, setUsername] = useState('')
  const [phone, setPhone] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function submit(e:any) {
    e.preventDefault()
    setLoading(true)
    try {
      const data = await postJson('/auth/register', { username, phone })
      // redirect to verify with user_id
      router.push(`/auth/verify?user_id=${data.user_id}`)
    } catch (err:any) {
      alert(err.message)
    } finally { setLoading(false) }
  }

  return (
    <Layout>
      <div style={{padding:24}}>
        <h3>Create account</h3>
        <form onSubmit={submit}>
          <div style={{marginBottom:8}}>
            <label>Username<br />
              <input value={username} onChange={e=>setUsername(e.target.value)} required />
            </label>
          </div>
          <div style={{marginBottom:8}}>
            <label>Phone (optional)<br />
              <input value={phone} onChange={e=>setPhone(e.target.value)} />
            </label>
          </div>
          <button type="submit" disabled={loading}>{loading? 'Creating...' : 'Create account'}</button>
        </form>
        <p style={{marginTop:12}}>For this demo the OTP is <strong>123456</strong>.</p>
      </div>
    </Layout>
  )
}
