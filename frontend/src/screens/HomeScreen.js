import React from 'react'

import Intro from '../components/Intro'
import Main from '../components/Main'

function HomeScreen() {
  return (
    <div className='w-full py-6'>
      {/* Hero card spans the viewport, with margin on every side */}
      <div className='w-full px-4 sm:px-8 lg:px-12'>
        <Intro />
      </div>
      <div className='mx-auto w-full max-w-5xl px-4 pt-2 sm:px-6'>
        <Main />
      </div>
    </div>
  )
}

export default HomeScreen
