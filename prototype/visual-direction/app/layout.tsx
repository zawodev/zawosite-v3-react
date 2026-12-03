import type { Metadata } from 'next';
import {
    Geist,
    Geist_Mono,
    IBM_Plex_Mono,
    Instrument_Sans,
    Instrument_Serif,
    Silkscreen,
    Space_Grotesk,
    Space_Mono,
} from 'next/font/google';
import { TooltipProvider } from '@/components/ui/tooltip';
import './globals.css';

const geist = Geist({ subsets: ['latin', 'latin-ext'], variable: '--f-geist' });
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--f-geist-mono' });
const spaceGrotesk = Space_Grotesk({ subsets: ['latin', 'latin-ext'], variable: '--f-space-grotesk' });
const spaceMono = Space_Mono({ subsets: ['latin'], weight: ['400', '700'], variable: '--f-space-mono' });
const silkscreen = Silkscreen({ subsets: ['latin', 'latin-ext'], weight: ['400', '700'], variable: '--f-silkscreen' });
const instrumentSerif = Instrument_Serif({
    subsets: ['latin', 'latin-ext'],
    weight: '400',
    style: ['normal', 'italic'],
    variable: '--f-instrument-serif',
});
const instrumentSans = Instrument_Sans({ subsets: ['latin', 'latin-ext'], variable: '--f-instrument-sans' });
const plexMono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--f-plex-mono' });

const fontVars = [
    geist,
    geistMono,
    spaceGrotesk,
    spaceMono,
    silkscreen,
    instrumentSerif,
    instrumentSans,
    plexMono,
]
    .map((f) => f.variable)
    .join(' ');

export const metadata: Metadata = {
    title: 'zawosite: visual direction prototype',
};

// applies style and theme from the URL before first paint, so a reload never flashes the wrong look
const bootScript = `(function(){var p=new URLSearchParams(location.search);var s=p.get('style')||'afterglow';var t=p.get('theme')||'dark';var h=document.documentElement;h.dataset.style=s;h.classList.toggle('dark',t==='dark');})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" className={fontVars} data-style="afterglow" suppressHydrationWarning>
            <head>
                <script dangerouslySetInnerHTML={{ __html: bootScript }} />
            </head>
            <body className="min-h-screen antialiased">
                <TooltipProvider>{children}</TooltipProvider>
            </body>
        </html>
    );
}
