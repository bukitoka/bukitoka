# PDF fonts

Bricolage Grotesque files are the Latin 400 and 600 files from `@fontsource/bricolage-grotesque`, converted from WOFF2 to WOFF with fontTools (OFL, licence alongside). The site uses the variable file in `app/fonts/`. JetBrains Mono is the Latin regular WOFF from the installed `@fontsource/jetbrains-mono` package.

These files are embedded in generated PDFs and included in the `/resume/pdf` deployment trace. PDF rendering does not fetch fonts from the network.
