import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { FeaturedGames } from '@/components/featured-games';
import { routing } from '@/i18n/routing';

// Home is a list of sections, so other content can join the Featured Games later (CONTEXT.md, Home)
const sections = [{ id: 'featured-games', Section: FeaturedGames }];

export default async function HomePage({ params }: PageProps<'/[locale]'>) {
    const { locale } = await params;
    if (!hasLocale(routing.locales, locale)) notFound();
    setRequestLocale(locale);
    const t = await getTranslations({ locale, namespace: 'HomePage' });

    return (
        <div className="flex flex-col gap-16 py-12">
            {/* the sections carry the visible headings; the page still needs one above them */}
            <h1 className="sr-only">{t('title')}</h1>
            {sections.map(({ id, Section }) => (
                <Section key={id} />
            ))}
        </div>
    );
}
