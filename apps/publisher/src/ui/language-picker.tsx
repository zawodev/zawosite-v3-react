import { useState } from 'react';
import { Choices, input, quietButton, Toggle, toggled } from './parts.tsx';

// ISO 639-1 codes, the ones the owner's Games are likely to use; any other is typed in
const common: [code: string, name: string][] = [
    ['en', 'angielski'],
    ['pl', 'polski'],
    ['de', 'niemiecki'],
    ['fr', 'francuski'],
    ['es', 'hiszpański'],
    ['it', 'włoski'],
    ['pt', 'portugalski'],
    ['uk', 'ukraiński'],
    ['cs', 'czeski'],
    ['ja', 'japoński'],
];

export function LanguagePicker({
    selected,
    onChange,
}: {
    selected: string[];
    onChange: (selected: string[]) => void;
}) {
    const [other, setOther] = useState('');
    const otherCode = other.trim().toLowerCase();
    const extra = selected.filter((code) => !common.some(([known]) => known === code));

    return (
        <Choices
            title="Game Languages"
            hint="Języki, w których Gra pokazuje własny tekst. Gra bez tekstu: nic nie zaznaczaj."
        >
            {common.map(([code, name]) => (
                <Toggle
                    key={code}
                    label={`${name} (${code})`}
                    checked={selected.includes(code)}
                    onChange={(on) => onChange(toggled(selected, code, on))}
                />
            ))}
            {extra.map((code) => (
                <Toggle
                    key={code}
                    label={code}
                    checked
                    onChange={() => onChange(selected.filter((existing) => existing !== code))}
                />
            ))}
            <span className="flex items-center gap-2">
                <input
                    className={`${input} w-24`}
                    aria-label="Inny język, dwuliterowy kod ISO 639-1"
                    placeholder="inny, np. sv"
                    maxLength={2}
                    value={other}
                    onChange={(event) => setOther(event.target.value)}
                />
                <button
                    type="button"
                    className={quietButton}
                    disabled={!/^[a-z]{2}$/.test(otherCode) || selected.includes(otherCode)}
                    onClick={() => {
                        onChange([...selected, otherCode]);
                        setOther('');
                    }}
                >
                    Dodaj
                </button>
            </span>
        </Choices>
    );
}
