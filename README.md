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
