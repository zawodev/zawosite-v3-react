export interface Size {
    width: number;
    height: number;
}

// a 16:9 rectangle on the picture, in the picture's own pixels
export interface Crop extends Size {
    x: number;
    y: number;
}

const ratio = 16 / 9;

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

function largest(image: Size): Size {
    return image.width / image.height > ratio
        ? { width: image.height * ratio, height: image.height }
        : { width: image.width, height: image.width / ratio };
}

function placed(size: Size, centre: { x: number; y: number }, image: Size): Crop {
    return {
        ...size,
        x: clamp(centre.x - size.width / 2, 0, image.width - size.width),
        y: clamp(centre.y - size.height / 2, 0, image.height - size.height),
    };
}

export function initialCrop(image: Size): Crop {
    return placed(largest(image), { x: image.width / 2, y: image.height / 2 }, image);
}

export function moveCrop(crop: Crop, by: { x: number; y: number }, image: Size): Crop {
    return {
        ...crop,
        x: clamp(crop.x + by.x, 0, image.width - crop.width),
        y: clamp(crop.y + by.y, 0, image.height - crop.height),
    };
}

// zoom 2 shows half the width; the frame never outgrows the picture
export function zoomCrop(crop: Crop, zoom: number, image: Size): Crop {
    const max = largest(image);
    const width = Math.min(crop.width / zoom, max.width);
    const centre = { x: crop.x + crop.width / 2, y: crop.y + crop.height / 2 };
    return placed({ width, height: width / ratio }, centre, image);
}

// the part of a 16:9 thumbnail a tile of this shape shows with object-cover, as fractions of the thumbnail
export function visibleArea(shape: Size) {
    const aspect = shape.width / shape.height;
    if (aspect < ratio) {
        const cut = (1 - aspect / ratio) / 2;
        return { left: cut, right: 1 - cut, top: 0, bottom: 1 };
    }
    const cut = (1 - ratio / aspect) / 2;
    return { left: 0, right: 1, top: cut, bottom: 1 - cut };
}
