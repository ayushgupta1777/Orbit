import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Sparkles, ArrowRight, ShieldCheck } from 'lucide-react';

const slides = [
  {
    id: 1,
    tag: 'Trending Collection',
    title: 'Spatial Audio & Studio Acoustics',
    subtitle: 'Immerse yourself in high-fidelity sound with adaptive noise cancellation and wireless audio architecture.',
    buttonText: 'Shop Electronics',
    category: 'Electronics',
    badge: 'New Arrival',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1600&auto=format&fit=crop&q=85'
  },
  {
    id: 2,
    tag: 'Modern Workspace',
    title: 'Ergonomic Architecture & Desks',
    subtitle: 'Crafted for focused performance. Premium solid wood finishes, adjustable standing frames, and ambient lighting.',
    buttonText: 'Explore Furniture',
    category: 'Furniture',
    badge: 'Featured Setup',
    image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1600&auto=format&fit=crop&q=85'
  },
  {
    id: 3,
    tag: 'Creator Workstations',
    title: 'High-Performance Computing Gear',
    subtitle: 'Next-gen silicon, tactile mechanical switches, and ultra-wide calibrated color displays.',
    buttonText: 'View Computers',
    category: 'Computers',
    badge: 'Pro Tier',
    image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=1600&auto=format&fit=crop&q=85'
  }
];

const HeroSlider = ({ onSelectCategory }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  // Auto-play interval (Reduced to 3 seconds)
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, 3000);
    return () => clearInterval(timer);
  }, [currentIndex]);

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  };

  const slide = slides[currentIndex];

  return (
    <div className="hero-slider-wrap">
      {/* Background Image Container */}
      <div 
        className="hero-slider-bg"
        style={{ backgroundImage: `url(${slide.image})` }}
      >
        {/* Cinematic Gradient Overlay */}
        <div className="hero-slider-overlay" />

        {/* Content Box */}
        <div className="hero-slider-content">
          <div className="hero-slider-badge-row">
            <span className="hero-slider-badge">
              <Sparkles size={12} /> {slide.badge}
            </span>
            <span className="hero-slider-tag">
              {slide.tag}
            </span>
          </div>

          <h2 className="hero-slider-title">
            {slide.title}
          </h2>

          <p className="hero-slider-subtitle">
            {slide.subtitle}
          </p>

          <div className="hero-slider-actions">
            <button 
              onClick={() => onSelectCategory && onSelectCategory(slide.category)}
              className="hero-slider-cta"
            >
              {slide.buttonText} <ArrowRight size={16} />
            </button>
            <div className="hero-slider-guarantee">
              <ShieldCheck size={16} /> 100% Authentic Products
            </div>
          </div>
        </div>

        {/* Navigation Arrows */}
        <button 
          onClick={prevSlide}
          className="hero-slider-nav-btn hero-slider-prev"
          title="Previous Slide"
        >
          <ChevronLeft size={22} />
        </button>

        <button 
          onClick={nextSlide}
          className="hero-slider-nav-btn hero-slider-next"
          title="Next Slide"
        >
          <ChevronRight size={22} />
        </button>

        {/* Dots Pagination */}
        <div className="hero-slider-dots">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentIndex(i)}
              className={`hero-slider-dot ${currentIndex === i ? 'active' : ''}`}
              title={`Slide ${i + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default HeroSlider;
