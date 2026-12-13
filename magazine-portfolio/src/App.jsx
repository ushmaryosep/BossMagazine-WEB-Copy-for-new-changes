import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Partners from './components/Partners'
import Gallery from './components/Gallery'
import BossParticles from './components/BossParticles'
import Home from './pages/Home'
import Articles from './pages/Articles'
import ArticleDetail from './pages/ArticleDetail'
import Magazines from './pages/Magazines'
import About from './pages/About'
import './mobile.css'

// Scroll to top on route change
function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <BossParticles />
      <Navbar />
      <div className="site-content">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/articles" element={<Articles />} />
        <Route path="/articles/:id" element={<ArticleDetail />} />
        <Route path="/magazines" element={<Magazines />} />
        <Route path="/about" element={<About />} />
      </Routes>
      <Gallery />
      <Partners />
      <Footer />
      </div>
    </BrowserRouter>
  )
}
