import { notFound } from 'next/navigation';

// any path without its own route ends on the localized 404 page
export default function CatchAll() {
    notFound();
}
