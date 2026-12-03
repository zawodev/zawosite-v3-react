// PROTOTYPE: static sample content, shaped like the Hub's vocabulary in CONTEXT.md

export type Game = {
    slug: string;
    title: string;
    short: string;
    genre: string;
    players: 'Singleplayer' | 'Multiplayer';
    engine: 'Godot 4.5' | 'Unity 2022';
    inDevelopment: boolean;
    build: string;
    updated: string;
    tagline: string;
    description: string;
    thumbnail: string;
};

export const games: Game[] = [
    {
        slug: 'wtz',
        title: 'Wielki Turniej Zawodowców',
        short: 'WTZ',
        genre: 'Arena brawler',
        players: 'Multiplayer',
        engine: 'Godot 4.5',
        inDevelopment: true,
        build: '0.14.2',
        updated: '2026-11-28',
        tagline: 'Fifty champions, one small town, one arena.',
        description:
            'Pick a champion, gear up at the town shop and fight your way through the arena with Friends. Balance changes land every week or two.',
        thumbnail: '/games/wtz/thumbnail.jpg',
    },
    {
        slug: 'full-life',
        title: 'Full Life: Steal Piwo',
        short: 'Full Life',
        genre: 'Adventure',
        players: 'Singleplayer',
        engine: 'Unity 2022',
        inDevelopment: false,
        build: '1.0.3',
        updated: '2026-05-10',
        tagline: 'The evil warlock RaV stole the long-weekend beer.',
        description:
            'Set off on a quest across the countryside to win back what is yours and save the long weekend.',
        thumbnail: '/games/full-life/thumbnail.jpg',
    },
    {
        slug: 'ping-pong-in-space',
        title: 'Ping Pong in SPACE!',
        short: 'Ping Pong',
        genre: 'Arcade',
        players: 'Multiplayer',
        engine: 'Unity 2022',
        inDevelopment: false,
        build: '1.1.0',
        updated: '2025-09-23',
        tagline: 'Pong, but in zero gravity.',
        description: 'Classic two-paddle pong with a cosmic mood. Arrow keys or W/S.',
        thumbnail: '/games/ping-pong-in-space/thumbnail.jpg',
    },
    {
        slug: 'the-last-raccoon',
        title: 'The Last Raccoon',
        short: 'Raccoon',
        genre: 'Tower defense',
        players: 'Singleplayer',
        engine: 'Unity 2022',
        inDevelopment: false,
        build: '1.0.0',
        updated: '2025-09-06',
        tagline: 'The last surviving raccoon in a world without dirt.',
        description:
            'Defend your rescuer’s electric car, build turrets and keep them powered in a grimy take on far-too-clean cities.',
        thumbnail: '/games/the-last-raccoon/thumbnail.jpg',
    },
    {
        slug: 'cleaning-time',
        title: 'Cleaning Time!',
        short: 'Cleaning Time',
        genre: 'Action',
        players: 'Singleplayer',
        engine: 'Unity 2022',
        inDevelopment: false,
        build: '1.2.1',
        updated: '2025-09-03',
        tagline: 'One preschooler. Every toy in the kindergarten.',
        description:
            'An over-energetic preschooler sets out to tidy up the whole kindergarten, alone, while everyone else has other plans.',
        thumbnail: '/games/cleaning-time/thumbnail.jpg',
    },
];

// the owner picks which Game the home page promotes
export const featured = games.find((g) => g.slug === 'wtz')!;

export function gameBySlug(slug: string) {
    return games.find((g) => g.slug === slug);
}

export function engineFamily(game: Game) {
    return game.engine.split(' ')[0]!;
}

export const builds = [
    { v: '0.14.2', d: '28 Nov 2026', note: 'Shop rebalance, lobby fixes' },
    { v: '0.14.1', d: '21 Nov 2026', note: 'New champion: Kradziej Kuba' },
    { v: '0.14.0', d: '14 Nov 2026', note: 'Arena v2' },
    { v: '0.13.0', d: '30 Oct 2026', note: 'Champion select rework' },
];

export type Comment = {
    id: string;
    author: string;
    role?: 'Admin' | 'Friend';
    when: string;
    body: string;
    likes: number;
    replies?: Comment[];
};

export const comments: Comment[] = [
    {
        id: 'c1',
        author: 'ben',
        role: 'Friend',
        when: '2 hours ago',
        body: 'Champion select feels so much better since 0.13. Policjant Wiesiek is still way too strong though.',
        likes: 4,
        replies: [
            {
                id: 'c1r1',
                author: 'zawodev',
                role: 'Admin',
                when: '1 hour ago',
                body: 'Wiesiek nerf lands in 0.14.3, promise.',
                likes: 6,
            },
            {
                id: 'c1r2',
                author: 'wiesiek',
                role: 'Friend',
                when: '45 minutes ago',
                body: 'Leave Wiesiek alone.',
                likes: 9,
            },
        ],
    },
    {
        id: 'c2',
        author: 'kuba',
        role: 'Friend',
        when: 'yesterday',
        body: 'Got kicked from the lobby twice tonight, both times right after the shop screen.',
        likes: 2,
    },
    {
        id: 'c3',
        author: 'maja',
        when: '3 days ago',
        body: 'The town art is gorgeous. Any chance of a night version?',
        likes: 11,
    },
];

export const me = { name: 'zawodev', role: 'Admin' as const };

export const friendsOnline = ['ben', 'kuba', 'maja', 'wiesiek'];

export const hubVersion = '3.0.0-dev';

export function formatDate(iso: string) {
    return new Date(iso + 'T12:00:00Z').toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
    });
}

export function initials(name: string) {
    return name.slice(0, 2).toUpperCase();
}
