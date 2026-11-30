import type { Metadata } from 'next';
import Script from 'next/script';
import './globals.css';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://invarix.dev';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'INVARIX – Algorithmic Invariants & AI Code Verification Arena',
    template: '%s | INVARIX',
  },
  description:
    'Master pure human logic, visual pointer simulation, AI hallucination audits, and high-scale system design cloud cost optimization across 8 languages.',
  keywords: [
    'INVARIX',
    'algorithmic invariants',
    'AI code verification',
    'break the AI',
    'killer input generator',
    'system design cloud cost optimizer',
    'visual pointer simulator',
    'LeetCode alternative',
    'two pointers visualizer',
    'sliding window algorithm',
    'Python mutable default bug',
    'SQL three valued logic',
    'coding interview prep',
  ],
  authors: [{ name: 'Ganesha', url: 'https://ganesharaut.in' }],
  creator: 'Ganesha',
  publisher: 'INVARIX',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  alternates: {
    canonical: siteUrl,
  },
  openGraph: {
    title: 'INVARIX – Algorithmic Invariants & AI Code Verification Arena',
    description:
      'Where senior engineers master loop invariants, audit subtle LLM code bugs, and design low-cost high-scale cloud architectures.',
    url: siteUrl,
    siteName: 'INVARIX',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'INVARIX – Algorithmic Invariants & AI Code Verification Arena',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'INVARIX – Algorithmic Invariants & AI Code Verification Arena',
    description:
      'Master loop invariants, visual pointer simulations, AI hallucination debugging, and cloud architecture cost optimization.',
    images: ['/og-image.jpg'],
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon-32x32.png', type: 'image/png', sizes: '32x32' },
      { url: '/icon-192.png', type: 'image/png', sizes: '192x192' },
      { url: '/logo.jpg', type: 'image/jpeg' },
    ],
    shortcut: '/favicon.ico',
    apple: '/icon-192.png',
  },
};

const adsenseClientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || 'ca-pub-2083887593712915';

// Google Sitelinks Searchbox & Structured Data Schemas
const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      url: siteUrl,
      name: 'INVARIX',
      description: 'Algorithmic Invariants & AI Code Verification Arena',
      publisher: {
        '@id': `${siteUrl}/#organization`,
      },
      potentialAction: {
        '@type': 'SearchAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: `${siteUrl}/game?q={search_term_string}`,
        },
        'query-input': 'required name=search_term_string',
      },
    },
    {
      '@type': 'Organization',
      '@id': `${siteUrl}/#organization`,
      name: 'INVARIX',
      url: siteUrl,
      logo: `${siteUrl}/logo.jpg`,
      sameAs: ['https://ganesharaut.in'],
    },
    {
      '@type': 'SoftwareApplication',
      '@id': `${siteUrl}/#application`,
      name: 'INVARIX Coding Arena',
      operatingSystem: 'All',
      applicationCategory: 'DeveloperApplication',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${siteUrl}/#breadcrumbs`,
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: siteUrl,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'DSA Arena',
          item: `${siteUrl}/game?track=dsa&lang=python`,
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: 'System Design Cost Optimizer',
          item: `${siteUrl}/game?track=systemdesign&lang=python`,
        },
        {
          '@type': 'ListItem',
          position: 4,
          name: 'AI Code Audit',
          item: `${siteUrl}/game?track=ai-audit&lang=python`,
        },
      ],
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" data-scroll-behavior="smooth">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png" />
        <link rel="apple-touch-icon" href="/icon-192.png" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        {adsenseClientId && (
          <Script
            id="google-adsense"
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClientId}`}
            crossOrigin="anonymous"
            strategy="afterInteractive"
          />
        )}
      </head>
      <body className="bg-[#050d1a] text-white antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
