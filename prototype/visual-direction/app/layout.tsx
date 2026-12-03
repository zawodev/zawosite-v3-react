import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { TooltipProvider } from '@/components/ui/tooltip';
import './globals.css';

const geist = Geist({ subsets: ['latin', 'latin-ext'], variable: '--f-geist' });
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--f-geist-mono' });

export const metadata: Metadata = {
    title: 'zawosite: visual direction prototype',
};

// applies palette and theme from the URL before first paint, so a reload never flashes the wrong look
const bootScript = `(function(){var p=new URLSearchParams(location.search);var h=document.documentElement;h.dataset.style=p.get('style')||'chartreuse';h.classList.toggle('dark',(p.get('theme')||'dark')==='dark');})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" className={`${geist.variable} ${geistMono.variable}`} data-style="chartreuse" suppressHydrationWarning>
            <head>
                <script dangerouslySetInnerHTML={{ __html: bootScript }} />
            </head>
            <body className="min-h-screen antialiased">
                <TooltipProvider>{children}</TooltipProvider>
            </body>
        </html>
    );
}
