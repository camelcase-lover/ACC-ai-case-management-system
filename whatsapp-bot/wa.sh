command -v npm >/dev/null 2>&1 && echo "Exists" || echo "Please intall npm, nodejs to continue"

npx @open-wa/wa-automate --session-id acc-wa-bot --host 127.0.0.1 --port 8081
