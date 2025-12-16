import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header/Header';
import Footer from './components/Footer/Footer';
import Home from './pages/Home/Home';
import StudentSpace from './pages/StudentSpace/StudentSpace';
import Promo from './pages/Promo/Promo';

function App() {
  return (
    <Router>
      <div className="app">
        <Header />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/eleve" element={<StudentSpace />} />
          <Route path="/promo" element={<Promo />} />
        </Routes>
        <Footer />
      </div>
    </Router>
  );
}

export default App;
