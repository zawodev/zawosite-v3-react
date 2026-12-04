'use client';

import { ErrorScreen } from '@/components/error-screen';

export default function Error({
    retry,
}: {
    error: Error & { digest?: string };
    retry: () => void;
}) {
    return <ErrorScreen retry={retry} />;
}
