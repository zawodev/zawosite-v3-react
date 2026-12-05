import { useEffect, useEffectEvent, useState } from 'react';
import { AspectPicker } from './aspect-picker.tsx';
import { LanguagePicker } from './language-picker.tsx';
import {
    button,
    call,
    Choices,
    Field,
    input,
    Permanent,
    Section,
    Toggle,
    toggled,
} from './parts.tsx';
import { TagPicker, type Tag } from './tag-picker.tsx';
import { ThumbnailEditor } from './thumbnail-editor.tsx';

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

export function App() {
    const [options, setOptions] = useState<Options>();
    const [target, setTarget] = useState('dev');
    const [problem, setProblem] = useState<string>();

    const [dir, setDir] = useState('');
    const [inspection, setInspection] = useState<Inspection>();

    const [slug, setSlug] = useState('');
    // the last answer stays on screen while the next one loads, so the form never blinks; it carries the
    // target and slug it is for, and only an answer for the current ones lets the form publish
    const [gameFor, setGameFor] = useState<{ key: string; info: GameInfo }>();
    const game = gameFor?.info;
    const gameCurrent = gameFor?.key === `${target}/${slug}`;
    const [tags, setTags] = useState<Tag[]>([]);

    const [titleEn, setTitleEn] = useState('');
    const [titlePl, setTitlePl] = useState('');
    const [descriptionEn, setDescriptionEn] = useState('');
    const [descriptionPl, setDescriptionPl] = useState('');
    const [tagIds, setTagIds] = useState<number[]>([]);
    const [controls, setControls] = useState<string[]>([]);
    const [languages, setLanguages] = useState<string[]>([]);
    const [inDevelopment, setInDevelopment] = useState(true);
    const [aspect, setAspect] = useState({ width: 16, height: 9 });
    const [customAspect, setCustomAspect] = useState(false);
    const [thumbnail, setThumbnail] = useState<string | null>(null);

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
        const newGame = game?.exists
            ? null
            : {
                  title: { en: titleEn, pl: titlePl.trim() || null },
                  description: { en: descriptionEn, pl: descriptionPl.trim() || null },
                  inDevelopment,
                  aspectRatio: aspect,
                  tagIds,
                  controls,
                  languages,
              };
        const outcome = await call<Result>('/publisher/publish', {
            target,
            dir,
            slug,
            newGame,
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
        (game?.exists || (titleEn.trim() && descriptionEn.trim()));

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
                            publikacji. Resztę danych Gry zmienisz później w edycji Gier.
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

                            <TagPicker
                                target={target}
                                tags={tags}
                                selected={tagIds}
                                onTagsChange={setTags}
                                onSelectedChange={setTagIds}
                            />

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

                            <LanguagePicker selected={languages} onChange={setLanguages} />

                            <AspectPicker
                                aspect={aspect}
                                custom={customAspect}
                                onChange={setAspect}
                                onCustomChange={setCustomAspect}
                            />

                            <Toggle
                                label="In Development (Gra wciąż dostaje nowe buildy)"
                                checked={inDevelopment}
                                onChange={setInDevelopment}
                            />
                        </>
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
                                    już opublikowany; spróbuj miniatury jeszcze raz przy edycji Gry.
                                </span>
                            )}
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
