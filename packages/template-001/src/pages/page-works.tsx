'use client'

import WorkCard from '../components/work-card'
import Contact from '../components/contact'
import '../components/styles.css'

export default function WorksPage() {
  return (
    <div className="framer-page">
      <WorkCard position="absolute" width="fit-content" height="fit-content" centerX="50%" centerY="50%" variant="fN4l3EZaL" />
      <Contact position="absolute" width="1fr" height="fit-content" centerX="50%" centerY="86%" variant="L73DI3qM3" />
    </div>
  )
}
