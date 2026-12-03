// PROTOTYPE (issue #13, round 2): Afterglow in four palettes; ?style= picks the palette, ?theme= light or dark
import { Home } from '@/components/hub/home';
import { Shell } from '@/components/hub/shell';
import { resolveStyle } from '@/lib/styles';

export default async function Page({
    searchParams,
}: {
    searchParams: Promise<{ style?: string; theme?: string; shot?: string }>;
}) {
    const p = await searchParams;
    return (
        <Shell style={resolveStyle(p.style)} theme={p.theme === 'light' ? 'light' : 'dark'} shot={p.shot === '1'}>
            <Home />
        </Shell>
    );
}
