import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Lobby from '@/pages/Lobby';
import Game from '@/pages/Game';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Lobby />} />
        <Route path="/game/:roomId" element={<Game />} />
      </Routes>
    </Router>
  );
}
