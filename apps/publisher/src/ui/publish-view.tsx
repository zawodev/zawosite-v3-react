import { useEffect, useEffectEvent, useState } from 'react';
import { detailsComplete, detailsPayload, emptyDetails } from './catalog.ts';
import { DetailsFields } from './details-fields.tsx';
import { apiErrors, button, call, Field, input, Permanent, Section } from './parts.tsx';
import type { Tag } from './tag-picker.tsx';
import { ThumbnailEditor } from './thumbnail-editor.tsx';

export interface Options {
    targets: { name: string; label: string; hubOrigin: string }[];
    controls: string[];
    engines: string[];
}

interface Inspection {
    engine: string | null;
    fileCount: number;
    suggestedSlug: string;
}

interface GameInfo {
    exists: boolean;
    title: string | null;
    versions: string[];
    suggestedVersion: string | null;
}

type Result =
    | {
          ok: true;
          playUrl: string;
          hubUrl: string;
          game: { currentBuild: { version: string } };
          thumbnailCode?: string;
      }
    | { ok: false; code: string }
    | { ok: false; message: string };

const inspectErrors: Record<string, string> = {
    NOT_A_FOLDER: 'To nie jest folder. Podaj pełną ścieżkę, zaczynając od /.',
    NO_INDEX_HTML: 'W folderze nie ma index.html, więc to nie jest eksport na web.',
};

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// publishes a build folder: a new Game with its details, or a new Game Build of one the Hub knows
export function PublishView({
    target,
    options,
    tags,
    onTagsChange,
    initialSlug,
}: {
    target: string;
    options: Options | undefined;
    tags: Tag[];
    onTagsChange: (tags: Tag[]) => void;
    // from the catalog's "new Game Build" button
    initialSlug: string;
}) {
    const [problem, setProblem] = useState<string>();
    const [dir, setDir] = useState('');
    const [inspection, setInspection] = useState<Inspection>();

    const [slug, setSlug] = useState(initialSlug);
    // the last answer stays on screen while the next one loads, so the form never blinks; it carries the
    // target and slug it is for, and only an answer for the current ones lets the form publish
    const [gameFor, setGameFor] = useState<{ key: string; info: GameInfo }>();
    const game = gameFor?.info;
    const gameCurrent = gameFor?.key === `${target}/${slug}`;

    const [details, setDetails] = useState(emptyDetails);
    const [thumbnail, setThumbnail] = useState<string | null>(null);
    const [engine, setEngine] = useState('');
    const [engineVersion, setEngineVersion] = useState('');
    const [version, setVersion] = useState('');

    const [publishing, setPublishing] = useState(false);
    const [result, setResult] = useState<Result>();

    function showGame(forTarget: string, forSlug: string) {
        return call<GameInfo>(`/publisher/game?target=${forTarget}&slug=${forSlug}`).then(
            (info) => {
                setGameFor({ key: `${forTarget}/${forSlug}`, info });
                if (info.suggestedVersion) setVersion(info.suggestedVersion);
            },
            (error: Error) => setProblem(error.message),
        );
    }

    const showGameLater = useEffectEvent(showGame);

    useEffect(() => {
        if (!slugPattern.test(slug)) return;
        const timer = setTimeout(() => showGameLater(target, slug), 300);
        return () => clearTimeout(timer);
    }, [slug, target]);

    async function inspect() {
        setResult(undefined);
        const found = await call<Inspection | { error: string }>('/publisher/inspect', {
            dir,
        }).catch((error: Error) => ({ error: error.message }));
        if ('error' in found) {
            setInspection(undefined);
            setProblem(inspectErrors[found.error] ?? found.error);
            return;
        }
        setProblem(undefined);
        setInspection(found);
        setEngine(found.engine ?? '');
        if (!slug) setSlug(found.suggestedSlug);
    }

    async function submit() {
        setPublishing(true);
        setResult(undefined);
        const outcome = await call<Result>('/publisher/publish', {
            target,
            dir,
            slug,
            newGame: game?.exists ? null : detailsPayload(details),
            build: { version, engine, engineVersion: engineVersion.trim() || null },
            thumbnail,
        }).catch((error: Error) => ({ ok: false as const, message: error.message }));
        setResult(outcome);
        setPublishing(false);
        // the form moves on to the next version of the Game it just published
        if (outcome.ok) await showGame(target, slug);
    }

    const ready =
        inspection &&
        gameCurrent &&
        engine &&
        version &&
        (game?.exists || detailsComplete(details));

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

            <Section title="Folder z buildem">
                <div className="flex gap-2">
                    <Field label="Ścieżka do folderu eksportu" id="dir" grow>
                        <input
                            id="dir"
                            className={input}
                            placeholder="/home/…/export/web"
                            value={dir}
                            onChange={(event) => setDir(event.target.value)}
                        />
                    </Field>
                    <button type="button" className={`${button} self-end`} onClick={inspect}>
                        Wczytaj
                    </button>
                </div>
                {inspection && (
                    <p className="text-muted-foreground">
                        Plików: {inspection.fileCount}. Silnik:{' '}
                        {inspection.engine ?? 'nie rozpoznany, wybierz niżej'}.
                    </p>
                )}
            </Section>

            {inspection && (
                <Section title="Gra">
                    <Field
                        label="Slug"
                        id="slug"
                        hint={
                            slugPattern.test(slug)
                                ? `Adres Gry: /games/${slug}`
                                : 'Tylko małe litery, cyfry i pojedyncze myślniki.'
                        }
                    >
                        <input
                            id="slug"
                            className={input}
                            value={slug}
                            onChange={(event) => setSlug(event.target.value)}
                        />
                    </Field>
                    {game && !game.exists && (
                        <Permanent>
                            slug jest częścią adresu Gry i nie da się go zmienić po pierwszej
                            publikacji. Resztę danych Gry zmienisz później w Katalogu.
                        </Permanent>
                    )}
                    {slugPattern.test(slug) && (
                        <p data-testid="game-status" aria-busy={!gameCurrent}>
                            {!gameCurrent
                                ? 'Sprawdzam, czy Hub zna tę Grę…'
                                : game?.exists
                                  ? `Istniejąca Gra „${game.title}”: nowy Game Build. Dotychczasowe wersje: ${game.versions.join(', ')}.`
                                  : 'Nowa Gra: Hub jej jeszcze nie zna.'}
                        </p>
                    )}

                    {game && !game.exists && (
                        <DetailsFields
                            form={details}
                            onChange={setDetails}
                            target={target}
                            tags={tags}
                            onTagsChange={onTagsChange}
                            controls={options?.controls ?? []}
                        />
                    )}

                    {game && (
                        <>
                            {game.exists && (
                                <p className="text-sm text-muted-foreground">
                                    Miniatura jest opcjonalna: wybierz obrazek tylko, jeśli chcesz
                                    zmienić obecną.
                                </p>
                            )}
                            <ThumbnailEditor onChange={setThumbnail} />
                        </>
                    )}
                </Section>
            )}

            {inspection && game && (
                <Section title="Game Build">
                    <div className="grid gap-4 sm:grid-cols-3">
                        <Field label="Wersja" id="version">
                            <input
                                id="version"
                                className={input}
                                value={version}
                                onChange={(event) => setVersion(event.target.value)}
                            />
                        </Field>
                        <Field label="Silnik" id="engine">
                            <select
                                id="engine"
                                className={input}
                                value={engine}
                                onChange={(event) => setEngine(event.target.value)}
                            >
                                <option value="">wybierz</option>
                                {options?.engines.map((name) => (
                                    <option key={name} value={name}>
                                        {name}
                                    </option>
                                ))}
                            </select>
                        </Field>
                        <Field label="Wersja silnika (opcjonalnie)" id="engine-version">
                            <input
                                id="engine-version"
                                className={input}
                                placeholder="np. 4.5"
                                value={engineVersion}
                                onChange={(event) => setEngineVersion(event.target.value)}
                            />
                        </Field>
                    </div>
                    <Permanent>
                        wersja, silnik i data zostają w historii Gry; tej wersji nie użyjesz drugi
                        raz.
                    </Permanent>
                    <button
                        type="button"
                        className={`${button} self-start`}
                        disabled={!ready || publishing}
                        onClick={submit}
                    >
                        {publishing ? 'Publikuję…' : 'Publikuj'}
                    </button>
                </Section>
            )}

            {result && (
                <p
                    role="status"
                    className={`rounded-md border p-3 ${result.ok ? 'border-border' : 'border-destructive text-destructive'}`}
                >
                    {result.ok ? (
                        <>
                            Opublikowane: wersja {result.game.currentBuild.version}.{' '}
                            <a
                                className="underline"
                                href={result.hubUrl}
                                target="_blank"
                                rel="noreferrer"
                            >
                                Strona Gry
                            </a>
                            ,{' '}
                            <a
                                className="underline"
                                href={result.playUrl}
                                target="_blank"
                                rel="noreferrer"
                            >
                                Game Build na play.
                            </a>
                            {result.thumbnailCode && (
                                <span className="block text-destructive">
                                    Miniatura nie weszła ({result.thumbnailCode}). Game Build jest
                                    już opublikowany; ustaw miniaturę jeszcze raz w Katalogu.
                                </span>
                            )}
                        </>
                    ) : 'code' in result ? (
                        (apiErrors[result.code] ?? result.code)
                    ) : (
                        `Publikacja się nie udała: ${result.message}`
                    )}
                </p>
            )}
        </>
    );
}
