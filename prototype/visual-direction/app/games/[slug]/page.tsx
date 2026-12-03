import { notFound } from 'next/navigation';
import { GamePage } from '@/components/hub/game-page';
import { Shell } from '@/components/hub/shell';
import { gameBySlug } from '@/lib/data';
import { resolveStyle } from '@/lib/styles';

export default async function Page({
    params,
    searchParams,
}: {
    params: Promise<{ slug: string }>;
    searchParams: Promise<{ style?: string; theme?: string; shot?: string }>;
}) {
    const [{ slug }, p] = await Promise.all([params, searchParams]);
    const game = gameBySlug(slug);
    if (!game) notFound();
    return (
        <Shell style={resolveStyle(p.style)} theme={p.theme === 'light' ? 'light' : 'dark'} shot={p.shot === '1'}>
            <GamePage game={game} />
        </Shell>
    );
}
