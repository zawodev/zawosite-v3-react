import { useTranslations } from 'next-intl';

export function UnderConstruction() {
    const t = useTranslations('HomePage');

    return (
        <section className="mx-auto flex max-w-7xl flex-col gap-3 px-6 py-24">
            <h1 className="font-heading text-5xl font-bold tracking-tight">{t('title')}</h1>
            <p className="text-lg text-muted-foreground">{t('description')}</p>
        </section>
    );
}
