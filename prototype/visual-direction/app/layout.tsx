import type { Metadata } from 'next';
import { Barlow_Condensed, Geist, Geist_Mono } from 'next/font/google';
import { TooltipProvider } from '@/components/ui/tooltip';
import './globals.css';

const geist = Geist({ subsets: ['latin', 'latin-ext'], variable: '--f-geist' });
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--f-geist-mono' });
const barlow = Barlow_Condensed({
    subsets: ['latin', 'latin-ext'],
    weight: ['500', '600', '700'],
    variable: '--f-barlow-condensed',
});

export const metadata: Metadata = {
    title: 'zawosite: visual direction prototype',
};

// applies variant and theme from the URL before first paint, so a reload never flashes the wrong look
const bootScript = `(function(){var p=new URLSearchParams(location.search);var h=document.documentElement;h.dataset.style=p.get('style')||'ledger';h.classList.toggle('dark',(p.get('theme')||'dark')==='dark');})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html
            lang="en"
            className={`${geist.variable} ${geistMono.variable} ${barlow.variable}`}
            data-style="ledger"
            suppressHydrationWarning
        >
            <head>
                <script dangerouslySetInnerHTML={{ __html: bootScript }} />
            </head>
            <body className="min-h-screen antialiased">
                <TooltipProvider>{children}</TooltipProvider>
            </body>
        </html>
    );
}
