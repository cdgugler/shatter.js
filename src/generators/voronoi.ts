import { Delaunay } from 'd3-delaunay';
import type { Coordinate, Piece } from '../shatter.js';

export type VoronoiOptions = {
    /** Width of the area to divide, usually the image's width. Default 100. */
    width?: number;
    /** Height of the area to divide, usually the image's height. Default 100. */
    height?: number;
    /** How many pieces to make. Default 4. */
    numPieces?: number;
    /** Random number source returning values in [0, 1). Pass a seeded one for repeatable pieces. */
    random?: () => number;
};

/**
 * Divides a width x height area into random pieces using a Voronoi diagram. Pass the result to
 * Shatter.setPieces().
 */
export default function VoronoiPieces({
    width = 100,
    height = 100,
    numPieces = 4,
    random = Math.random,
}: VoronoiOptions = {}): Piece[] {
    if (!(width > 0) || !(height > 0)) {
        throw new RangeError('VoronoiPieces: width and height must be greater than 0.');
    }
    if (!Number.isInteger(numPieces) || numPieces < 1) {
        throw new RangeError('VoronoiPieces: numPieces must be a whole number of at least 1.');
    }

    const points = Array.from({ length: numPieces }, (): Coordinate => [
        random() * width,
        random() * height,
    ]);
    const voronoi = Delaunay.from(points).voronoi([0, 0, width, height]);
    const pieces: Piece[] = [];

    // cellPolygons() skips empty cells, such as those of duplicate points.
    for (const polygon of voronoi.cellPolygons()) {
        // Polygons come back closed, with the first point repeated at the end.
        pieces.push(
            polygon.slice(0, -1).map(([x, y]): Coordinate => [Math.round(x), Math.round(y)])
        );
    }

    return pieces;
}
