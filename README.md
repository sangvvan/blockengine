# BlockEngine — Web Platform

Multi-lingual blog + photo albums + community forum.
Stack: Remix + PostgreSQL + Gemini Flash + S3.

---

## Setup

```bash
npm install -g @anthropic-ai/claude-code
brew install gh && gh auth login
python3 -m venv .venv && source .venv/bin/activate && pip install openai
chmod +x scripts/*.sh
git init && git checkout -b develop
```

---

## Commands

```bash
./scripts/run.sh /feature  "User registration and OAuth"
./scripts/run.sh /fix      "Bug description"
./scripts/run.sh /req      "New requirement"
./scripts/run.sh /test     US-001
./scripts/run.sh /review   12 merge
./scripts/run.sh /status
./scripts/run.sh /retro
./scripts/run.sh /release  v1.0.0
```

---

## Features to implement (7 REQs)

| REQ     | Feature                              |
|---------|--------------------------------------|
| REQ-001 | User registration + Google OAuth     |
| REQ-002 | Multi-lingual blog posts             |
| REQ-003 | Multi-lingual photo albums           |
| REQ-004 | URI-based flat commenting            |
| REQ-005 | Forum channels + threads             |
| REQ-006 | Admin user management                |
| REQ-007 | SEO + performance                    |

## Start building

```bash
./scripts/run.sh /feature "User registration and OAuth"
```

See README-template.md for full setup and troubleshooting.
