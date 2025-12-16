import Hero from '../../components/Hero/Hero';
import BentoGrid from '../../components/BentoGrid/BentoGrid';
import Curriculum from '../../components/Curriculum/Curriculum';
import Pricing from '../../components/Pricing/Pricing';
import Testimonials from '../../components/Testimonials/Testimonials';
import Contact from '../../components/Contact/Contact';
import SteeringWheel from '../../components/SteeringWheel/SteeringWheel';
import FloatingCTA from '../../components/FloatingCTA/FloatingCTA';

const Home = () => {
    return (
        <main>
            <Hero />
            <BentoGrid />
            <Curriculum />
            <Pricing />
            <Testimonials />
            <Contact />
            <SteeringWheel />
            <FloatingCTA />
        </main>
    );
};

export default Home;
