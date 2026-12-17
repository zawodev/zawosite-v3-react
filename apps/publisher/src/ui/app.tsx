import { useEffect, useState } from 'react';
import { CatalogView } from './catalog-view.tsx';
import { call, Field, input } from './parts.tsx';
import { PublishView, type Options } from './publish-view.tsx';
import type { Tag } from './tag-picker.tsx';

type View = 'publish' | 'catalog';

export function App() {
    const [options, setOptions] = useState<Options>();
    const [target, setTarget] = useState('dev');
    const [problem, setProblem] = useState<string>();
    const [tags, setTags] = useState<Tag[]>([]);
    const [view, setView] = useState<View>('publish');
    // a new Game Build started from the catalog opens the publish view on that Game; the key remounts it
    const [publishFor, setPublishFor] = useState({ slug: '', key: 0 });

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

    const tab = (name: View, label: string) => (
        <button
            type="button"
            role="tab"
            aria-selected={view === name}
            className={`rounded-md px-3 py-1 ${view === name ? 'bg-primary text-primary-foreground' : 'hover:bg-accent'}`}
            onClick={() => setView(name)}
        >
            {label}
        </button>
    );

    return (
        <main className="mx-auto flex max-w-3xl flex-col gap-6 p-6">
            <header className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <h1 className="text-2xl font-semibold">Publisher</h1>
                    <div role="tablist" className="flex gap-1">
                        {tab('publish', 'Publikuj')}
                        {tab('catalog', 'Katalog')}
                    </div>
                </div>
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

            {view === 'publish' ? (
                <PublishView
                    key={`${target}/${publishFor.key}`}
                    target={target}
                    options={options}
                    tags={tags}
                    onTagsChange={setTags}
                    initialSlug={publishFor.slug}
                />
            ) : (
                <CatalogView
                    key={target}
                    target={target}
                    options={options}
                    tags={tags}
                    onTagsChange={setTags}
                    onNewBuild={(slug) => {
                        setPublishFor({ slug, key: publishFor.key + 1 });
                        setView('publish');
                    }}
                />
            )}
        </main>
    );
}
