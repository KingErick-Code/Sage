import {BrowserRouter, Routes, Route} from 'react-router-dom';

import Home from './pages/home/home';
import Chat from './pages/chat/chat';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home/>} />;
        <Route path="/chat" element={<Chat/>} />;
      </Routes>
    </BrowserRouter>
  )
}