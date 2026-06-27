import Head from 'next/head'

export default function Home() {
  return (
    <div>
      <Head>
        <title>Signal Clone</title>
      </Head>
      <main style={{padding:20}}>
        <h1>Signal Clone (Frontend)</h1>
        <p>Frontend scaffold. Connect to backend at <code>/api</code>.</p>
      </main>
    </div>
  )
}
