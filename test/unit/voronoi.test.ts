import { describe, expect, it } from 'vitest';
import { VoronoiPieces } from '../../src/index.js';
import type { Piece } from '../../src/index.js';

// Small deterministic generator so the tests don't depend on Math.random.
function seeded(seed: number) {
    return () => {
        seed = (seed * 1664525 + 1013904223) % 4294967296;
        return seed / 4294967296;
    };
}

function area(piece: Piece) {
    let sum = 0;
    for (let i = 0; i < piece.length; i++) {
        const [x1, y1] = piece[i];
        const [x2, y2] = piece[(i + 1) % piece.length];
        sum += x1 * y2 - x2 * y1;
    }
    return Math.abs(sum) / 2;
}

describe('VoronoiPieces', () => {
    it('makes 4 pieces in a 100x100 area by default', () => {
        const pieces = VoronoiPieces();
        expect(pieces).toHaveLength(4);
        pieces.flat().forEach(([x, y]) => {
            expect(x).toBeGreaterThanOrEqual(0);
            expect(x).toBeLessThanOrEqual(100);
            expect(y).toBeGreaterThanOrEqual(0);
            expect(y).toBeLessThanOrEqual(100);
        });
    });

    it('makes the requested number of pieces that cover the whole area', () => {
        const pieces = VoronoiPieces({ width: 300, height: 200, numPieces: 25, random: seeded(1) });

        expect(pieces).toHaveLength(25);
        pieces.forEach((piece) => {
            expect(piece.length).toBeGreaterThanOrEqual(3);
            // Pieces are open polygons: the first point is not repeated at the end.
            expect(piece[0]).not.toEqual(piece[piece.length - 1]);
        });

        const total = pieces.reduce((sum, piece) => sum + area(piece), 0);
        // Vertices are rounded to whole pixels, so allow a little slack.
        expect(total).toBeCloseTo(300 * 200, -2);
    });

    it('returns integer coordinates', () => {
        const pieces = VoronoiPieces({ numPieces: 10, random: seeded(2) });
        pieces.flat(2).forEach((n) => expect(Number.isInteger(n)).toBe(true));
    });

    it('is repeatable with a seeded random source', () => {
        const a = VoronoiPieces({ numPieces: 8, random: seeded(3) });
        const b = VoronoiPieces({ numPieces: 8, random: seeded(3) });
        expect(a).toEqual(b);
    });

    it('returns the whole area as one piece when numPieces is 1', () => {
        const [piece, ...rest] = VoronoiPieces({ width: 50, height: 40, numPieces: 1 });
        expect(rest).toHaveLength(0);
        expect(area(piece)).toBe(50 * 40);
    });

    it('does not crash when points land on the same spot', () => {
        const pieces = VoronoiPieces({ numPieces: 5, random: () => 0.5 });
        expect(pieces).toHaveLength(1);
        expect(area(pieces[0])).toBe(100 * 100);
    });

    it('rejects invalid options', () => {
        expect(() => VoronoiPieces({ numPieces: 0 })).toThrow(RangeError);
        expect(() => VoronoiPieces({ numPieces: 2.5 })).toThrow(RangeError);
        expect(() => VoronoiPieces({ width: 0 })).toThrow(RangeError);
        expect(() => VoronoiPieces({ height: -1 })).toThrow(RangeError);
    });
});
