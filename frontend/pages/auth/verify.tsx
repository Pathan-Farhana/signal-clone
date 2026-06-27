import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import Layout from '../../components/Layout'
import { postJson } from '../../lib/api'

export default function Verify() {
  const router = useRouter()
  const { user_id } = router.query
  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(()=>{
    if (!user_id) return
  }, [user_id])

  async function submit(e:any){
    e.preventDefault()
    setLoading(true)
    try{
      const data = await postJson('/auth/verify', { user_id: Number(user_id), otp })
      // store token
      localStorage.setItem('auth_token', data.token)
      localStorage.setItem('user_id', String(data.user_id))
      router.push('/app')
    }catch(err:any){
      alert(err.message)
    } finally { setLoading(false) }
  }

  return (
    <Layout>
      <div style={{padding:24}}>
        <h3>Verify account</h3>
        <p>Enter the OTP sent to your phone (demo OTP: <strong>123456</strong>).</p>
        <form onSubmit={submit}>
          <div style={{marginBottom:8}}>
            <label>OTP<br />
              <input value={otp} onChange={e=>setOtp(e.target.value)} required />
            </label>
          </div>
          <button type="submit" disabled={loading}>{loading? 'Verifying...' : 'Verify'}</button>
        </form>
      </div>
    </Layout>
  )
}
