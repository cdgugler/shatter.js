import loadImage, { type CrossOrigin } from './lib/loadImage.js';
import Bounds from './lib/Bounds.js';

export type Coordinate = [number, number];

export type Piece = Coordinate[];

export type ShatteredImage = {
    image: HTMLImageElement;
    x: number;
    y: number;
};

export type ShatterOptions = {
    /**
     * Sets `crossOrigin` on the image loaded from the constructor's url. Use `'anonymous'` for
     * images on another origin that send CORS headers; without it the canvas is tainted and
     * shattering fails.
     */
    crossOrigin?: CrossOrigin;
};

class Shatter {
    url: string;
    crossOrigin: CrossOrigin | undefined;
    originalImage: HTMLImageElement | undefined;
    pieces: Piece[] = [];
    images: ShatteredImage[] = [];

    constructor(url = '', options: ShatterOptions = {}) {
        this.url = url;
        this.crossOrigin = options.crossOrigin;
    }

    setImage(img: HTMLImageElement) {
        this.originalImage = img;
    }

    setPieces(pieces: Piece[]) {
        this.pieces = pieces;
    }

    /**
     * Cuts the image into one image per piece. Rejects if the image can't be loaded or a piece
     * can't be rendered.
     */
    async shatter(): Promise<ShatteredImage[]> {
        const image = await this.getImage();

        this.images = await Promise.all(this.pieces.map((piece) => renderPiece(image, piece)));

        return this.images;
    }

    private async getImage() {
        if (!this.originalImage) {
            if (!this.url) {
                throw new Error(
                    'Shatter: no image to shatter. Pass a url to the constructor or call setImage().'
                );
            }

            this.originalImage = await loadImage(this.url, this.crossOrigin);
        }

        return this.originalImage;
    }
}

async function renderPiece(image: HTMLImageElement, piece: Piece): Promise<ShatteredImage> {
    if (piece.length < 3) {
        throw new Error('Shatter: each piece needs at least 3 coordinates.');
    }

    const bounds = new Bounds(piece[0]);
    piece.forEach((coord) => bounds.update(coord));

    const x = bounds.x.min;
    const y = bounds.y.min;

    // Size the canvas to the piece itself and shift the drawing so the piece's top left corner
    // lands at 0,0. That clips and crops in a single pass.
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.ceil(bounds.x.max - x));
    canvas.height = Math.max(1, Math.ceil(bounds.y.max - y));

    const ctx = canvas.getContext('2d');
    if (!ctx) {
        throw new Error('Shatter: could not get a 2D canvas context.');
    }

    ctx.translate(-x, -y);
    ctx.beginPath();
    ctx.moveTo(piece[0][0], piece[0][1]);
    for (let i = 1; i < piece.length; i++) {
        ctx.lineTo(piece[i][0], piece[i][1]);
    }
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(image, 0, 0);

    let dataUrl: string;
    try {
        dataUrl = canvas.toDataURL('image/png');
    } catch (error) {
        throw new Error(
            'Shatter: could not read the canvas. If the image is on another origin, serve it ' +
                "with CORS headers and pass { crossOrigin: 'anonymous' } to Shatter (or set " +
                'crossOrigin on the image given to setImage).',
            { cause: error }
        );
    }

    return { image: await loadImage(dataUrl), x, y };
}

export default Shatter;
