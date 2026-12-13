import { Shatter, VoronoiPieces } from '../../src/index.ts';
import loadImage from '../../src/lib/loadImage.ts';

async function run() {
    const exImagePath = '/img/BlueMarbleNasa.png';
    const originalImageContainer = document.querySelector('.js-original');
    const original = await loadImage(exImagePath);
    originalImageContainer.appendChild(original);
    const pieceMargin = '1rem';
    let wrap = document.querySelector('.js-result');
    let assembled = document.querySelector('.js-result-assembled');
    const formEl = document.querySelector('form');

    formEl.addEventListener('submit', (event) => {
        event.preventDefault();
        const pieces = Number(event.target.elements?.pieces?.value);

        if (Number.isInteger(pieces) && pieces > 0) {
            shatterExImage(pieces);
        }
    });

    async function shatterExImage(num = 10) {
        while (wrap.firstChild) {
            wrap.firstChild.remove();
        }

        while (assembled.firstChild) {
            assembled.firstChild.remove();
        }

        const voropieces = VoronoiPieces({
            width: original.naturalWidth,
            height: original.naturalHeight,
            numPieces: num,
        });

        const vshatter = new Shatter();
        vshatter.setImage(original);
        vshatter.setPieces(voropieces);
        let results = await vshatter.shatter();

        wrap.style.position = 'relative';

        results.forEach((res, i) => {
            res.image.style.marginRight = pieceMargin;
            wrap.appendChild(res.image);

            const clone = res.image.cloneNode();
            clone.setAttribute('style', `position: absolute; top: ${res.y}px; left: ${res.x}px;`);
            assembled.appendChild(clone);
        });
    }

    shatterExImage();
}

run();
