import { useState } from 'react'
import './App.css'
import Login from './pages/Login'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      {/* <div className="bg-blue-600 text-white p-10 text-2xl">
        Tailwind v4 Working 🚀
      </div> */}
      <Login />
    </>
  )
}

export default App
