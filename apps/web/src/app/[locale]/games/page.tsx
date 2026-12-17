import type { Metadata } from 'next';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { GamesCatalog } from '@/components/games-catalog';
import { routing } from '@/i18n/routing';

export async function generateMetadata({
    params,
}: PageProps<'/[locale]/games'>): Promise<Metadata> {
    const { locale } = await params;
    if (!hasLocale(routing.locales, locale)) return {};
    const t = await getTranslations({ locale, namespace: 'GamesPage' });

    return { title: t('title') };
}

export default async function GamesPage({ params }: PageProps<'/[locale]/games'>) {
    const { locale } = await params;
    if (!hasLocale(routing.locales, locale)) notFound();
    setRequestLocale(locale);

    return <GamesCatalog />;
}
