# hello-world-platform-app

Hello World app for the Faithful Mallards platform. It is the "app team" example that gets onboarded onto the platform through the deploy repo's onboarding form.

A plain Node HTTP server with no dependencies:

| Path | Response |
|---|---|
| `/` | `200 Hello World` |
| `/healthz` | `200 ok`, for the Kubernetes readiness and liveness probes |
| anything else | `404 Not Found` |

The port comes from the `PORT` environment variable (default `8080`). The server shuts down cleanly on `SIGTERM`, which is how Kubernetes stops pods.

## Run locally

Needs Node 26.

```bash
npm start
curl localhost:8080/
```

Use another port with `PORT=3000 npm start`.

## Build and run the container

```bash
docker build --platform linux/amd64 -t hello-world-platform-app .
docker run --rm -p 8080:8080 hello-world-platform-app
curl localhost:8080/
```

Build with `--platform linux/amd64`: the cluster's node pool only runs amd64, and Docker on Apple Silicon builds arm64 by default.

The container runs as the non-root `node` user.

## Releases

Releases are made by [release-please](https://github.com/googleapis/release-please) from conventional commit PR titles (`feat:`, `fix:`, ...):

1. Merging a `feat:` or `fix:` PR to `main` opens or updates a release PR (`chore(main): release X.Y.Z`) with the version bump and changelog.
2. Merging the release PR creates the `vX.Y.Z` tag and a GitHub release, then builds and publishes the image (see [Image](#image)). Merging the release PR is what publishes.

PR titles must be conventional commits; the PR Checks workflow enforces it and also builds the image (without pushing) so a broken Dockerfile fails before merge.

release-please gets its token from [Octo-STS](https://github.com/octo-sts/app) (trust policy in `.github/chainguard/release-please.sts.yaml`) instead of `GITHUB_TOKEN`, so release PRs run the PR checks.

## Image

Published to GitHub Container Registry (GHCR) as a public image:

```
ghcr.io/themallards/hello-world-platform-app:X.Y.Z
```

The tag is the release version without the `v` (release `v1.2.0` publishes `:1.2.0`). There is no `latest` tag; always pin a version.

The `publish` job in `.github/workflows/release.yml` runs only when release-please cuts a release. It checks out the release tag, builds for `linux/amd64` and pushes with the run's `GITHUB_TOKEN` (`packages: write` on that job only).

Pull it with no login:

```bash
docker pull ghcr.io/themallards/hello-world-platform-app:X.Y.Z
```

### First release only: make the package public

GHCR creates new packages as private, and the workflow can't change that. After the first release is published:

1. Go to TheMallards → Packages → `hello-world-platform-app` → Package settings.
2. Under Danger Zone, change visibility to Public. If Public isn't offered, an org admin has to allow public packages in the org's Settings → Packages.
3. Check it while logged out: `docker logout ghcr.io && docker pull ghcr.io/themallards/hello-world-platform-app:X.Y.Z`.

Later releases go into the same package and stay public.

### If publish fails

The tag and GitHub release are created before the image is pushed, so a failed `publish` job leaves a release with no image. Re-run the failed job from the same workflow run; a later push to `main` won't retry it.
