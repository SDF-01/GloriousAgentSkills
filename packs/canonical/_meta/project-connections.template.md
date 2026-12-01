# Project Connections Template

Copy this file to `.cursor/project-connections.md` in each project and fill it out before enabling auto push or deployment rules.

## Project

Project name: PROJECT_NAME_HERE
Project type: React webapp, Next.js app, FastAPI backend, Python CLI, AI app, or other

## GitHub

Repository: https://github.com/OWNER/REPO.git
Remote name: origin
Default branch: main
Protected branches: main, master, prod, production, release

## Deployment Provider

Provider: Vercel, Netlify, GitHub Actions, Render, Docker, or none
Deployment mode: GitHub push triggers deployment, manual deploy, or none
Manual deploy allowed: No, unless explicitly requested by the user
Production URL: https://YOUR-PRODUCTION-DOMAIN.com

## Preview URL Policy

Preview URLs are not production unless explicitly listed here.
Approved preview domains: None

## Connected Services

List databases, auth providers, storage providers, AI providers, analytics tools, email services, and monitoring services here.

## Protected Files

Never commit:

```text
.env
.env.local
.env.development
.env.production
*.pem
*.key
*.p12
*.pfx
*.crt
*.cer
id_rsa
id_ed25519
*.sqlite
*.db
*.log
.DS_Store
node_modules/
dist/
build/
coverage/
.cache/
.vercel/
.netlify/
```

## Commit Policy

Use conventional commits:

```text
feat:
fix:
refactor:
style:
chore:
docs:
test:
perf:
build:
ci:
```

## Final Agent Report

After push or deployment work, report:

```text
Branch:
Commit:
Remote:
Checks:
Deployment provider:
Expected deployment behavior:
Production URL:
Warnings:
```
