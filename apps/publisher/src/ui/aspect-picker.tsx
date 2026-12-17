import { Choices, input } from './parts.tsx';

export interface Aspect {
    width: number;
    height: number;
}

const presets: [label: string, aspect: Aspect][] = [
    ['16:9 poziomo', { width: 16, height: 9 }],
    ['4:3', { width: 4, height: 3 }],
    ['1:1', { width: 1, height: 1 }],
    ['9:16 pionowo', { width: 9, height: 16 }],
];

const isPreset = (aspect: Aspect) =>
    presets.some(([, preset]) => preset.width === aspect.width && preset.height === aspect.height);

export function AspectPicker({
    aspect,
    custom,
    onChange,
    onCustomChange,
}: {
    aspect: Aspect;
    custom: boolean;
    onChange: (aspect: Aspect) => void;
    onCustomChange: (custom: boolean) => void;
}) {
    return (
        <Choices
            title="Proporcje ramki gry"
            hint="Kształt ramki, w której Gra działa na swojej stronie, tak jak ją wyeksportowałeś. Kafle i podglądy zawsze są 16:9 i biorą się z miniatury, nie stąd."
        >
            {presets.map(([label, preset]) => (
                <label key={label} className="flex items-center gap-2">
                    <input
                        type="radio"
                        name="aspect"
                        checked={
                            !custom &&
                            preset.width === aspect.width &&
                            preset.height === aspect.height
                        }
                        onChange={() => {
                            onCustomChange(false);
                            onChange(preset);
                        }}
                    />
                    {label}
                </label>
            ))}
            <label className="flex items-center gap-2">
                <input
                    type="radio"
                    name="aspect"
                    checked={custom || !isPreset(aspect)}
                    onChange={() => onCustomChange(true)}
                />
                inne
            </label>
            {(custom || !isPreset(aspect)) && (
                <span className="flex items-center gap-2">
                    <input
                        type="number"
                        min={1}
                        aria-label="Szerokość ramki"
                        className={`${input} w-20`}
                        value={aspect.width}
                        onChange={(event) =>
                            onChange({ ...aspect, width: Number(event.target.value) })
                        }
                    />
                    :
                    <input
                        type="number"
                        min={1}
                        aria-label="Wysokość ramki"
                        className={`${input} w-20`}
                        value={aspect.height}
                        onChange={(event) =>
                            onChange({ ...aspect, height: Number(event.target.value) })
                        }
                    />
                </span>
            )}
        </Choices>
    );
}
