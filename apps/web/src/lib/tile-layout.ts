// the grids Game tiles sit in, as numbers: the publisher's crop preview computes every tile shape from them, so
// a change to a grid's classes belongs here too (max-w-7xl px-6, gap-3, the lg and sm breakpoints)
export const tileLayout = {
    maxWidth: 1280,
    paddingX: 24,
    gap: 12,
    // Home: the large tile takes 2fr and spans two rows of small tiles at 1fr each (lg:grid-cols-[2fr_1fr_1fr])
    home: { from: 1024, fractions: [2, 1, 1] },
    // /games: one column, two from sm, three from lg
    catalog: [
        { from: 1024, columns: 3 },
        { from: 640, columns: 2 },
        { from: 0, columns: 1 },
    ],
} as const;

export interface TileShape {
    width: number;
    height: number;
}

// the link preview shape Discord and other sites crop og:image to
export const ogImage: TileShape = { width: 1200, height: 630 };

// a tile is never shorter than 16:9
const video = (width: number): TileShape => ({ width, height: (width * 9) / 16 });

function rowWidth(viewport: number) {
    return Math.min(viewport, tileLayout.maxWidth) - 2 * tileLayout.paddingX;
}

// one fraction of Home's grid at this viewport width
function homeUnit(viewport: number) {
    const { fractions } = tileLayout.home;
    const gaps = (fractions.length - 1) * tileLayout.gap;
    return (rowWidth(viewport) - gaps) / fractions.reduce((sum, part) => sum + part, 0);
}

export function homeLargeTile(viewport: number): TileShape {
    if (viewport < tileLayout.home.from) return video(rowWidth(viewport));
    const unit = homeUnit(viewport);
    return {
        width: tileLayout.home.fractions[0] * unit,
        height: 2 * video(unit).height + tileLayout.gap,
    };
}

export function homeSmallTile(viewport: number): TileShape {
    if (viewport < tileLayout.home.from) return video(rowWidth(viewport));
    return video(homeUnit(viewport));
}

export function catalogTile(viewport: number): TileShape {
    const { columns } = tileLayout.catalog.find((step) => viewport >= step.from)!;
    return video((rowWidth(viewport) - (columns - 1) * tileLayout.gap) / columns);
}
