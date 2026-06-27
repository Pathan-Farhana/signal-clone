import { useState } from 'react'
import { useRouter } from 'next/router'
import Layout from '../components/Layout'
import { postJson } from '../lib/api'

export default function Login(){
  const [userId, setUserId] = useState('')
  const [otp, setOtp] = useState('')
  const [step, setStep] = useState(1)
  const router = useRouter()

  async function requestOtp(e:any){
    e.preventDefault()
    // For demo, we just navigate to verify with user_id
    router.push(`/auth/verify?user_id=${userId}`)
  }

  return (
    <Layout>
      <div style={{padding:24}}>
        <h3>Login</h3>
        <form onSubmit={requestOtp}>
          <div style={{marginBottom:8}}>
            <label>User ID<br />
              <input value={userId} onChange={e=>setUserId(e.target.value)} required />
            </label>
          </div>
          <button type="submit">Request OTP</button>
        </form>
        <p style={{marginTop:12}}>Tip: Use seeded user ids from backend seed script (1..).</p>
      </div>
    </Layout>
  )
}
