import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Coffee } from "lucide-react";
import Navigation from "@/components/Navigation";
import { Toaster } from "sonner";
import Script from "next/script";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  // Primary SEO - Vietnamese focus
  title: "Học Tiếng Anh Miễn Phí với AI 🚀",
  description: "Luyện Speaking, Reading với AI hoàn toàn miễn phí. App học tiếng Anh thông minh cho người mất gốc - Không cần đăng ký, không giới hạn!",
  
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
    icon: "/favicon.png",
    apple: "/apple-touch-icon.png",
  },
  
  // Open Graph - Vietnamese
  openGraph: {
    title: "CoachMyEnglish | Học Tiếng Anh Miễn Phí với AI 🚀",
    description: "Luyện Speaking, Reading với AI hoàn toàn miễn phí. App học tiếng Anh thông minh cho người mất gốc - Không cần đăng ký, không giới hạn!",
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
    description: "Luyện Speaking, Reading với AI hoàn toàn miễn phí. App học tiếng Anh thông minh cho người mất gốc - Không cần đăng ký, không giới hạn!",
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
    "msapplication-TileColor": "#8b5cf6",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className="dark">
      <body className={`${inter.variable} font-sans antialiased min-h-screen bg-background text-foreground`}>
        <Navigation />
        <main className="pt-4 pb-20 md:pt-20 md:pb-8 px-4 max-w-4xl mx-auto min-h-[calc(100vh-140px)]">
          {children}
        </main>
        
        <footer className="w-full text-center py-4 pb-24 md:pb-4 text-xs text-gray-600 flex flex-col items-center gap-2">
          <p>© 2025 trudyan141. All rights reserved.</p>
          <a
            href="https://buymeacoffee.com/trudyan141"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#FFDD00] text-black font-medium rounded-lg hover:bg-[#FFDD00]/90 transition-colors text-xs"
          >
            <Coffee size={14} />
            <span>Buy me a coffee</span>
          </a>
        </footer>

        <Toaster 
          position="top-right"
          toastOptions={{
            style: {
              background: '#1f1f25',
              border: '1px solid #3f3f46',
              color: '#f5f5f7',
            },
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js').then(
                    function(registration) {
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
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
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
