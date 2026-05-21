# Cybersecurity Monitoring Dashboard

Futuristic SOC-style dashboard built with Next.js, Tailwind CSS, Zustand, and Framer Motion.

## Local Development

1. Install dependencies:

```bash
npm install
```

2. Copy environment template:

```bash
copy .env.example .env.local
```

3. Start the app:

```bash
npm run dev
```

4. Open http://localhost:3000

## Vercel Deployment

This repository includes the required deployment files:

- `vercel.json` for install/build commands and framework declaration.
- `.env.example` to document expected environment variables.
- `.nvmrc` and `package.json` engines for Node.js runtime consistency.

### Deploy Steps

1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the project in Vercel.
3. Add environment variables from `.env.example` in Vercel Project Settings.
4. Deploy.

Vercel will run:

- Install: `npm ci`
- Build: `npm run build`

## Build Verification

```bash
npm run lint
npm run build
```
