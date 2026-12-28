# ResumeStudio

ResumeStudio is a browser-based resume builder with a live A4 preview, profile photo support, and a private, local ATS-readiness checklist.

The ATS checker can also scan an existing text-based PDF or TXT resume in your browser. Scanned-image and password-protected PDFs are not supported; the score is a general readiness guide, not a job-specific ATS match.

## Live site

https://aviralkumarverma80-droid.github.io/resume-builder/

## Local development

```sh
npm ci
npm run dev
```

Create a production build with `npm run build`.

## Deployment

Every push to `main` builds the app and deploys it to GitHub Pages using the workflow in `.github/workflows/deploy.yml`.
