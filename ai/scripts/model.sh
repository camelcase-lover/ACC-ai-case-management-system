#!/usr/bin/env bash
set -Eeuo pipefail

AI_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

LLAMA_SERVER="${LLAMA_SERVER:-$HOME/AI/llama.cpp/build/bin/llama-server}"
MODEL="${MODEL:-$AI_DIR/models/qwen3-4b-base.gguf}"
LORA="${LORA:-$AI_DIR/models/acc-icms-qwen3-lora.gguf}"
CHAT_TEMPLATE="${CHAT_TEMPLATE:-$AI_DIR/qwen3-chat-template.jinja}"

HOST="${HOST:-127.0.0.1}"
PORT="${PORT:-8080}"
THREADS="${THREADS:-4}"
CTX_SIZE="${CTX_SIZE:-16384}"

PID_FILE="$AI_DIR/.run/llama-server.pid"
LOG_FILE="$AI_DIR/logs/llama-server.log"

mkdir -p "$AI_DIR/.run" "$AI_DIR/logs"

start() {
  if [[ -f "$PID_FILE" ]]; then
    local pid
    pid="$(cat "$PID_FILE")"

    if kill -0 "$pid" 2>/dev/null; then
      echo "llama-server is already running (PID: $pid)"
      return 0
    fi

    rm -f "$PID_FILE"
  fi

  for file in "$LLAMA_SERVER" "$MODEL" "$LORA" "$CHAT_TEMPLATE"; do
    if [[ ! -f "$file" ]]; then
      echo "Required file not found: $file" >&2
      exit 1
    fi
  done

  echo "Starting ACC-ICMS model server..."

  nohup "$LLAMA_SERVER" \
    --model "$MODEL" \
    --lora "$LORA" \
    --ctx-size "$CTX_SIZE" \
    --threads "$THREADS" \
    --host "$HOST" \
    --port "$PORT" \
    --reasoning off \
    --reasoning-budget 0 \
    --chat-template-file "$CHAT_TEMPLATE" \
    >"$LOG_FILE" 2>&1 </dev/null &

  echo "$!" >"$PID_FILE"

  echo "llama-server started."
  echo "PID: $(cat "$PID_FILE")"
  echo "Address: http://$HOST:$PORT"
  echo "Logs: $LOG_FILE"
}

stop() {
  if [[ ! -f "$PID_FILE" ]]; then
    echo "No PID file found. Server may not be running."
    return 0
  fi

  local pid
  pid="$(cat "$PID_FILE")"

  if kill -0 "$pid" 2>/dev/null; then
    echo "Stopping llama-server (PID: $pid)..."
    kill "$pid"

    for _ in {1..15}; do
      if ! kill -0 "$pid" 2>/dev/null; then
        break
      fi
      sleep 1
    done

    if kill -0 "$pid" 2>/dev/null; then
      echo "Server did not stop gracefully. Sending SIGKILL..."
      kill -9 "$pid"
    fi
  fi

  rm -f "$PID_FILE"
  echo "llama-server stopped."
}

status() {
  if [[ -f "$PID_FILE" ]]; then
    local pid
    pid="$(cat "$PID_FILE")"

    if kill -0 "$pid" 2>/dev/null; then
      echo "llama-server is running (PID: $pid)"
      echo "Address: http://$HOST:$PORT"
      return 0
    fi
  fi

  echo "llama-server is not running."
}

case "${1:-}" in
start)
  start
  ;;
stop)
  stop
  ;;
restart)
  stop
  start
  ;;
status)
  status
  ;;
*)
  echo "Usage: $0 {start|stop|restart|status}"
  exit 1
  ;;
esac
