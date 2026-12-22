# Malik Hashir Shakeel, portfolio

A data science portfolio built as an annotated document. Names, organisations,
skills, numbers and dates are labelled the way a named entity recognition model
labels text. The bar at the bottom finds every match of one kind, or masks them all.

Built with Next.js 16 (App Router), React 19 and plain CSS. No UI or animation libraries.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
npm run lint
```

## Change the content

| What | Where |
| --- | --- |
| Links, skills, transcript courses, other projects | `lib/content.ts` |
| Page copy | `app/page.tsx` |
| Colours and type | the tokens at the top of `app/globals.css` |

Label a span of copy with `{key|text}`, for example `{org|Techlogix}`. Keys: `per`, `loc`, `org`, `skill`, `num`, `date`.

## Replace the resume or transcript

1. Overwrite `public/resume.pdf` or `public/transcript.pdf`.
2. Export page one as an image, about 1800px wide, to `assets/resume.webp` or `assets/transcript.webp`.
   The site shows this image because phones do not display embedded PDFs.
3. If links on the resume moved, update `hotspots` in `app/resume/page.tsx`.
4. For a new transcript, add the courses to `semesters` in `lib/content.ts`.

## Contact form

Messages go through EmailJS. Override the defaults with `NEXT_PUBLIC_EMAILJS_SERVICE_ID`,
`NEXT_PUBLIC_EMAILJS_TEMPLATE_ID` and `NEXT_PUBLIC_EMAILJS_PUBLIC_KEY` in `.env.local`.
