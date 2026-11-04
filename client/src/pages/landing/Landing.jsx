import HeroSection from './HeroSection'
import FeaturedDorms from './FeaturedDorms'
import HowItWorks from './HowItWorks'
import OwnerCta from './OwnerCta'

function Landing() {
  return (
    <div className="bg-neutral-50">
      <HeroSection />
      <FeaturedDorms />
      <HowItWorks />
      <OwnerCta />
    </div>
  )
}

export default Landing
