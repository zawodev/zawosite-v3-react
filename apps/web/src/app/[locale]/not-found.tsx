import { useTranslations } from 'next-intl';
import { StatusScreen } from '@/components/status-screen';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';

export default function NotFound() {
    const t = useTranslations('NotFoundPage');

    return (
        <StatusScreen code="404" title={t('title')} description={t('description')}>
            <Button nativeButton={false} render={<Link href="/" />}>
                {t('home')}
            </Button>
        </StatusScreen>
    );
}
