# Shatter.js

Shatter.js provides simple image shattering by dividing an image (DOM Image element) by an array of coordinates.

It also includes a generator, to generate a random set of coordinates based on a [Voronoi diagram](http://en.wikipedia.org/wiki/Voronoi_diagram). The resulting array of images represents a 'shattered' version of the original image.

## Install

`npm install @cdgugler/shatter`

The package is ES modules only and runs in the browser. Use it with a bundler (Vite, webpack, esbuild, and so on) or a native `<script type="module">`.

## Usage

### Shatter

```js
import { Shatter } from '@cdgugler/shatter';
const shattered = new Shatter('/img/square.png');

// Set up an array of 'pieces'
// Each piece is an array of [x, y] coordinates
shattered.setPieces([
    [
        [0, 0],
        [50, 0],
        [50, 100],
        [0, 100],
    ],
    [
        [50, 0],
        [100, 0],
        [100, 100],
        [50, 100],
    ],
]);

// .shatter() returns a Promise because loading images is asynchronous.
// It rejects if the image can't be loaded or a piece can't be drawn.
const result = await shattered.shatter();

// result is an array of image pieces consisting of
// { image: HTMLImageElement, x: xOffset, y: yOffset }
result.forEach((res) => {
    container.appendChild(res.image);
});
```

### Images from another origin

Shatter draws the image on a canvas, and browsers block reading a canvas that holds an image from another origin. To shatter such an image, it has to be served with CORS headers (`Access-Control-Allow-Origin`), and you need to request it with CORS:

```js
const shattered = new Shatter('https://cdn.example.com/photo.png', { crossOrigin: 'anonymous' });
```

If you pass your own image to `setImage()`, set `img.crossOrigin = 'anonymous'` before setting its `src`.

## Examples

To run examples, clone repository and run:

```bash
npm install
npm run dev
```

## API

### Constructor

`new Shatter(url?, options?)`

-   `url` - optional url of image to load. If not set, must use `.setImage(image)`.
-   `options.crossOrigin` - optional `'anonymous'` or `'use-credentials'`, set on the image loaded from `url`. See [Images from another origin](#images-from-another-origin).

### Methods

| Name              | Description                                                                                                                                                                                            |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| setImage(image)   | Provide a DOM Image element to shatter. Will override any image loaded from constructor.                                                                                                               |
| setPieces(pieces) | Provide an array of segments/pieces to split the image into. Each 'piece' is an array of at least 3 [x,y] coordinates.                                                                                 |
| shatter()         | Split the image using the provided coordinates. Returns a Promise that resolves with an array of 'shattered' objects. Rejects with an `Error` if there is no image, it fails to load, or a piece is invalid. |

### Shattered Object

Shatter.shatter() returns an array of objects that contain images and x, y coordinates for each piece.

-   result[i].image - The image segment as a DOM Image element
-   result[i].x - X-offset
-   result[i].y - Y-offset

### Generators

You might not want to manually come up with all the pieces with their individual x & y coordinates to shatter an image.

Included is one generator, which uses [d3-delaunay](https://github.com/d3/d3-delaunay) behind the scenes to split an image into somewhat random pieces.

To use the generator, call it with an options object consisting of the height and width of the image, and the number of pieces to generate.

```js
import { VoronoiPieces } from '@cdgugler/shatter';

const voropieces = VoronoiPieces({
    width: original.naturalWidth,
    height: original.naturalHeight,
    numPieces: 10,
});
```

Then pass the result into the `.setPieces()` method on Shatter.

| Option    | Default       | Description                                                                         |
| --------- | ------------- | ----------------------------------------------------------------------------------- |
| width     | 100           | Width of the area to divide.                                                        |
| height    | 100           | Height of the area to divide.                                                       |
| numPieces | 4             | Number of pieces. Must be a whole number of at least 1.                             |
| random    | `Math.random` | Function returning numbers in [0, 1). Pass a seeded one to get the same pieces each time. |

## Development

`npm run dev` - serve the examples with live reload

`npm run build` - build the library into `dist/`

`npm run typecheck` - type check the source and tests

`npm test` - run unit tests (`npm run test:watch` to rerun on change)

`npm run lint:package` - check the built package's `package.json` and exports

`npm run e2e` - open Cypress to run end to end tests interactively

`npm run e2erun` - run end to end tests headless

`npm run e2eupdate` - regenerate the e2e image snapshot (screenshots vary by OS and browser version, so update it after upgrading Cypress)

After a fresh `npm install`, run `npx cypress install` once before the end to end tests: npm doesn't run Cypress's install script by default.

## Live Demo

See my post about the [project](https://www.addlime.com/posts/14/shatter-js/).

## License

-   [MIT license](LICENSE.md)
