import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navigation from "@/components/Navigation";
import { Toaster } from "sonner";
import Script from "next/script";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "matgoc-voca - Learn English Vocabulary",
  description: "A modern English vocabulary app with pronunciation, flashcards and spaced repetition.",
  keywords: ["vocabulary", "english", "learning", "pronunciation", "flashcards", "tieng anh"],
  authors: [{ name: "matgoc-voca" }],
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "matgoc-voca",
  },
  icons: {
    icon: "/favicon.png",
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    title: "matgoc-voca - Learn English Vocabulary",
    description: "A modern English vocabulary app with pronunciation, flashcards and spaced repetition.",
    type: "website",
    url: "https://eng-vocabulary-six.vercel.app/",
    images: [
      {
        url: "https://eng-vocabulary-six.vercel.app/og-image.png",
        width: 1200,
        height: 630,
        alt: "matgoc-voca - Learn English Vocabulary",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "matgoc-voca - Learn English Vocabulary",
    description: "A modern English vocabulary app with pronunciation, flashcards and spaced repetition.",
    images: ["https://eng-vocabulary-six.vercel.app/og-image.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} font-sans antialiased min-h-screen bg-background text-foreground`}>
        <Navigation />
        <main className="pt-4 pb-20 md:pt-20 md:pb-8 px-4 max-w-4xl mx-auto min-h-[calc(100vh-140px)]">
          {children}
        </main>
        
        <footer className="w-full text-center py-4 text-xs text-gray-600">
          <p>© 2025 trudyan141. All rights reserved.</p>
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

        {/* Puter.js for free TTS */}
        <Script
          src="https://js.puter.com/v2/"
          strategy="beforeInteractive"
        />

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
