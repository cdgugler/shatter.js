// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Shatter } from '../../src/index.js';
import type { Piece } from '../../src/index.js';

const square: Piece = [
    [10, 20],
    [60, 20],
    [60, 50],
    [10, 50],
];

// jsdom doesn't load images or draw on canvases, so stand in for both.
let imageLoads: 'succeed' | 'fail';
let contexts: Record<string, ReturnType<typeof vi.fn>>[];
let canvasSizes: { width: number; height: number }[];

beforeEach(() => {
    imageLoads = 'succeed';
    contexts = [];
    canvasSizes = [];

    vi.spyOn(HTMLImageElement.prototype, 'src', 'set').mockImplementation(function (
        this: HTMLImageElement
    ) {
        queueMicrotask(() => {
            const handler = imageLoads === 'succeed' ? this.onload : this.onerror;
            handler?.call(this, new Event(imageLoads === 'succeed' ? 'load' : 'error'));
        });
    });

    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function (
        this: HTMLCanvasElement
    ) {
        const ctx = {
            translate: vi.fn(),
            beginPath: vi.fn(),
            moveTo: vi.fn(),
            lineTo: vi.fn(),
            closePath: vi.fn(),
            clip: vi.fn(),
            drawImage: vi.fn(),
        };
        contexts.push(ctx);
        canvasSizes.push({ width: this.width, height: this.height });
        return ctx as unknown as CanvasRenderingContext2D;
    } as unknown as typeof HTMLCanvasElement.prototype.getContext);

    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/png;base64,');
});

afterEach(() => {
    vi.restoreAllMocks();
});

describe('Shatter', () => {
    it('stores the url passed to the constructor', () => {
        expect(new Shatter('/img/square.png').url).toEqual('/img/square.png');
    });

    it('defaults to an empty url and no pieces', () => {
        const shattered = new Shatter();
        expect(shattered.url).toEqual('');
        expect(shattered.pieces).toEqual([]);
    });

    it('stores pieces passed to setPieces', () => {
        const shattered = new Shatter('');
        shattered.setPieces([square]);
        expect(shattered.pieces).toEqual([square]);
    });

    it('rejects when there is no url and no image', async () => {
        await expect(new Shatter().shatter()).rejects.toThrow(/no image to shatter/);
    });

    it('rejects when the image fails to load', async () => {
        imageLoads = 'fail';
        const shattered = new Shatter('/missing.png');
        shattered.setPieces([square]);
        await expect(shattered.shatter()).rejects.toThrow('failed to load image "/missing.png"');
    });

    it('rejects instead of hanging when a piece fails to render', async () => {
        const shattered = new Shatter('/img/square.png');
        shattered.setPieces([square]);
        vi.mocked(HTMLCanvasElement.prototype.toDataURL).mockImplementation(() => {
            throw new DOMException('Tainted canvases may not be exported.', 'SecurityError');
        });
        await expect(shattered.shatter()).rejects.toThrow(/crossOrigin: 'anonymous'/);
    });

    it('rejects pieces with fewer than 3 points', async () => {
        const shattered = new Shatter('/img/square.png');
        shattered.setPieces([
            [
                [0, 0],
                [10, 10],
            ],
        ]);
        await expect(shattered.shatter()).rejects.toThrow(/at least 3 coordinates/);
    });

    it('sets crossOrigin on the loaded image when asked', async () => {
        const shattered = new Shatter('https://example.com/a.png', { crossOrigin: 'anonymous' });
        await shattered.shatter();
        expect(shattered.originalImage?.crossOrigin).toBe('anonymous');
    });

    it('draws each piece on a canvas cropped to its bounds', async () => {
        const shattered = new Shatter('/img/square.png');
        shattered.setPieces([square]);

        const [result] = await shattered.shatter();

        expect(result).toMatchObject({ x: 10, y: 20 });
        expect(result.image).toBeInstanceOf(HTMLImageElement);
        expect(canvasSizes).toEqual([{ width: 50, height: 30 }]);

        const ctx = contexts[0];
        expect(ctx.translate).toHaveBeenCalledWith(-10, -20);
        expect(ctx.moveTo).toHaveBeenCalledWith(10, 20);
        expect(ctx.lineTo.mock.calls).toEqual([
            [60, 20],
            [60, 50],
            [10, 50],
        ]);
        expect(ctx.clip).toHaveBeenCalledOnce();
        expect(ctx.drawImage).toHaveBeenCalledWith(shattered.originalImage, 0, 0);
        // One PNG encode per piece.
        expect(HTMLCanvasElement.prototype.toDataURL).toHaveBeenCalledOnce();
    });

    it('uses an image given to setImage without loading the url', async () => {
        const img = document.createElement('img');
        const shattered = new Shatter();
        shattered.setImage(img);
        shattered.setPieces([square, square]);

        const results = await shattered.shatter();

        expect(results).toHaveLength(2);
        expect(shattered.images).toBe(results);
        expect(contexts[0].drawImage).toHaveBeenCalledWith(img, 0, 0);
    });
});
