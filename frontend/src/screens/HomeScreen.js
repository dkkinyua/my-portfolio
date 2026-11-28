import React from 'react'

import Intro from '../components/Intro'
import Main from '../components/Main'

function HomeScreen() {
  return (
    <div className='w-full py-6'>
      {/* Intro, Skills and Experience span the viewport with side margins; Main narrows the rest itself */}
      <div className='w-full px-4 sm:px-8 lg:px-12'>
        <Intro />
        <div className='pt-2'>
          <Main />
        </div>
      </div>
    </div>
  )
}

export default HomeScreen
