import Head from 'next/head'

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center">
      <Head>
        <title>Agentic AI Interview Assistant</title>
        <meta name="description" content="Real-time AI interview help, resume Q&A, and coding panel." />
      </Head>
      <main className="w-full max-w-2xl p-8 bg-white rounded-xl shadow-lg flex flex-col gap-8">
        <h1 className="text-3xl font-bold text-center text-gray-900">Agentic AI Interview Assistant</h1>
        <p className="text-center text-gray-600">Live chat, resume Q&A, and LeetCode-style coding help.</p>
        {/* Resume upload, chat, and coding panel components will go here */}
        <div className="flex flex-col gap-4">
          <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition">Upload Resume</button>
          <button className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition">Start Interview</button>
        </div>
      </main>
    </div>
  )
}
