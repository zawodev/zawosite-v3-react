// PROTOTYPE (issue #13): three visual directions for the Hub on one route, switchable via ?style= and ?theme=
import { Switcher } from '@/components/switcher';
import { resolveStyle } from '@/lib/styles';
import { Afterglow } from '@/variants/afterglow';
import { Arcade } from '@/variants/arcade';
import { Folio } from '@/variants/folio';

export default async function Page({
    searchParams,
}: {
    searchParams: Promise<{ style?: string; theme?: string; shot?: string }>;
}) {
    const params = await searchParams;
    const style = resolveStyle(params.style);
    const theme = params.theme === 'light' ? 'light' : 'dark';

    return (
        <>
            {style === 'afterglow' && <Afterglow />}
            {style === 'arcade' && <Arcade />}
            {style === 'folio' && <Folio />}
            {params.shot !== '1' && <Switcher current={style} theme={theme} />}
        </>
    );
}
