import React from 'react'

import ProjectCard from '../components/ProjectCard'

function ProjectScreen() {
  return (
    <div className='w-full px-4 sm:px-8 lg:px-12 py-6'>
      <h1 className='mb-6 text-center text-3xl font-bold tracking-tight'>Projects</h1>
      <ProjectCard />
    </div>
  )
}

export default ProjectScreen
