'use client';
import Link from 'next/link';
import Image from 'next/image';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showTagline?: boolean;
  className?: string;
  href?: string;
}

export default function Logo({
  size = 'md',
  showTagline = false,
  className = '',
  href = '/',
}: LogoProps) {
  const iconSizes = {
    sm: 'w-7 h-7 sm:w-8 sm:h-8',
    md: 'w-9 h-9 sm:w-10 sm:h-10',
    lg: 'w-12 h-12 sm:w-14 sm:h-14',
    xl: 'w-16 h-16 sm:w-20 sm:h-20',
  };

  const imgDimensions = {
    sm: 32,
    md: 40,
    lg: 56,
    xl: 80,
  };

  const textSizes = {
    sm: 'text-base sm:text-lg',
    md: 'text-lg sm:text-xl',
    lg: 'text-2xl sm:text-3xl',
    xl: 'text-3xl sm:text-4xl',
  };

  return (
    <Link href={href} className={`inline-flex items-center gap-2.5 group select-none ${className}`}>
      {/* 3D Company Emblem Container */}
      <div className={`${iconSizes[size]} relative flex items-center justify-center shrink-0`}>
        {/* Ambient Gradient Glow */}
        <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500 via-indigo-500 to-purple-600 rounded-xl blur-[6px] opacity-70 group-hover:opacity-100 group-hover:scale-110 transition-all duration-300 pointer-events-none" />

        {/* 3D Logo Image */}
        <div className="relative w-full h-full rounded-xl overflow-hidden border border-cyan-400/40 shadow-lg shadow-cyan-950/50 bg-[#080d1a] group-hover:border-cyan-300 transition-colors">
          <Image
            src="/logo.jpg"
            alt="INVARIX Logo"
            width={imgDimensions[size]}
            height={imgDimensions[size]}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            priority
          />
        </div>
      </div>

      {/* Brand Wordmark & Slogan */}
      <div className="flex flex-col text-left">
        <span className={`${textSizes[size]} font-black tracking-tight leading-none text-white flex items-center`}>
          <span className="bg-gradient-to-r from-white via-cyan-200 to-indigo-300 bg-clip-text text-transparent group-hover:brightness-125 transition-all">
            INVARIX
          </span>
          <span className="text-cyan-400 font-mono text-xs ml-0.5 opacity-80">.</span>
        </span>
        {showTagline && (
          <span className="hidden sm:inline-block text-[9px] font-mono tracking-widest text-cyan-400/80 uppercase mt-0.5">
            Invariant Logic Arena
          </span>
        )}
      </div>
    </Link>
  );
}
