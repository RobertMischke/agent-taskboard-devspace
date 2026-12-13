#!/usr/bin/env bash
# Start script for the Stable environment.
# Port defaults live here — inner checkout keeps 5030/4010 in its own files.
export BACKEND_PORT="${BACKEND_PORT:-5031}"
export FRONTEND_PORT="${FRONTEND_PORT:-4011}"
# The tunnels end on BACKEND_PORT; settings, sign-in and secrets only answer on this one (docs/operations/setup/github-app.md).
export OPERATOR_PORT="${OPERATOR_PORT:-5032}"
export CHECKOUT="agent-taskboard-stable"
export PROXY_SUFFIX="stable"
exec "$(dirname "${BASH_SOURCE[0]:-$0}")/start.sh"
