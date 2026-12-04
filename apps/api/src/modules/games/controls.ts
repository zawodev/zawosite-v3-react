// the Hub draws each Control as an icon, so adding one here also needs its icon in the web tier
export const controls = [
    'wasd',
    'arrows',
    'space',
    'keyboard',
    'mouse',
    'touch',
    'gamepad',
] as const;

export type Control = (typeof controls)[number];
