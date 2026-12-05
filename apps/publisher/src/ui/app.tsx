import { useEffect, useEffectEvent, useState, type ReactNode } from 'react';

interface Options {
    targets: { name: string; label: string }[];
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

interface Tag {
    id: number;
    name: { en: string; pl: string | null };
}

type Result =
    | { ok: true; playUrl: string; hubUrl: string; game: { currentBuild: { version: string } } }
    | { ok: false; code: string }
    | { ok: false; message: string };

const controlLabels: Record<string, string> = {
    wasd: 'WASD',
    arrows: 'Strzałki',
    space: 'Spacja',
    keyboard: 'Klawiatura',
    mouse: 'Mysz',
    touch: 'Dotyk',
    gamepad: 'Pad',
};

const errorMessages: Record<string, string> = {
    VALIDATION_FAILED:
        'API odrzuciło dane: sprawdź slug, tytuł i opis po angielsku, wersję i proporcje.',
    GAME_ALREADY_EXISTS: 'Gra o tym slugu już istnieje.',
    GAME_NOT_FOUND: 'Nie ma Gry o tym slugu.',
    GAME_BUILD_VERSION_TAKEN: 'Ta wersja tej Gry była już opublikowana.',
    GAME_BUILD_ID_TAKEN: 'Id buildu jest zajęte. Opublikuj jeszcze raz.',
    GAME_BUILD_FILES_MISSING: 'API nie widzi skopiowanych plików buildu.',
    TAG_NOT_FOUND: 'Któregoś z Tagów nie ma już na liście. Odśwież stronę.',
};

const inspectErrors: Record<string, string> = {
    NOT_A_FOLDER: 'To nie jest folder. Podaj pełną ścieżkę, zaczynając od /.',
    NO_INDEX_HTML: 'W folderze nie ma index.html, więc to nie jest eksport na web.',
};

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

async function call<T>(path: string, body?: unknown): Promise<T> {
    const response = await fetch(
        path,
        body === undefined
            ? undefined
            : {
                  method: 'POST',
                  headers: { 'content-type': 'application/json' },
                  body: JSON.stringify(body),
              },
    );
    const data = await response.json();
    if (!response.ok) throw new Error(data.message ?? `HTTP ${response.status}`);
    return data as T;
}

export function App() {
    const [options, setOptions] = useState<Options>();
    const [target, setTarget] = useState('dev');
    const [problem, setProblem] = useState<string>();

    const [dir, setDir] = useState('');
    const [inspection, setInspection] = useState<Inspection>();

    const [slug, setSlug] = useState('');
    // kept with the target and slug it answers for, so a stale answer never shows for another Game
    const [gameFor, setGameFor] = useState<{ key: string; info: GameInfo }>();
    const game = gameFor?.key === `${target}/${slug}` ? gameFor.info : undefined;
    const [tags, setTags] = useState<Tag[]>([]);

    const [titleEn, setTitleEn] = useState('');
    const [titlePl, setTitlePl] = useState('');
    const [descriptionEn, setDescriptionEn] = useState('');
    const [descriptionPl, setDescriptionPl] = useState('');
    const [tagIds, setTagIds] = useState<number[]>([]);
    const [controls, setControls] = useState<string[]>([]);
    const [languages, setLanguages] = useState('');
    const [inDevelopment, setInDevelopment] = useState(true);
    const [aspect, setAspect] = useState({ width: 16, height: 9 });

    const [engine, setEngine] = useState('');
    const [engineVersion, setEngineVersion] = useState('');
    const [version, setVersion] = useState('');

    const [publishing, setPublishing] = useState(false);
    const [result, setResult] = useState<Result>();

    useEffect(() => {
        call<Options>('/publisher/options').then(setOptions, (error: Error) =>
            setProblem(error.message),
        );
    }, []);

    useEffect(() => {
        call<Tag[]>(`/publisher/tags?target=${target}`).then(setTags, (error: Error) =>
            setProblem(`Nie mogę połączyć się z API celu: ${error.message}`),
        );
    }, [target]);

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
        setInspection(undefined);
        setResult(undefined);
        const found = await call<Inspection | { error: string }>('/publisher/inspect', {
            dir,
        }).catch((error: Error) => ({ error: error.message }));
        if ('error' in found) {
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
        const newGame = game?.exists
            ? null
            : {
                  title: { en: titleEn, pl: titlePl.trim() || null },
                  description: { en: descriptionEn, pl: descriptionPl.trim() || null },
                  inDevelopment,
                  aspectRatio: aspect,
                  tagIds,
                  controls,
                  languages: languages
                      .toLowerCase()
                      .split(/[\s,]+/)
                      .filter((code) => /^[a-z]{2}$/.test(code)),
              };
        const outcome = await call<Result>('/publisher/publish', {
            target,
            dir,
            slug,
            newGame,
            build: { version, engine, engineVersion: engineVersion.trim() || null },
        }).catch((error: Error) => ({ ok: false as const, message: error.message }));
        setResult(outcome);
        setPublishing(false);
        // the form moves on to the next version of the Game it just published
        if (outcome.ok) await showGame(target, slug);
    }

    const ready =
        inspection && game && engine && version && (game.exists || (titleEn && descriptionEn));

    return (
        <main className="mx-auto flex max-w-3xl flex-col gap-6 p-6">
            <header className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="text-2xl font-semibold">Publisher</h1>
                <Field label="Cel" id="target">
                    <select
                        id="target"
                        className={input}
                        value={target}
                        onChange={(event) => {
                            setProblem(undefined);
                            setTarget(event.target.value);
                        }}
                    >
                        {options?.targets.map((option) => (
                            <option key={option.name} value={option.name}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                </Field>
            </header>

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
                    <Field label="Slug (adres Gry, nie zmienia się później)" id="slug">
                        <input
                            id="slug"
                            className={input}
                            value={slug}
                            onChange={(event) => setSlug(event.target.value)}
                        />
                    </Field>
                    {slug && !slugPattern.test(slug) && (
                        <p className="text-destructive">
                            Tylko małe litery, cyfry i pojedyncze myślniki.
                        </p>
                    )}
                    {game?.exists && (
                        <p data-testid="game-status">
                            Istniejąca Gra „{game.title}”: nowy Game Build. Dotychczasowe wersje:{' '}
                            {game.versions.join(', ')}.
                        </p>
                    )}
                    {game && !game.exists && (
                        <p data-testid="game-status">Nowa Gra: Hub jej jeszcze nie zna.</p>
                    )}

                    {game && !game.exists && (
                        <>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <Field label="Tytuł (EN)" id="title-en">
                                    <input
                                        id="title-en"
                                        className={input}
                                        value={titleEn}
                                        onChange={(event) => setTitleEn(event.target.value)}
                                    />
                                </Field>
                                <Field label="Tytuł (PL, opcjonalnie)" id="title-pl">
                                    <input
                                        id="title-pl"
                                        className={input}
                                        value={titlePl}
                                        onChange={(event) => setTitlePl(event.target.value)}
                                    />
                                </Field>
                                <Field label="Opis (EN, Markdown)" id="description-en">
                                    <textarea
                                        id="description-en"
                                        rows={5}
                                        className={input}
                                        value={descriptionEn}
                                        onChange={(event) => setDescriptionEn(event.target.value)}
                                    />
                                </Field>
                                <Field label="Opis (PL, Markdown, opcjonalnie)" id="description-pl">
                                    <textarea
                                        id="description-pl"
                                        rows={5}
                                        className={input}
                                        value={descriptionPl}
                                        onChange={(event) => setDescriptionPl(event.target.value)}
                                    />
                                </Field>
                            </div>

                            <Choices title="Tagi">
                                {tags.length === 0 && (
                                    <span className="text-muted-foreground">
                                        Lista Tagów jest pusta.
                                    </span>
                                )}
                                {tags.map((tag) => (
                                    <Toggle
                                        key={tag.id}
                                        label={tag.name.pl ?? tag.name.en}
                                        checked={tagIds.includes(tag.id)}
                                        onChange={(on) => setTagIds(toggled(tagIds, tag.id, on))}
                                    />
                                ))}
                            </Choices>

                            <Choices title="Controle">
                                {options?.controls.map((control) => (
                                    <Toggle
                                        key={control}
                                        label={controlLabels[control] ?? control}
                                        checked={controls.includes(control)}
                                        onChange={(on) =>
                                            setControls(toggled(controls, control, on))
                                        }
                                    />
                                ))}
                            </Choices>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <Field label="Game Languages (kody ISO, np. en, pl)" id="languages">
                                    <input
                                        id="languages"
                                        className={input}
                                        placeholder="puste dla Gry bez tekstu"
                                        value={languages}
                                        onChange={(event) => setLanguages(event.target.value)}
                                    />
                                </Field>
                                <Field
                                    label="Proporcje ramki (szerokość : wysokość)"
                                    id="aspect-width"
                                >
                                    <div className="flex items-center gap-2">
                                        <input
                                            id="aspect-width"
                                            type="number"
                                            min={1}
                                            className={input}
                                            value={aspect.width}
                                            onChange={(event) =>
                                                setAspect({
                                                    ...aspect,
                                                    width: Number(event.target.value),
                                                })
                                            }
                                        />
                                        :
                                        <input
                                            aria-label="Wysokość ramki"
                                            type="number"
                                            min={1}
                                            className={input}
                                            value={aspect.height}
                                            onChange={(event) =>
                                                setAspect({
                                                    ...aspect,
                                                    height: Number(event.target.value),
                                                })
                                            }
                                        />
                                    </div>
                                </Field>
                            </div>
                            <Toggle
                                label="In Development (Gra wciąż dostaje nowe buildy)"
                                checked={inDevelopment}
                                onChange={setInDevelopment}
                            />
                        </>
                    )}
                </Section>
            )}

            {game && (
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
                        </>
                    ) : 'code' in result ? (
                        (errorMessages[result.code] ?? result.code)
                    ) : (
                        `Publikacja się nie udała: ${result.message}`
                    )}
                </p>
            )}
        </main>
    );
}

function toggled<T>(list: T[], item: T, on: boolean): T[] {
    return on ? [...list, item] : list.filter((existing) => existing !== item);
}

const input =
    'w-full rounded-md border border-input bg-background px-3 py-2 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring';
const button =
    'rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground disabled:opacity-50';

function Section({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5 text-card-foreground">
            <h2 className="text-lg font-semibold">{title}</h2>
            {children}
        </section>
    );
}

function Field({
    label,
    id,
    grow,
    children,
}: {
    label: string;
    id: string;
    grow?: boolean;
    children: ReactNode;
}) {
    return (
        <div className={`flex flex-col gap-1 ${grow ? 'flex-1' : ''}`}>
            <label htmlFor={id} className="text-sm text-muted-foreground">
                {label}
            </label>
            {children}
        </div>
    );
}

function Choices({ title, children }: { title: string; children: ReactNode }) {
    return (
        <fieldset className="flex flex-wrap gap-x-4 gap-y-2">
            <legend className="mb-2 text-sm text-muted-foreground">{title}</legend>
            {children}
        </fieldset>
    );
}

function Toggle({
    label,
    checked,
    onChange,
}: {
    label: string;
    checked: boolean;
    onChange: (on: boolean) => void;
}) {
    return (
        <label className="flex items-center gap-2">
            <input
                type="checkbox"
                checked={checked}
                onChange={(event) => onChange(event.target.checked)}
            />
            {label}
        </label>
    );
}
