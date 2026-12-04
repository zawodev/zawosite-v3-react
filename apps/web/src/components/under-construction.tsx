import { useTranslations } from 'next-intl';

export function UnderConstruction() {
    const t = useTranslations('HomePage');

    return (
        <main>
            <h1>{t('title')}</h1>
            <p>{t('description')}</p>
        </main>
    );
}
