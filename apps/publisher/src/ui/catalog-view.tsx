import { useEffect, useEffectEvent, useState } from 'react';
import {
    detailsComplete,
    detailsForm,
    detailsPayload,
    featuredOrder,
    move,
    type DetailsForm,
} from './catalog.ts';
import { DetailsFields } from './details-fields.tsx';
import { apiErrors, button, call, Field, input, quietButton, Section } from './parts.tsx';
import type { Options } from './publish-view.tsx';
import type { Tag } from './tag-picker.tsx';
import { ThumbnailEditor } from './thumbnail-editor.tsx';

interface Bilingual {
    en: string;
    pl: string | null;
}

interface GameSummary {
    slug: string;
    title: Bilingual;
    thumbnail: string | null;
    featuredPosition: number | null;
    currentBuild: { version: string };
}

interface GameDetail extends GameSummary {
    description: Bilingual;
    inDevelopment: boolean;
    aspectRatio: { width: number; height: number };
    tags: Tag[];
    controls: string[];
    languages: string[];
    builds: { id: string; version: string; publishedAt: string }[];
}

type Outcome = { ok: true; game: GameDetail; thumbnailCode?: string } | { ok: false; code: string };

// everything about Games already in the Hub: their details, the Featured Games and the Tags
export function CatalogView({
    target,
    options,
    tags,
    onTagsChange,
    onNewBuild,
}: {
    target: string;
    options: Options | undefined;
    tags: Tag[];
    onTagsChange: (tags: Tag[]) => void;
    onNewBuild: (slug: string) => void;
}) {
    const [games, setGames] = useState<GameSummary[]>([]);
    const [problem, setProblem] = useState<string>();
    const [selected, setSelected] = useState<GameDetail>();
    const [form, setForm] = useState<DetailsForm>();
    const [thumbnail, setThumbnail] = useState<string | null>(null);
    const [saves, setSaves] = useState(0);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState<string>();
    const [featured, setFeatured] = useState<string[]>([]);
    const [featuredSaved, setFeaturedSaved] = useState<string>();

    function loadGames(forTarget: string) {
        return call<GameSummary[]>(`/publisher/games?target=${forTarget}`).then(
            (list) => {
                setGames(list);
                setFeatured(featuredOrder(list));
            },
            (error: Error) => setProblem(`Nie mogę pobrać Gier: ${error.message}`),
        );
    }

    const loadGamesNow = useEffectEvent(loadGames);

    useEffect(() => {
        loadGamesNow(target);
    }, [target]);

    async function open(slug: string) {
        setSaved(undefined);
        const { game } = await call<{ game: GameDetail | null }>(
            `/publisher/game-detail?target=${target}&slug=${slug}`,
        ).catch((error: Error) => {
            setProblem(`Nie mogę otworzyć Gry: ${error.message}`);
            return { game: undefined };
        });
        if (game === undefined) return;
        if (!game) return setProblem('Tej Gry już nie ma.');
        setSelected(game);
        setForm(detailsForm(game));
        setThumbnail(null);
    }

    async function save() {
        if (!selected || !form) return;
        setSaving(true);
        const outcome = await call<Outcome>('/publisher/edit', {
            target,
            slug: selected.slug,
            details: detailsPayload(form),
            thumbnail,
        }).catch((error: Error) => ({ ok: false as const, code: error.message }));
        setSaving(false);
        if (!outcome.ok) return setSaved(apiErrors[outcome.code] ?? outcome.code);
        setSelected(outcome.game);
        setForm(detailsForm(outcome.game));
        setThumbnail(null);
        setSaves((count) => count + 1);
        setSaved(
            outcome.thumbnailCode
                ? `Dane zapisane, ale miniatura nie weszła: ${apiErrors[outcome.thumbnailCode] ?? outcome.thumbnailCode}`
                : 'Zapisane.',
        );
        await loadGames(target);
    }

    async function saveFeatured() {
        const outcome = await call<{ slugs?: string[]; code?: string }>('/publisher/featured', {
            target,
            slugs: featured,
        }).catch((error: Error): { slugs?: string[]; tag?: Tag; code?: string } => ({
            code: error.message,
        }));
        setFeaturedSaved(
            outcome.slugs ? 'Kolejność zapisana.' : (apiErrors[outcome.code!] ?? outcome.code),
        );
        await loadGames(target);
    }

    const titleOf = (slug: string) => games.find((game) => game.slug === slug)?.title.en ?? slug;
    // thumbnails live on the Hub's own origin
    const hubOrigin = options?.targets.find((option) => option.name === target)?.hubOrigin;

    return (
        <>
            {problem && (
                <p
                    role="alert"
                    className="rounded-md border border-destructive p-3 text-destructive"
                >
                    {problem}
                </p>
            )}

            <Section title="Gry">
                {games.length === 0 && (
                    <p className="text-muted-foreground">Hub nie ma jeszcze Gier.</p>
                )}
                <ul className="flex flex-col gap-2">
                    {games.map((game) => (
                        <li key={game.slug}>
                            <button
                                type="button"
                                className={`${quietButton} flex w-full items-center gap-3 text-left ${selected?.slug === game.slug ? 'bg-accent text-accent-foreground' : ''}`}
                                onClick={() => open(game.slug)}
                            >
                                <span className="font-medium">
                                    {game.title.pl ?? game.title.en}
                                </span>
                                <span className="font-mono text-xs text-muted-foreground">
                                    {game.slug} · {game.currentBuild.version}
                                    {game.featuredPosition !== null &&
                                        ` · Featured #${game.featuredPosition}`}
                                </span>
                            </button>
                        </li>
                    ))}
                </ul>
            </Section>

            {selected && form && (
                <Section title={`Edycja: ${selected.title.en}`}>
                    <p className="font-mono text-sm">
                        slug: {selected.slug}{' '}
                        <span className="text-muted-foreground">(nie da się go zmienić)</span>
                    </p>
                    <DetailsFields
                        form={form}
                        onChange={setForm}
                        target={target}
                        tags={tags}
                        onTagsChange={onTagsChange}
                        controls={options?.controls ?? []}
                    />

                    <div className="flex flex-col gap-2">
                        <p className="text-sm text-muted-foreground">
                            {selected.thumbnail
                                ? 'Obecna miniatura. Wybierz obrazek niżej, żeby ją zastąpić.'
                                : 'Gra nie ma jeszcze miniatury.'}
                        </p>
                        {selected.thumbnail && hubOrigin && (
                            <img
                                src={`${hubOrigin}${selected.thumbnail}`}
                                alt="Obecna miniatura"
                                className="w-64 rounded-sm"
                            />
                        )}
                        <ThumbnailEditor
                            key={`${selected.slug}/${saves}`}
                            onChange={setThumbnail}
                        />
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <button
                            type="button"
                            className={button}
                            disabled={!detailsComplete(form) || saving}
                            onClick={save}
                        >
                            {saving ? 'Zapisuję…' : 'Zapisz zmiany'}
                        </button>
                        <button
                            type="button"
                            className={quietButton}
                            onClick={() => onNewBuild(selected.slug)}
                        >
                            Nowy Game Build tej Gry
                        </button>
                        {saved && <span role="status">{saved}</span>}
                    </div>

                    <div>
                        <h3 className="text-sm text-muted-foreground">Historia Game Buildów</h3>
                        <ul className="font-mono text-sm">
                            {selected.builds.map((build) => (
                                <li key={build.id}>
                                    {build.version} ·{' '}
                                    {new Date(build.publishedAt).toLocaleString('pl')}
                                </li>
                            ))}
                        </ul>
                    </div>
                </Section>
            )}

            <Section title="Featured Games">
                <p className="text-sm text-muted-foreground">
                    Pierwsza Gra trafia do dużego kafla na Home, kolejne cztery do małych. Puste
                    miejsca Home wypełnia najnowszymi Grami.
                </p>
                <ol className="flex flex-col gap-2">
                    {featured.map((slug, index) => (
                        <li key={slug} className="flex items-center gap-2">
                            <span className="w-6 font-mono text-sm">{index + 1}.</span>
                            <span className="flex-1">{titleOf(slug)}</span>
                            <button
                                type="button"
                                className={quietButton}
                                aria-label={`Wyżej: ${titleOf(slug)}`}
                                onClick={() => setFeatured(move(featured, index, -1))}
                            >
                                ↑
                            </button>
                            <button
                                type="button"
                                className={quietButton}
                                aria-label={`Niżej: ${titleOf(slug)}`}
                                onClick={() => setFeatured(move(featured, index, 1))}
                            >
                                ↓
                            </button>
                            <button
                                type="button"
                                className={quietButton}
                                aria-label={`Usuń z Featured: ${titleOf(slug)}`}
                                onClick={() =>
                                    setFeatured(featured.filter((other) => other !== slug))
                                }
                            >
                                ✕
                            </button>
                        </li>
                    ))}
                </ol>
                <Field label="Dodaj do Featured" id="featured-add">
                    <select
                        id="featured-add"
                        className={input}
                        value=""
                        onChange={(event) => setFeatured([...featured, event.target.value])}
                    >
                        <option value="">wybierz Grę</option>
                        {games
                            .filter((game) => !featured.includes(game.slug))
                            .map((game) => (
                                <option key={game.slug} value={game.slug}>
                                    {game.title.en}
                                </option>
                            ))}
                    </select>
                </Field>
                <div className="flex items-center gap-3">
                    <button type="button" className={button} onClick={saveFeatured}>
                        Zapisz kolejność
                    </button>
                    {featuredSaved && <span role="status">{featuredSaved}</span>}
                </div>
            </Section>

            <Section title="Tagi">
                <p className="text-sm text-muted-foreground">
                    Zmiana nazwy działa od razu na wszystkich Grach z tym Tagiem. Nowe Tagi dodajesz
                    przy Grze.
                </p>
                <ul className="flex flex-col gap-2">
                    {tags.map((tag) => (
                        <TagRow
                            key={tag.id}
                            tag={tag}
                            target={target}
                            onRenamed={(renamed) =>
                                onTagsChange(
                                    tags.map((other) =>
                                        other.id === renamed.id ? renamed : other,
                                    ),
                                )
                            }
                        />
                    ))}
                </ul>
            </Section>
        </>
    );
}

function TagRow({
    tag,
    target,
    onRenamed,
}: {
    tag: Tag;
    target: string;
    onRenamed: (tag: Tag) => void;
}) {
    const [en, setEn] = useState(tag.name.en);
    const [pl, setPl] = useState(tag.name.pl ?? '');
    const [message, setMessage] = useState<string>();
    const changed = en !== tag.name.en || pl !== (tag.name.pl ?? '');

    async function rename() {
        const outcome = await call<{ tag?: Tag; code?: string }>('/publisher/tags/rename', {
            target,
            id: tag.id,
            name: { en: en.trim(), pl: pl.trim() || null },
        }).catch((error: Error): { slugs?: string[]; tag?: Tag; code?: string } => ({
            code: error.message,
        }));
        if (outcome.tag) {
            onRenamed(outcome.tag);
            setMessage('Zapisane.');
        } else {
            setMessage(apiErrors[outcome.code!] ?? outcome.code);
        }
    }

    return (
        <li className="grid grid-cols-[1fr_1fr_auto] items-center gap-2">
            <input
                className={input}
                aria-label={`Angielska nazwa Tagu ${tag.name.en}`}
                value={en}
                onChange={(event) => setEn(event.target.value)}
            />
            <input
                className={input}
                aria-label={`Polska nazwa Tagu ${tag.name.en}`}
                placeholder="polska nazwa (opcjonalnie)"
                value={pl}
                onChange={(event) => setPl(event.target.value)}
            />
            <button
                type="button"
                className={quietButton}
                disabled={!changed || !en.trim()}
                onClick={rename}
            >
                Zapisz
            </button>
            {message && <span className="col-span-3 text-sm">{message}</span>}
        </li>
    );
}
