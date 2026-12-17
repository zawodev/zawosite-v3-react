import type { Aspect } from './aspect-picker.tsx';

// the editable details of a Game as the form holds them: plain strings, empty for a missing Polish text
export interface DetailsForm {
    titleEn: string;
    titlePl: string;
    descriptionEn: string;
    descriptionPl: string;
    tagIds: number[];
    controls: string[];
    languages: string[];
    inDevelopment: boolean;
    aspect: Aspect;
}

export const emptyDetails: DetailsForm = {
    titleEn: '',
    titlePl: '',
    descriptionEn: '',
    descriptionPl: '',
    tagIds: [],
    controls: [],
    languages: [],
    inDevelopment: true,
    aspect: { width: 16, height: 9 },
};

interface Bilingual {
    en: string;
    pl: string | null;
}

export function detailsForm(game: {
    title: Bilingual;
    description: Bilingual;
    inDevelopment: boolean;
    aspectRatio: Aspect;
    tags: { id: number; name: Bilingual }[];
    controls: string[];
    languages: string[];
}): DetailsForm {
    return {
        titleEn: game.title.en,
        titlePl: game.title.pl ?? '',
        descriptionEn: game.description.en,
        descriptionPl: game.description.pl ?? '',
        tagIds: game.tags.map((tag) => tag.id),
        controls: game.controls,
        languages: game.languages,
        inDevelopment: game.inDevelopment,
        aspect: game.aspectRatio,
    };
}

export function detailsPayload(form: DetailsForm) {
    return {
        title: { en: form.titleEn, pl: form.titlePl.trim() || null },
        description: { en: form.descriptionEn, pl: form.descriptionPl.trim() || null },
        inDevelopment: form.inDevelopment,
        aspectRatio: form.aspect,
        tagIds: form.tagIds,
        controls: form.controls,
        languages: form.languages,
    };
}

export function detailsComplete(form: DetailsForm) {
    return form.titleEn.trim() !== '' && form.descriptionEn.trim() !== '';
}

// the Featured Games' slugs, first first
export function featuredOrder(games: { slug: string; featuredPosition: number | null }[]) {
    return games
        .filter((game) => game.featuredPosition !== null)
        .toSorted((a, b) => a.featuredPosition! - b.featuredPosition!)
        .map((game) => game.slug);
}

// moves an item one place up (-1) or down (1); at either end the list stays as it is
export function move<T>(list: T[], index: number, by: -1 | 1): T[] {
    const other = index + by;
    if (other < 0 || other >= list.length) return list;
    const moved = [...list];
    [moved[index], moved[other]] = [moved[other]!, moved[index]!];
    return moved;
}
