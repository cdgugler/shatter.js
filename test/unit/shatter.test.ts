import { Shatter } from '../../src/index';
import type { Piece } from '../../src/shatter';

describe('Shatter', () => {
    it('stores the url passed to the constructor', () => {
        const shattered = new Shatter('/img/square.png');
        expect(shattered.url).toEqual('/img/square.png');
    });

    it('defaults to an empty url and no pieces', () => {
        const shattered = new Shatter();
        expect(shattered.url).toEqual('');
        expect(shattered.pieces).toEqual([]);
    });

    it('stores pieces passed to setPieces', () => {
        const pieces: Piece[] = [
            [
                [0, 0],
                [50, 0],
                [50, 100],
                [0, 100],
            ],
        ];
        const shattered = new Shatter('');
        shattered.setPieces(pieces);
        expect(shattered.pieces).toEqual(pieces);
    });
});
