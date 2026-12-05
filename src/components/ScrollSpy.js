import { useEffect, useState } from 'react';

const ScrollSpy = () => {
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    const sections = ['home', 'market', 'portfolio', 'plans'];
    
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
            
            // Update navigation dots
            document.querySelectorAll('.section-nav-dot').forEach(dot => {
              dot.classList.remove('active');
            });
            document.querySelector(`[data-tooltip="${entry.target.id}"]`)?.classList.add('active');
            
            // Update navigation links
            document.querySelectorAll('.nav-links a').forEach(link => {
              link.classList.remove('active');
            });
            document.querySelector(`.nav-links a[href="#${entry.target.id}"]`)?.classList.add('active');
          }
        });
      },
      {
        rootMargin: '-50% 0px',
        threshold: 0
      }
    );

    sections.forEach(section => {
      const element = document.getElementById(section);
      if (element) {
        observer.observe(element);
      }
    });

    // Handle dot clicks
    const handleDotClick = (e) => {
      const dot = e.target.closest('.section-nav-dot');
      if (dot) {
        const section = dot.getAttribute('data-tooltip').toLowerCase();
        document.getElementById(section)?.scrollIntoView({ behavior: 'smooth' });
      }
    };

    document.querySelector('.section-navigation')?.addEventListener('click', handleDotClick);

    return () => {
      sections.forEach(section => {
        const element = document.getElementById(section);
        if (element) {
          observer.unobserve(element);
        }
      });
      
      document.querySelector('.section-navigation')?.removeEventListener('click', handleDotClick);
    };
  }, []);

  return null; // This is a behavior-only component
};

export default ScrollSpy;