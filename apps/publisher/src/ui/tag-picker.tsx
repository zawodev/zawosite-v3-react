import { useState } from 'react';
import { call, input, quietButton } from './parts.tsx';

export interface Tag {
    id: number;
    name: { en: string; pl: string | null };
}

const label = (tag: Tag) => (tag.name.pl ? `${tag.name.pl} / ${tag.name.en}` : tag.name.en);

// picks from the Hub's Tags, which live in its database; a Tag the list lacks is added on the spot
export function TagPicker({
    target,
    tags,
    selected,
    onTagsChange,
    onSelectedChange,
}: {
    target: string;
    tags: Tag[];
    selected: number[];
    onTagsChange: (tags: Tag[]) => void;
    onSelectedChange: (selected: number[]) => void;
}) {
    const [query, setQuery] = useState('');
    const [newPl, setNewPl] = useState('');
    const [adding, setAdding] = useState(false);
    const [problem, setProblem] = useState<string>();

    const wanted = query.trim().toLowerCase();
    const matches = tags.filter(
        (tag) =>
            !selected.includes(tag.id) &&
            (tag.name.en.toLowerCase().includes(wanted) ||
                (tag.name.pl ?? '').toLowerCase().includes(wanted)),
    );
    const known = tags.some(
        (tag) => tag.name.en.toLowerCase() === wanted || tag.name.pl?.toLowerCase() === wanted,
    );

    async function add() {
        setProblem(undefined);
        const result = await call<{ tag?: Tag; code?: string }>('/publisher/tags', {
            target,
            name: { en: query.trim(), pl: newPl.trim() || null },
        }).catch((error: Error): { tag?: Tag; code?: string } => ({ code: error.message }));
        if (!result.tag) {
            setProblem(
                result.code === 'TAG_ALREADY_EXISTS'
                    ? 'Tag o tej angielskiej nazwie już jest na liście.'
                    : `Nie udało się dodać Tagu: ${result.code}`,
            );
            return;
        }
        onTagsChange([...tags, result.tag]);
        onSelectedChange([...selected, result.tag.id]);
        setQuery('');
        setNewPl('');
        setAdding(false);
    }

    return (
        <fieldset className="flex flex-col gap-2">
            <legend className="mb-1 text-sm text-muted-foreground">Tagi</legend>
            <div className="flex flex-wrap gap-2">
                {selected.length === 0 && (
                    <span className="text-sm text-muted-foreground">
                        Żaden Tag nie jest wybrany.
                    </span>
                )}
                {tags
                    .filter((tag) => selected.includes(tag.id))
                    .map((tag) => (
                        <button
                            key={tag.id}
                            type="button"
                            className={`${quietButton} bg-secondary text-secondary-foreground`}
                            aria-label={`Usuń Tag ${label(tag)}`}
                            onClick={() => onSelectedChange(selected.filter((id) => id !== tag.id))}
                        >
                            {label(tag)} ×
                        </button>
                    ))}
            </div>
            <input
                className={input}
                aria-label="Szukaj lub dodaj Tag"
                placeholder="Szukaj Tagu albo wpisz nowy (po angielsku)"
                value={query}
                onChange={(event) => {
                    setQuery(event.target.value);
                    setAdding(false);
                }}
            />
            <div className="flex flex-wrap gap-2">
                {matches.map((tag) => (
                    <button
                        key={tag.id}
                        type="button"
                        className={quietButton}
                        onClick={() => {
                            onSelectedChange([...selected, tag.id]);
                            setQuery('');
                        }}
                    >
                        + {label(tag)}
                    </button>
                ))}
                {wanted && !known && !adding && (
                    <button type="button" className={quietButton} onClick={() => setAdding(true)}>
                        Dodaj nowy Tag „{query.trim()}”
                    </button>
                )}
            </div>
            {adding && (
                <div className="flex flex-wrap items-end gap-2 rounded-md border border-border p-3">
                    <p className="w-full text-sm">
                        Nowy Tag „{query.trim()}” trafi na wspólną listę, z której wybierasz przy
                        każdej Grze.
                    </p>
                    <input
                        className={`${input} flex-1`}
                        aria-label="Polska nazwa nowego Tagu"
                        placeholder="Polska nazwa (opcjonalnie)"
                        value={newPl}
                        onChange={(event) => setNewPl(event.target.value)}
                    />
                    <button type="button" className={quietButton} onClick={add}>
                        Zapisz Tag
                    </button>
                </div>
            )}
            {problem && <p className="text-sm text-destructive">{problem}</p>}
        </fieldset>
    );
}
