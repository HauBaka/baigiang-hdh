import { useEffect, useState } from 'react'
import { Deck } from './deck/Deck'
import { Presenter } from './deck/Presenter'
import { SLIDES } from './slides/registry'

function checkPresenterHash(): boolean {
  return window.location.hash.startsWith('#/presenter')
}

export default function App() {
  const [isPresenter, setIsPresenter] = useState(checkPresenterHash)

  useEffect(() => {
    const onHash = () => setIsPresenter(checkPresenterHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  return isPresenter ? <Presenter slides={SLIDES} /> : <Deck slides={SLIDES} />
}
