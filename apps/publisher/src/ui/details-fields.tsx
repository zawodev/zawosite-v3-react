import { useState } from 'react';
import { AspectPicker } from './aspect-picker.tsx';
import type { DetailsForm } from './catalog.ts';
import { LanguagePicker } from './language-picker.tsx';
import { Choices, Field, input, Toggle, toggled } from './parts.tsx';
import { TagPicker, type Tag } from './tag-picker.tsx';

const controlLabels: Record<string, string> = {
    wasd: 'WASD',
    arrows: 'Strzałki',
    space: 'Spacja',
    keyboard: 'Klawiatura',
    mouse: 'Mysz',
    touch: 'Dotyk',
    gamepad: 'Pad',
};

// every detail of a Game but its slug, the same when publishing a new Game and when editing one
export function DetailsFields({
    form,
    onChange,
    target,
    tags,
    onTagsChange,
    controls,
}: {
    form: DetailsForm;
    onChange: (form: DetailsForm) => void;
    target: string;
    tags: Tag[];
    onTagsChange: (tags: Tag[]) => void;
    controls: string[];
}) {
    const [customAspect, setCustomAspect] = useState(false);
    const set = <K extends keyof DetailsForm>(key: K, value: DetailsForm[K]) =>
        onChange({ ...form, [key]: value });

    return (
        <>
            <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Tytuł (EN)" id="title-en">
                    <input
                        id="title-en"
                        className={input}
                        value={form.titleEn}
                        onChange={(event) => set('titleEn', event.target.value)}
                    />
                </Field>
                <Field label="Tytuł (PL, opcjonalnie)" id="title-pl">
                    <input
                        id="title-pl"
                        className={input}
                        value={form.titlePl}
                        onChange={(event) => set('titlePl', event.target.value)}
                    />
                </Field>
                <Field label="Opis (EN, Markdown)" id="description-en">
                    <textarea
                        id="description-en"
                        rows={5}
                        className={input}
                        value={form.descriptionEn}
                        onChange={(event) => set('descriptionEn', event.target.value)}
                    />
                </Field>
                <Field label="Opis (PL, Markdown, opcjonalnie)" id="description-pl">
                    <textarea
                        id="description-pl"
                        rows={5}
                        className={input}
                        value={form.descriptionPl}
                        onChange={(event) => set('descriptionPl', event.target.value)}
                    />
                </Field>
            </div>

            <TagPicker
                target={target}
                tags={tags}
                selected={form.tagIds}
                onTagsChange={onTagsChange}
                onSelectedChange={(tagIds) => set('tagIds', tagIds)}
            />

            <Choices title="Controle">
                {controls.map((control) => (
                    <Toggle
                        key={control}
                        label={controlLabels[control] ?? control}
                        checked={form.controls.includes(control)}
                        onChange={(on) => set('controls', toggled(form.controls, control, on))}
                    />
                ))}
            </Choices>

            <LanguagePicker
                selected={form.languages}
                onChange={(languages) => set('languages', languages)}
            />

            <AspectPicker
                aspect={form.aspect}
                custom={customAspect}
                onChange={(aspect) => set('aspect', aspect)}
                onCustomChange={setCustomAspect}
            />

            <Toggle
                label="In Development (Gra wciąż dostaje nowe buildy)"
                checked={form.inDevelopment}
                onChange={(on) => set('inDevelopment', on)}
            />
        </>
    );
}
