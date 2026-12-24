# Single development and CI image: every project command runs here.
FROM node:24.24-trixie-slim

ENV DEBIAN_FRONTEND=noninteractive \
    CHROME_PATH=/usr/bin/chromium \
    COREPACK_HOME=/tmp/corepack \
    ASTRO_TELEMETRY_DISABLED=1 \
    HOME=/tmp \
    XDG_CONFIG_HOME=/tmp/.config \
    XDG_CACHE_HOME=/tmp/.cache

RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        chromium \
        imagemagick \
        librsvg2-bin \
        git \
        gh=2.46.0-3 \
        openssh-client=1:10.0p1-7+deb13u4 \
        fonts-noto-core \
        ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Expose ImageMagick 7 as `magick` when the Debian package does not provide it.
RUN if ! command -v magick >/dev/null 2>&1; then \
        ln -s "$(command -v convert)" /usr/local/bin/magick; \
    fi \
    && magick -version | head -n 1

# Corepack reads the `packageManager` field so the pinned pnpm version is used.
RUN corepack enable \
    && corepack prepare pnpm@12.30.1 --activate \
    && chmod -R a+rwx /tmp/corepack \
    && mkdir -p /pnpm-store \
    && chown node:node /pnpm-store

USER node
WORKDIR /workspace
