# DevStash

A searchable knowledge hub for developers: snippets, commands, prompts, notes, links, files and images in one place, organized into collections.

### 🔗 [Live demo](https://devstash1-sandy.vercel.app/demo) · no sign-up needed

![DevStash dashboard](docs/screenshot-dashboard.png)

## 🧬 Bioinformatics showcase

The demo walks through a typical **NGS pipeline**, from raw reads to variants:

| | |
| --- | --- |
| **Pipeline** | `fastqc` → `fastp` → `bwa mem` → `samtools` → `bcftools` |
| **More tools** | `multiqc`, `bedtools`, `seqkit`, `mamba` / Bioconda |
| **Python** | Biopython, pysam, pandas, matplotlib |
| **Files** | example FASTA, FASTQ, VCF and BED |

Guests can browse, copy, download and try **AI Explain**, read-only.

## Features

- **7 item types**: snippets, commands, prompts, notes, links, files and images
- **Collections, favorites, pins and tags**, with full-text search (`Ctrl/Cmd + K`)
- **Code and Markdown editors** (Monaco) with configurable editor settings
- **File and image uploads** to Cloudflare R2, with an image gallery
- **AI features** (OpenAI): suggest tags, generate descriptions, explain code
- **Free / Pro plans** with usage limits and server-side feature gating
- **Auth**: email/password and GitHub sign-in, email verification, password reset
- **Per-user workspaces**: every user only sees and edits their own data
- **Read-only public demo** at `/demo`, protected on the server
- **Responsive** layout for desktop and mobile

## Tech stack

| Area | Tools |
| --- | --- |
| Framework | Next.js (App Router), React, TypeScript |
| UI | Tailwind CSS, shadcn/ui, Monaco Editor, react-markdown |
| Database | PostgreSQL (Neon), Prisma |
| Auth | Auth.js (credentials + GitHub OAuth) |
| Storage | Cloudflare R2 |
| Rate limiting | Upstash Redis |
| Email | Resend |
| AI | OpenAI API |
| Validation | Zod |
| Testing | Vitest |
| Hosting | Vercel |

## Demo notes

- **Payments are mocked.** The Pro plan is a demo toggle with no real payments. The billing logic is isolated, so a payment provider like Stripe could be added later.
- AI requests are rate-limited (per hour and per day) to stay within the free API tier.

## Getting started

```bash
git clone https://github.com/irneskurtovic/devstash.git
cd devstash
npm install
cp .env.example .env   # fill in your own values
npx prisma migrate dev
SEED_DEMO=true npx prisma db seed   # optional: demo data
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

All required environment variables are listed in `.env.example`.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm test` | Run the tests |
| `npm run lint` | Lint the code |
