import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import Lobbies from './Lobbies'
import skillLogo from './assets/Logo.png'
import './App.css'

//Q: wie verbinde ich Home --> Lobby .... weiter wie gewohnt
import Home from './Home' //Danis Homepage for Creation of Users

function App() {

  return (
    <Router>
      <div className='wrapper'>
        <img className='logo' src={skillLogo} alt="" />
        <h1 className='headline'>Skill Issue</h1>
        <hr />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/lobbies" element={<Lobbies />} />
        </Routes>

      </div>
    </Router>
  );
}

export default App
