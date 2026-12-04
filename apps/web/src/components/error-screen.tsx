'use client';

import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { StatusScreen } from './status-screen';

export function ErrorScreen({ retry }: { retry: () => void }) {
    const t = useTranslations('ErrorPage');

    return (
        <StatusScreen code="500" title={t('title')} description={t('description')}>
            <Button onClick={() => retry()}>{t('retry')}</Button>
            <Button variant="outline" nativeButton={false} render={<Link href="/" />}>
                {t('home')}
            </Button>
        </StatusScreen>
    );
}
