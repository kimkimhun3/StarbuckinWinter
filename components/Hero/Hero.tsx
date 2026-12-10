'use client'

import { useEffect, useState } from 'react';
import Compass from './Compass';
import Navigation from './Navigation';
import VerticalTitle from './VerticalTitle';

// 13 personal photos distributed across 3 panels (5 / 4 / 4)
const leftImages = [
  { src: 'https://res.cloudinary.com/drzknz67x/image/upload/v1796871745/IMG_2378_okhkno.jpg',  alt: 'Journey' },
  { src: 'https://res.cloudinary.com/drzknz67x/image/upload/v1796871744/IMG_0305_ronmck.jpg',  alt: 'Journey' },
  { src: 'https://res.cloudinary.com/drzknz67x/image/upload/v1796871743/IMG_9302_nllrrt.jpg',  alt: 'Journey' },
  { src: 'https://res.cloudinary.com/drzknz67x/image/upload/v1796871743/IMG_3990_l81vso.jpg',  alt: 'Journey' },
  { src: 'https://res.cloudinary.com/drzknz67x/image/upload/v1796871744/IMG_1971_r94qrc.jpg',  alt: 'Journey' },
];

const centerImages = [
  { src: 'https://res.cloudinary.com/drzknz67x/image/upload/v1796871745/IMG_1047_jbiyad.jpg',  alt: 'Journey' },
  { src: 'https://res.cloudinary.com/drzknz67x/image/upload/v1796871744/IMG_0537_tdpcb5.jpg',  alt: 'Journey' },
  { src: 'https://res.cloudinary.com/drzknz67x/image/upload/v1796871744/IMG_9646_ey3wxi.jpg',  alt: 'Journey' },
  { src: 'https://res.cloudinary.com/drzknz67x/image/upload/v1796871743/IMG_7236_jgsttp.jpg',  alt: 'Journey' },
];

const rightImages = [
  { src: 'https://res.cloudinary.com/drzknz67x/image/upload/v1796871745/IMG_0670_nreaxh.jpg',  alt: 'Journey' },
  { src: 'https://res.cloudinary.com/drzknz67x/image/upload/v1796871744/IMG_0587_f2reov.jpg',  alt: 'Journey' },
  { src: 'https://res.cloudinary.com/drzknz67x/image/upload/v1796871744/IMG_0408_oaxt1d.jpg',  alt: 'Journey' },
  { src: 'https://res.cloudinary.com/drzknz67x/image/upload/v1796871743/IMG_8896_qowpsi.jpg',  alt: 'Journey' },
];

export default function Hero() {
  const [scrollY, setScrollY]       = useState(0);
  const [leftIdx, setLeftIdx]       = useState(0);
  const [centerIdx, setCenterIdx]   = useState(0);
  const [rightIdx, setRightIdx]     = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Staggered timers so panels never flip at exactly the same moment
  useEffect(() => {
    const id = setInterval(() => setLeftIdx(p => (p + 1) % leftImages.length), 5000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const id = setInterval(() => setCenterIdx(p => (p + 1) % centerImages.length), 6500);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const id = setInterval(() => setRightIdx(p => (p + 1) % rightImages.length), 4000);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="relative min-h-screen bg-[#F5F1E8] dark:bg-midnight overflow-hidden">
      <div className="absolute inset-0 bg-[#F5F1E8] dark:bg-midnight z-0" />

      {/* Navigation & headline — always on top */}
      <div className="relative z-50">
        <Compass />
        <Navigation />
        <VerticalTitle />
      </div>

      {/* Three overlapping image panels */}
      <div className="relative z-10 pt-[240px] md:pt-[280px] lg:pt-[320px] pb-12 md:pb-16 lg:pb-20">
        <div className="relative w-full min-h-[70vh] md:min-h-[60vh] lg:min-h-[70vh]">

          {/* LEFT panel */}
          <div
            className="absolute left-0 top-[25%] w-[38%] h-[45vh] md:h-[40vh] lg:h-[45vh] overflow-hidden shadow-2xl"
            style={{ transform: `translateY(${scrollY * 0.05}px)` }}
          >
            {leftImages.map((img, i) => (
              <img
                key={img.src}
                src={img.src}
                alt={img.alt}
                loading={i === 0 ? 'eager' : 'lazy'}
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${
                  i === leftIdx ? 'opacity-100' : 'opacity-0'
                }${i === 0 ? ' animate-fadeInLeft' : ''}`}
                style={i === 0 ? { animationDelay: '0.8s', animationFillMode: 'both' } : undefined}
              />
            ))}
          </div>

          {/* CENTER panel */}
          <div
            className="absolute left-[28%] top-[10%] w-[45%] h-[50vh] md:h-[45vh] lg:h-[50vh] overflow-hidden shadow-2xl"
            style={{ transform: `translateY(${scrollY * 0.03}px)` }}
          >
            {centerImages.map((img, i) => (
              <img
                key={img.src}
                src={img.src}
                alt={img.alt}
                loading={i === 0 ? 'eager' : 'lazy'}
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${
                  i === centerIdx ? 'opacity-100' : 'opacity-0'
                }${i === 0 ? ' animate-fadeInUp' : ''}`}
                style={i === 0 ? { animationDelay: '0.4s', animationFillMode: 'backwards' } : undefined}
              />
            ))}
          </div>

          {/* RIGHT panel */}
          <div
            className="absolute right-[-7%] top-[15%] w-[35%] h-[55vh] md:h-[50vh] lg:h-[55vh] overflow-hidden shadow-2xl"
            style={{ transform: `translateY(${scrollY * 0.04}px)` }}
          >
            {/* Image 3 - First set */}
            <img
              src="https://www.orion-ski.jp/magazine/wp-content/uploads/2020/03/20030701.jpg"
              alt="Mt. Fuji landscape"
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${
                rightImageSet === 0 ? 'opacity-100' : 'opacity-0'
              } animate-fadeInRight`}
              style={{ 
                animationDelay: '0.6s',
                animationFillMode: 'forwards'
              }}
            />
            {/* Image 6 - Second set */}
            <img
              src="https://images5.alphacoders.com/109/1094882.jpg"
              alt="Hokkaido in winter"
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${
                rightImageSet === 1 ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </div>

        </div>
      </div>
    </section>
  );
}
