import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <video src="http://localhost:3000/video/stream/1" controls/>
    </>
  )
}

export default App
