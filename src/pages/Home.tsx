import Navbar from '../components/layout/Navbar'

function Home() {
  return (
    <>
      <Navbar />
      <main id="home" className="dev-scroll-test" aria-label="Temporary navbar scroll test area">
        <div className="dev-scroll-test__marker">
          <span>Temporary navbar scroll test</span>
        </div>
        <div className="dev-scroll-test__marker">
          <span>Scroll past 88px to see the compact navbar</span>
        </div>
        <div className="dev-scroll-test__marker">
          <span>Temporary test area ends here</span>
        </div>
      </main>
    </>
  )
}

export default Home
