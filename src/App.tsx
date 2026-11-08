
import { Heart, CalendarHeart, Images, Mail, Sparkles } from 'lucide-react'
import './App.css'

function App() {
  return (
    <div className="app">
      <header className="header">
        <div className="logo">
          <Heart fill="currentColor" size={22} />
          <span>Nur wir zwei</span>
        </div>
        <Sparkles size={22} />
      </header>

      <main>
        <section className="hero">
          <p className="eyebrow">EIN KLEINER ORT NUR FÜR UNS</p>

          <h1>
            Hey Elena,
            <br />
            <span>schön, dass es dich gibt.</span>
          </h1>

          <p className="subtitle">
            Dieser kleine Ort ist nur für dich.
            Für unsere Erinnerungen, unsere Liebe
            und all die schönen Momente, die noch kommen.
          </p>

          <div className="hero-heart">
            <Heart fill="currentColor" size={48} />
          </div>

          <p className="love-note">Für immer ein bisschen mehr ❤️</p>
        </section>

        <section className="menu">
          <h2>Unsere kleine Welt</h2>
          <p className="section-description">
            Alles, was uns verbindet.
          </p>

          <div className="cards">
            <article className="card">
              <div className="card-icon">
                <Images size={25} />
              </div>
              <h3>Unsere Erinnerungen</h3>
              <p>Die schönsten Momente von uns beiden.</p>
            </article>

            <article className="card">
              <div className="card-icon">
                <Mail size={25} />
              </div>
              <h3>Für dich</h3>
              <p>Kleine Nachrichten, nur für dich geschrieben.</p>
            </article>

            <article className="card">
              <div className="card-icon">
                <CalendarHeart size={25} />
              </div>
              <h3>Unsere Geschichte</h3>
              <p>Unsere gemeinsame Reise und alles, was kommt.</p>
            </article>
          </div>
        </section>
      </main>

      <footer>
        Mit ganz viel Liebe gemacht ❤️
      </footer>
    </div>
  )
}

export default App