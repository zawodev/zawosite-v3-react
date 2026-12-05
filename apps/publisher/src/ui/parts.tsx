import type { ReactNode } from 'react';

// the publisher server's endpoints; a failure carries the server's own message
export async function call<T>(path: string, body?: unknown): Promise<T> {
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

export function toggled<T>(list: T[], item: T, on: boolean): T[] {
    return on ? [...list, item] : list.filter((existing) => existing !== item);
}

export const input =
    'w-full rounded-md border border-input bg-background px-3 py-2 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring';
export const button =
    'rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground disabled:opacity-50';
export const quietButton =
    'rounded-md border border-border px-3 py-1 text-sm hover:bg-accent hover:text-accent-foreground';

export function Section({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5 text-card-foreground">
            <h2 className="text-lg font-semibold">{title}</h2>
            {children}
        </section>
    );
}

export function Field({
    label,
    id,
    hint,
    grow,
    children,
}: {
    label: string;
    id: string;
    hint?: ReactNode;
    grow?: boolean;
    children: ReactNode;
}) {
    return (
        <div className={`flex flex-col gap-1 ${grow ? 'flex-1' : ''}`}>
            <label htmlFor={id} className="text-sm text-muted-foreground">
                {label}
            </label>
            {children}
            {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
        </div>
    );
}

export function Choices({
    title,
    hint,
    children,
}: {
    title: string;
    hint?: ReactNode;
    children: ReactNode;
}) {
    return (
        <fieldset className="flex flex-col gap-2">
            <legend className="mb-1 text-sm text-muted-foreground">{title}</legend>
            <div className="flex flex-wrap gap-x-4 gap-y-2">{children}</div>
            {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
        </fieldset>
    );
}

export function Toggle({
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

// a field whose value stays for good once published
export function Permanent({ children }: { children: ReactNode }) {
    return (
        <p className="rounded-md border border-club-orange/60 bg-club-orange/10 p-2 text-sm">
            <strong>Na zawsze:</strong> {children}
        </p>
    );
}

// the API's error codes, as the forms show them
export const apiErrors: Record<string, string> = {
    VALIDATION_FAILED:
        'API odrzuciło dane: sprawdź slug, tytuł i opis po angielsku, wersję i proporcje.',
    GAME_ALREADY_EXISTS: 'Gra o tym slugu już istnieje.',
    GAME_NOT_FOUND: 'Nie ma Gry o tym slugu.',
    GAME_BUILD_VERSION_TAKEN: 'Ta wersja tej Gry była już opublikowana.',
    GAME_BUILD_ID_TAKEN: 'Id buildu jest zajęte. Opublikuj jeszcze raz.',
    GAME_BUILD_FILES_MISSING: 'API nie widzi skopiowanych plików buildu.',
    TAG_NOT_FOUND: 'Któregoś z Tagów nie ma już na liście. Odśwież stronę.',
    TAG_ALREADY_EXISTS: 'Tag o tej angielskiej nazwie już jest na liście.',
    THUMBNAIL_FILE_MISSING: 'API nie widzi skopiowanego pliku miniatury.',
};
