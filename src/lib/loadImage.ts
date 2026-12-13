export type CrossOrigin = '' | 'anonymous' | 'use-credentials';

export default function loadImage(
    url: string,
    crossOrigin?: CrossOrigin
): Promise<HTMLImageElement> {
    const img = document.createElement('img');

    // crossOrigin has to be set before src, or the request is made without CORS.
    if (crossOrigin !== undefined) {
        img.crossOrigin = crossOrigin;
    }

    return new Promise((resolve, reject) => {
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error(`Shatter: failed to load image ${describeUrl(url)}`));
        img.src = url;
    });
}

function describeUrl(url: string) {
    return url.startsWith('data:') ? '(data URL)' : `"${url}"`;
}
