#!/usr/bin/env bash

set -Eeuo pipefail

APP_DIR="/root/aniv"
PORT="10000"
WEB_SESSION="aniv-web"
TUNNEL_SESSION="cf-tunnel"
TUNNEL_LOG="$APP_DIR/tunnel.log"
WEB_LOG="$APP_DIR/web.log"

cd "$APP_DIR"

echo "======================================"
echo "       OUR LITTLE UNIVERSE"
echo "       RESTARTING WEBSITE"
echo "======================================"

# Check dependencies
for cmd in node npm screen cloudflared curl ss; do
    if ! command -v "$cmd" >/dev/null 2>&1; then
        echo "ERROR: $cmd is not installed."
        exit 1
    fi
done

if [[ ! -f server.js || ! -f .env ]]; then
    echo "ERROR: server.js or .env missing in $APP_DIR"
    exit 1
fi

# Stop old screen sessions
screen -S "$WEB_SESSION" -X quit 2>/dev/null || true
screen -S "$TUNNEL_SESSION" -X quit 2>/dev/null || true

sleep 2

# Stop old server on port 10000 only if it belongs to this project
PIDS=$(ss -lntp "sport = :$PORT" 2>/dev/null |
    grep -oE 'pid=[0-9]+' | cut -d= -f2 | sort -u || true)

for PID in $PIDS; do
    CMD=$(tr '\0' ' ' < "/proc/$PID/cmdline" 2>/dev/null || true)

    if [[ "$CMD" == *"node"* && "$CMD" == *"server.js"* ]]; then
        echo "Stopping old website process: $PID"
        kill "$PID" 2>/dev/null || true
    else
        echo "ERROR: Port $PORT is occupied by another process:"
        echo "$CMD"
        exit 1
    fi
done

sleep 2

# Start website in screen
echo "[1/3] Starting website..."
screen -dmS "$WEB_SESSION" bash -lc \
    "cd '$APP_DIR' && exec node server.js"

# Wait for website
READY=0
for i in $(seq 1 20); do
    if curl -fsS "http://127.0.0.1:$PORT/" >/dev/null 2>&1; then
        READY=1
        break
    fi
    sleep 1
done

if [[ "$READY" -ne 1 ]]; then
    echo "ERROR: Website did not start."
    echo "Check logs using: screen -r $WEB_SESSION"
    exit 1
fi

echo "Website is running."

# Start fresh Cloudflare tunnel
echo "[2/3] Starting Cloudflare Quick Tunnel..."
rm -f "$TUNNEL_LOG"

screen -dmS "$TUNNEL_SESSION" bash -lc \
    "exec cloudflared tunnel --url http://127.0.0.1:$PORT --no-autoupdate --logfile '$TUNNEL_LOG'"

# Wait for trycloudflare URL
URL=""
for i in $(seq 1 40); do
    URL=$(grep -Eo 'https://[a-zA-Z0-9.-]+\.trycloudflare\.com' "$TUNNEL_LOG" 2>/dev/null | head -n1 || true)

    if [[ -n "$URL" ]]; then
        break
    fi
    sleep 1
done

echo
echo "======================================"

if [[ -n "$URL" ]]; then
    echo "[3/3] DEPLOYMENT SUCCESSFUL"
    echo
    echo "WEBSITE URL:"
    echo "$URL"
    echo
    echo "Screen sessions:"
    screen -ls
    echo
    echo "Open this URL in your browser."
else
    echo "[3/3] Tunnel URL not detected."
    echo "Check tunnel session: screen -r $TUNNEL_SESSION"
    echo "Tunnel log: $TUNNEL_LOG"
fi

echo "======================================"
