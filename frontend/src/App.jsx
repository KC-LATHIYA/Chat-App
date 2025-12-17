import { useState, useEffect } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import SignIn from './pages/Signin'
import SignUp from './pages/Signup'
import Home from './pages/Home'
import { useMyprofileQuery } from './utils/authAPI'
import { useSelector } from 'react-redux'
import { socket } from '../socket'

function App() {

  useMyprofileQuery();

  const user = useSelector((state) => state.authSlice.user);

  useEffect(() => {
    if (user) {
      socket.connect();
      socket.emit("join-user", user?._id);
    }

    return () => {
      socket.disconnect();
    }

  }, [user])

  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/signup" element={<SignUp />} />
        </Routes>
      </BrowserRouter>
    </>
  )
}

export default App
