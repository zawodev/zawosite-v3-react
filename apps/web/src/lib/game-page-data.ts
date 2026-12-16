import { cache } from 'react';
import { type GameDetail, type GameSummary, getGame, listGames } from '@/api/generated';

// the slugs the API accepts at publish; anything else is a 404 without asking it
const slugShape = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// cached per request, so the page and its metadata share one call
export const loadGame = cache(async (slug: string): Promise<GameDetail | null> => {
    if (!slugShape.test(slug)) return null;
    const response = await getGame(slug);
    return response.status === 200 ? response.data : null;
});

export async function loadMoreGames(slug: string): Promise<GameSummary[]> {
    const { data: games } = await listGames();
    return games.filter((game) => game.slug !== slug);
}
