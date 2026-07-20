#!/bin/bash
cd "$(dirname "$0")"
python3 -m http.server 8080 >/tmp/rotina-server.log 2>&1 &
sleep 2
open http://localhost:8080
