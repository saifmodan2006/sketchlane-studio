---
name: docker-devops
description: Use when containerising an app, writing a Dockerfile or Compose file, deploying to a small VPS, or debugging why a container works locally but fails in production.
---

# Docker & DevOps

For a freelancer or small team, Docker's job is boring repeatability: the
same image that passed on your laptop starts on a $6 VPS at 2 a.m. without
you SSH-ing in to install packages by hand.

## When to use this skill

- Writing or shrinking a Dockerfile for a Node, Python, or Go service.
- Setting up local dev with Compose: app + Postgres + Redis in one command.
- Deploying a client site to a single VPS instead of a managed platform.
- Debugging `exec format error`, OOM kills, or a container that exits instantly.

## Workflow

1. **Pin everything that can drift.** Use `node:22.11-alpine`, not `node:latest`.
   If a build worked in March and breaks in June with no code change, an
   unpinned base image or `pip install flask` without `==` is the usual cause.
2. **Order layers by change frequency.** Copy `package.json` and lockfile,
   run install, then copy source. If you copy source first, every typo fix
   re-downloads 400 MB of dependencies and your build goes from 20s to 4 min.
3. **Use multi-stage builds for anything shipped.** Build in a fat image,
   copy only the artifact into a slim runtime. Rule: if the final image is
   over 500 MB for a small API, you are shipping compilers and caches.
4. **Run as non-root, always.** Add a user and `USER app` before `CMD`.
   If a client security scan flags one thing, it is root containers; fixing
   it later breaks file permissions in volumes, so do it on day one.
5. **Config through environment, secrets never in the image.** `docker history`
   shows every layer; a baked-in API key is public to anyone with the image.
   Pass secrets at runtime via the host's env file with `chmod 600`.
6. **Add a real healthcheck.** `curl -f http://localhost:3000/health || exit 1`
   every 30s. If the health endpoint only returns 200 without touching the
   database, it will lie to you during the exact outage you built it for.
7. **Set memory limits before production does it for you.** A container with
   no limit on a 2 GB VPS will eat the host and kill your database too.
   Start at 512 MB for a small API; raise it only from observed usage.
8. **Tag images by commit, not by hope.** `myapp:a1b2c3d` plus `myapp:latest`.
   Rollback then means `docker compose up -d` with the previous tag — under
   60 seconds — instead of rebuilding from memory during an incident.
9. **Log to stdout, rotate on the host.** Never write log files inside the
   container; they vanish on restart and fill the disk before that.
   Cap json-file logs at `max-size: 10m, max-file: 3` in Compose.
10. **Back up volumes, not containers.** Containers are disposable; the
    Postgres volume is the business. Nightly `pg_dump` to object storage,
    and test one restore per quarter — an untested backup is a rumour.

## Compose sketch for a client VPS

```yaml
services:
  api:
    image: myapp:a1b2c3d
    restart: unless-stopped
    env_file: .env          # chmod 600, never committed
    ports: ["127.0.0.1:3000:3000"]   # reverse proxy faces the internet
    mem_limit: 512m
    depends_on: [db]
  db:
    image: postgres:16.4-alpine
    restart: unless-stopped
    volumes: ["pgdata:/var/lib/postgresql/data"]
    # no ports: — the database is never reachable from outside
volumes: { pgdata: {} }
```

## Checklist

- [ ] Base image pinned to a version tag, never `latest`
- [ ] Dependency layer cached separately from source layer
- [ ] Final image under 500 MB; build tools left in the build stage
- [ ] Container runs as a non-root user
- [ ] No secrets in image layers, Compose file, or git history
- [ ] Healthcheck hits a real dependency (database or queue)
- [ ] Memory limit set; database port not published to the host
- [ ] Image tagged with the git commit SHA; rollback command written down
- [ ] Logs capped with rotation; volume backup scheduled and restore-tested
- [ ] `.dockerignore` excludes `node_modules`, `.git`, and `.env`

## Quality bar

A teammate with only the repo and a fresh VPS should reach a running,
healthy stack in under 15 minutes by following the README, and rolling back
a bad deploy should be one command that takes under a minute.

## Common mistakes

- **`COPY . .` as the first line.** Kills layer caching and copies your
  local `.env` and `node_modules` into the image. Write `.dockerignore` first.
- **Publishing the database port "temporarily".** Port 5432 open to the
  internet gets scanned within hours. Use an SSH tunnel instead.
- **Treating the container as a pet.** SSH-ing in to hotfix a running
  container means the fix dies on the next restart. Fix the image, redeploy.
- **No restart policy.** `restart: unless-stopped` is the difference between
  a 3 a.m. blip and a client calling you at 9 a.m. about a dead site.
- **Building on the production VPS.** A build spike starves the live app.
  Build in CI or locally, push the image, pull on the server.
- **Forgetting the architecture.** An image built on an ARM laptop throws
  `exec format error` on an x86 VPS. Build with `--platform linux/amd64`.
