import type { Metadata } from "next";
import "./globals.css";
import "@/components/reading/reading-learning.css";
import "@/components/ui/popup.css";
import FloatingPami from '@/components/manga/FloatingPami';
import Navigation from "@/components/Navigation";
import { Toaster } from "sonner";
import SiteFooter from "@/components/SiteFooter";
import Script from "next/script";
import WebVitalsReporter from "@/components/WebVitalsReporter";
import AudioPlaybackStatus from '@/components/ui/AudioPlaybackStatus';
import CloudProvider from "@/components/cloud/CloudProvider";
import PwaPullToRefresh from "@/components/cloud/PwaPullToRefresh";
import WordLookup from '@/components/word-lookup/WordLookup';
import SettingsProvider from "@/components/SettingsProvider";

export const metadata: Metadata = {
  // Primary SEO - Vietnamese focus
  title: "Học Tiếng Anh Miễn Phí với AI 🚀",
  description: "Học tiếng Anh cùng Pami: từ vựng, nghe, nói và lộ trình theo kỹ năng. Dữ liệu học lưu trên thiết bị; các dịch vụ AI có thể yêu cầu key riêng.",
  
  // Extensive keywords for SEO
  keywords: [
    // Vietnamese keywords - Primary
    "học tiếng anh miễn phí",
    "học tiếng anh cho người mất gốc", 
    "luyện nói tiếng anh với AI",
    "ứng dụng học tiếng anh free",
    "học phát âm tiếng anh",
    "luyện speaking tiếng anh",
    "đọc báo tiếng anh",
    "flashcard tiếng anh",
    "học từ vựng tiếng anh",
    "AI học tiếng anh",
    "luyện IELTS miễn phí",
    "học tiếng anh online",
    "speaking practice",
    "roleplay tiếng anh",
    "CoachMyEnglish",
    
    // English keywords - Secondary
    "learn english free",
    "AI english learning",
    "vocabulary app",
    "pronunciation practice",
    "IELTS preparation free",
    "english speaking practice",
  ],
  
  authors: [{ name: "trudyan141" }],
  creator: "trudyan141",
  publisher: "trudyan141",
  
  // Robots
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  
  // PWA
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "CoachMyEnglish",
  },
  
  // Icons
  icons: {
    icon: [{ url: "/brand/pami-avatar.webp", type: "image/webp" }, { url: "/favicon.ico", sizes: "any" }],
    apple: "/apple-touch-icon.png",
  },
  
  // Open Graph - Vietnamese
  openGraph: {
    title: "CoachMyEnglish | Học Tiếng Anh Miễn Phí với AI 🚀",
    description: "Học tiếng Anh cùng Pami: từ vựng, nghe, nói và lộ trình theo kỹ năng. Dữ liệu học lưu trên thiết bị; các dịch vụ AI có thể yêu cầu key riêng.",
    type: "website",
    locale: "vi_VN",
    alternateLocale: "en_US",
    siteName: "CoachMyEnglish",
    url: "https://coachmyenglish.vercel.app/",
    images: [
      {
        url: "https://coachmyenglish.vercel.app/og-image.png",
        width: 1200,
        height: 630,
        alt: "CoachMyEnglish - Học Tiếng Anh Miễn Phí với AI",
      },
    ],
  },
  
  // Twitter Card
  twitter: {
    card: "summary_large_image",
    title: "CoachMyEnglish | Học Tiếng Anh Miễn Phí với AI 🎯",
    description: "Học tiếng Anh cùng Pami: từ vựng, nghe, nói và lộ trình theo kỹ năng. Dữ liệu học lưu trên thiết bị; các dịch vụ AI có thể yêu cầu key riêng.",
    images: ["https://coachmyenglish.vercel.app/og-image.png"],
    creator: "@coachmyenglish",
  },
  
  // Verification (add your own codes later)
  // verification: {
  //   google: "your-google-verification-code",
  // },
  
  // Category
  category: "education",
  
  // Additional metadata
  other: {
    "mobile-web-app-capable": "yes",
    "apple-mobile-web-app-capable": "yes",
    "application-name": "CoachMyEnglish",
    "msapplication-TileColor": "#7550B4",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <head><link rel="preload" href="/fonts/nunito-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous"/><link rel="preload" href="/fonts/nunito-vietnamese.woff2" as="font" type="font/woff2" crossOrigin="anonymous"/><script dangerouslySetInnerHTML={{ __html: `(function(){try{document.documentElement.dataset.palette=({manga:'sunshine',orchid:'sakura',ocean:'mint',graphite:'sunshine'})[localStorage.getItem('coach-palette')]||localStorage.getItem('coach-palette')||'sunshine';var t=localStorage.getItem('coach-theme')||'system';var d=t==='dark'||(t==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.dataset.theme=d?'dark':'light';document.documentElement.classList.toggle('dark',d);document.documentElement.style.colorScheme=d?'dark':'light'}catch(e){}})()` }} /></head>
      <body className="font-sans antialiased min-h-screen bg-background text-foreground">
        <CloudProvider><SettingsProvider>
        <PwaPullToRefresh />
        <WebVitalsReporter />
        <WordLookup />
        <Navigation />
        <main id="main-content" className="app-main">
          {children}
        </main>
        
        <SiteFooter />
        <FloatingPami />
        <AudioPlaybackStatus />


        <Toaster richColors
          position="top-right"
          toastOptions={{
            classNames:{success:'app-toast-success',error:'app-toast-danger',warning:'app-toast-warning',info:'app-toast-info'},
            style: {
              background: 'var(--surface)',
              border: '1px solid var(--line)',
              color: 'var(--foreground)',
            },
          }}
        />
        </SettingsProvider></CloudProvider>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).then(
                    function(registration) {
                      void registration.update().catch(function() {});
                      console.log('Service Worker registration successful with scope: ', registration.scope);
                    },
                    function(err) {
                      console.log('Service Worker registration failed: ', err);
                    }
                  );
                });
              }
            `,
          }}
        />

        {/* Puter.js for free TTS logic temporarily disabled
        <Script
          src="https://js.puter.com/v2/"
          strategy="beforeInteractive"
        />
        */}

        {/* Google Analytics */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-Q03XCPM2ZQ"
          strategy="lazyOnload"
        />
        <Script id="google-analytics" strategy="lazyOnload">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());

            gtag('config', 'G-Q03XCPM2ZQ');
          `}
        </Script>
      </body>
    </html>
  );
}
