import { GeistMono } from 'geist/font/mono';
import { GeistSans } from 'geist/font/sans';
import type { Metadata } from 'next';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { Footer } from '@/components/shell/footer';
import { Header } from '@/components/shell/header';
import { routing } from '@/i18n/routing';
import { parseTheme, themeCookie } from '@/lib/theme';
import '../globals.css';

export async function generateMetadata({ params }: LayoutProps<'/[locale]'>): Promise<Metadata> {
    const { locale } = await params;
    if (!hasLocale(routing.locales, locale)) return {};
    const t = await getTranslations({ locale, namespace: 'HomePage' });

    return { title: t('title'), description: t('description') };
}

export default async function LocaleLayout({ children, params }: LayoutProps<'/[locale]'>) {
    const { locale } = await params;
    if (!hasLocale(routing.locales, locale)) notFound();
    setRequestLocale(locale);
    // rendering the remembered theme on the server is what keeps the first paint from flashing
    const theme = parseTheme((await cookies()).get(themeCookie)?.value);

    return (
        <html
            lang={locale}
            data-theme={theme}
            className={`${GeistSans.variable} ${GeistMono.variable}`}
        >
            <body className="flex min-h-screen flex-col">
                <NextIntlClientProvider>
                    <Header theme={theme} />
                    <main className="flex-1">{children}</main>
                    <Footer />
                </NextIntlClientProvider>
            </body>
        </html>
    );
}
