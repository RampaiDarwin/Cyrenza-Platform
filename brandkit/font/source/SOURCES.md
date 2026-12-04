# Cyrenza font sources

The production fonts are vendored and self-hosted. Do not replace them with
remote font imports.

## Geist / Cyrenza Sans / Geist Mono

- Upstream: `https://github.com/vercel/geist-font`
- Revision: `10dc7658f13c38a474cde201bb09a4617267545b`
- License: SIL Open Font License 1.1 (`packages/brand/fonts/GEIST-OFL.txt`)
- Cyrenza Sans upright weights are generated from `Geist[wght].ttf` with
  `build_cyrenza_sans.py` and renamed as required for a modified OFL font.
- The italic companion and Geist Mono variable webfonts are unmodified upstream
  files exposed under the Cyrenza CSS family aliases.

## Newsreader

- Upstream: `https://github.com/productiontype/Newsreader`
- Revision: `cfcb4f7af0e52c25e8df2a2431814c8e5fe2e155`
- License: SIL Open Font License 1.1 (`packages/brand/fonts/NEWSREADER-OFL.txt`)
- Production assets: Roman and Italic WOFF2 variable fonts with optical-size
  and weight axes.

## Rebuilding Cyrenza Sans

Install the dependencies in `requirements.txt`, then run:

```sh
python3 brandkit/font/source/build_cyrenza_sans.py
```

The script writes desktop font artifacts to `brandkit/font/dist`, copies WOFF2
files into `packages/brand/fonts`, and regenerates the brand specimen and
outlined wordmarks.
