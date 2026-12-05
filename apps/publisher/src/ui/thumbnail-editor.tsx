import { useEffect, useRef, useState, type PointerEvent } from 'react';
import {
    catalogTile,
    homeLargeTile,
    homeSmallTile,
    ogImage,
    type TileShape,
} from 'web/src/lib/tile-layout.ts';
import { initialCrop, moveCrop, visibleArea, zoomCrop, type Crop, type Size } from './crop.ts';
import { Field, input, quietButton } from './parts.tsx';

// the stored thumbnail: large enough for Home's large tile on a high-density screen and for og:image
const output = { width: 1280, height: 720 };

// every place the Hub shows a thumbnail, at the viewport widths where its shape differs
const shapes: { label: string; shape: TileShape; colour: string }[] = [
    { label: 'Home, duży kafel, ekran 1440 px', shape: homeLargeTile(1440), colour: '#f59e0b' },
    { label: 'Home, duży kafel, ekran 1024 px', shape: homeLargeTile(1024), colour: '#ef4444' },
    { label: 'Home, mały kafel', shape: homeSmallTile(1440), colour: '#22c55e' },
    { label: '/games', shape: catalogTile(1440), colour: '#3b82f6' },
    { label: 'Telefon, każdy kafel', shape: homeLargeTile(390), colour: '#a855f7' },
    { label: 'Podgląd linku (og:image)', shape: ogImage, colour: '#ec4899' },
];

// the shapes that cut something off a 16:9 thumbnail get a frame on the crop
const cutting = shapes.filter(({ shape }) => {
    const area = visibleArea(shape);
    return area.left > 0.001 || area.top > 0.001;
});

export function ThumbnailEditor({ onChange }: { onChange: (base64: string | null) => void }) {
    const [image, setImage] = useState<{ element: HTMLImageElement; size: Size }>();
    const [crop, setCrop] = useState<Crop>();
    const [preview, setPreview] = useState<string>();
    const stage = useRef<HTMLDivElement>(null);
    const picker = useRef<HTMLInputElement>(null);
    const drag = useRef<{ x: number; y: number }>(undefined);

    function load(file: File | undefined) {
        if (!file) return;
        if (image) URL.revokeObjectURL(image.element.src);
        const element = new Image();
        element.addEventListener('load', () => {
            const size = { width: element.naturalWidth, height: element.naturalHeight };
            setImage({ element, size });
            setCrop(initialCrop(size));
        });
        element.src = URL.createObjectURL(file);
    }

    // renders the crop at the stored size whenever it settles, for the previews and for publishing
    useEffect(() => {
        if (!image || !crop) return;
        const timer = setTimeout(() => {
            const canvas = document.createElement('canvas');
            canvas.width = output.width;
            canvas.height = output.height;
            canvas
                .getContext('2d')!
                .drawImage(
                    image.element,
                    crop.x,
                    crop.y,
                    crop.width,
                    crop.height,
                    0,
                    0,
                    output.width,
                    output.height,
                );
            canvas.toBlob(
                async (blob) => {
                    if (!blob) return;
                    setPreview((old) => {
                        if (old) URL.revokeObjectURL(old);
                        return URL.createObjectURL(blob);
                    });
                    onChange(await toBase64(blob));
                },
                'image/webp',
                0.85,
            );
        }, 150);
        return () => clearTimeout(timer);
    }, [image, crop, onChange]);

    // stage pixels per picture pixel
    const scale = () => (image && stage.current ? stage.current.clientWidth / image.size.width : 1);

    function onPointerMove(event: PointerEvent) {
        if (!drag.current || !image || !crop) return;
        const by = {
            x: (event.clientX - drag.current.x) / scale(),
            y: (event.clientY - drag.current.y) / scale(),
        };
        drag.current = { x: event.clientX, y: event.clientY };
        setCrop(moveCrop(crop, by, image.size));
    }

    const largestWidth = image ? initialCrop(image.size).width : 1;
    const zoom = crop ? largestWidth / crop.width : 1;

    return (
        <div className="flex flex-col gap-4">
            <Field
                label="Miniatura"
                id="thumbnail"
                hint="Jeden obrazek na Grę, kadrowany do 16:9. Przesuń kadr myszką, powiększ suwakiem. Kolorowe linie pokazują, gdzie przytną go kafle o innych proporcjach."
            >
                <input
                    ref={picker}
                    id="thumbnail"
                    type="file"
                    accept="image/*"
                    className={input}
                    onChange={(event) => load(event.target.files?.[0])}
                />
            </Field>

            {image && crop && (
                <>
                    <button
                        type="button"
                        className={`${quietButton} self-start`}
                        onClick={() => {
                            URL.revokeObjectURL(image.element.src);
                            setImage(undefined);
                            setCrop(undefined);
                            setPreview(undefined);
                            if (picker.current) picker.current.value = '';
                            onChange(null);
                        }}
                    >
                        Bez miniatury
                    </button>
                    <div
                        ref={stage}
                        className="relative w-full touch-none overflow-hidden rounded-md select-none"
                        style={{ aspectRatio: `${image.size.width} / ${image.size.height}` }}
                    >
                        <img
                            src={image.element.src}
                            alt=""
                            className="absolute inset-0 size-full"
                        />
                        <div
                            role="slider"
                            aria-label="Kadr miniatury"
                            aria-valuenow={Math.round(zoom * 100)}
                            className="absolute cursor-move border-2 border-white"
                            style={{
                                left: `${(crop.x / image.size.width) * 100}%`,
                                top: `${(crop.y / image.size.height) * 100}%`,
                                width: `${(crop.width / image.size.width) * 100}%`,
                                height: `${(crop.height / image.size.height) * 100}%`,
                                boxShadow: '0 0 0 9999px rgb(0 0 0 / 0.6)',
                            }}
                            onPointerDown={(event) => {
                                event.currentTarget.setPointerCapture(event.pointerId);
                                drag.current = { x: event.clientX, y: event.clientY };
                            }}
                            onPointerMove={onPointerMove}
                            onPointerUp={() => (drag.current = undefined)}
                        >
                            {cutting.map(({ label, shape, colour }) => {
                                const area = visibleArea(shape);
                                return (
                                    <div
                                        key={label}
                                        title={label}
                                        className="pointer-events-none absolute border-2 border-dashed"
                                        style={{
                                            borderColor: colour,
                                            left: `${area.left * 100}%`,
                                            right: `${(1 - area.right) * 100}%`,
                                            top: `${area.top * 100}%`,
                                            bottom: `${(1 - area.bottom) * 100}%`,
                                        }}
                                    />
                                );
                            })}
                        </div>
                    </div>

                    <Field label="Powiększenie" id="zoom">
                        <input
                            id="zoom"
                            type="range"
                            min={1}
                            max={4}
                            step={0.01}
                            value={zoom}
                            onChange={(event) =>
                                setCrop(
                                    zoomCrop(
                                        crop,
                                        crop.width / (largestWidth / Number(event.target.value)),
                                        image.size,
                                    ),
                                )
                            }
                        />
                    </Field>

                    {preview && (
                        <div className="flex flex-wrap gap-4">
                            {shapes.map(({ label, shape, colour }) => (
                                <figure key={label} className="flex flex-col gap-1">
                                    <div
                                        className="relative overflow-hidden rounded-sm border-2"
                                        style={{
                                            borderColor: colour,
                                            height: 96,
                                            aspectRatio: `${shape.width} / ${shape.height}`,
                                        }}
                                    >
                                        <img
                                            src={preview}
                                            alt=""
                                            className="absolute inset-0 size-full object-cover"
                                        />
                                    </div>
                                    <figcaption className="text-xs text-muted-foreground">
                                        {label}
                                    </figcaption>
                                </figure>
                            ))}
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

async function toBase64(blob: Blob): Promise<string> {
    const bytes = new Uint8Array(await blob.arrayBuffer());
    let binary = '';
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary);
}
