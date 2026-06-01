'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { gsap } from 'gsap';
import TextType from '@/components/ui/TextType';

const Prism = dynamic(() => import('@/components/canvas/Prism'), {
  ssr: false,
  loading: () => null,
});

interface HeroProps {
  heroTextWriter: string[];
  heroTitle?:string;
  heroSubtitle?:string;
}

export default function Hero({heroSubtitle,heroTextWriter,heroTitle}: HeroProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [showPrism, setShowPrism] = useState(false);
  const [isLightDevice, setIsLightDevice] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSmallScreen = window.matchMedia('(max-width: 768px)').matches;
    const hasCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
    const lightDevice = prefersReducedMotion || isSmallScreen || hasCoarsePointer;

    setIsLightDevice(lightDevice);

    const timer = window.setTimeout(() => {
      if (!prefersReducedMotion) {
        setShowPrism(true);
      }
    }, lightDevice ? 700 : 150);

    const ctx = gsap.context(() => {
      gsap.from('.hero-reveal', {
        y: 40,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
        stagger: 0.15,
      });

    }, containerRef);

    return () => {
      window.clearTimeout(timer);
      ctx.revert();
    };
  }, []);

  return (
    <section className="relative min-h-screen overflow-hidden">

      {/* BACKGROUND */}
      <div className="absolute inset-0 bg-gradient-to-b from-black via-gray-900 to-black z-0" />

      <div className="absolute inset-0 z-10 pointer-events-none opacity-60">
        {showPrism && !isLightDevice ? (
          <Prism
            animationType="rotate"
            timeScale={0.18}
            height={3.2}
            baseWidth={5}
            scale={3.2}
            hueShift={0}
            colorFrequency={0.8}
            noise={0.2}
            glow={0.55}
          />
        ) : (
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(139,92,246,0.28),transparent_36%),radial-gradient(circle_at_35%_55%,rgba(59,130,246,0.18),transparent_32%)]" />
        )}
      </div>
      

      <div className="absolute inset-0 bg-black/40 z-20" />

      {/* CONTENT */}
      <div
        ref={containerRef}
        className="relative z-30 min-h-screen flex items-end justify-center pb-24 px-6"
      >
        <div className="text-center max-w-3xl">

          
          <TextType className='hero-reveal text-4xl md:text-6xl font-extrabold text-white mb-6 tracking-tight'
            text={heroTextWriter? heroTextWriter : ["Merhaba, Ben Ali Köroğlu"]}
            typingSpeed={75}
            pauseDuration={1500}
            showCursor={true}
            cursorCharacter="|"
          />

          <p className="hero-reveal text-lg md:text-xl text-gray-300">
            {heroTitle ? heroTitle: ".NET ve Next.js ile modern web çözümleri geliştiriyorum."}
          </p>

          <p className="hero-reveal text-lg md:text-xl text-gray-400 mb-10">
            {heroSubtitle ? heroSubtitle : "Deneyimlerimi ve projelerimi burada paylaşıyorum."}
          </p>

        </div>
      </div>

    </section>
  );
}