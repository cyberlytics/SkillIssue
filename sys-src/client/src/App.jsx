import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import Lobbies from './Lobbies'
import skillLogo from './assets/Logo.png'
import './App.css'

function App() {

  return (
    <>
    <div className='wrapper'>
      <img className='logo' src={skillLogo} alt="" />
      <h1 className='headline'>Skill issue</h1>
      <hr />
      <Lobbies></Lobbies>
    </div>
    </>
  )
}

export default App
