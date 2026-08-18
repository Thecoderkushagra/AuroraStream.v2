#!/usr/bin/env bash
set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
PID_DIR="${ROOT_DIR}/.pids"

echo "================================================================================"
echo " 🛑 AuroraStream.v2 — Platform Shutdown Script"
echo "================================================================================"

# Stop Java Services and Frontend from PID files
if [ -d "${PID_DIR}" ]; then
    for pid_file in "${PID_DIR}"/*.pid; do
        if [ -f "${pid_file}" ]; then
            service_name="$(basename "${pid_file}" .pid)"
            pid="$(cat "${pid_file}" 2>/dev/null || true)"
            if [ -n "${pid}" ] && kill -0 "${pid}" 2>/dev/null; then
                echo "  [⏹] Stopping ${service_name} (PID: ${pid})..."
                kill "${pid}" 2>/dev/null || true
            fi
            rm -f "${pid_file}"
        fi
    done
fi

# Fallback: Kill any lingering Java services for AuroraStream
echo "  [🧹] Cleaning up any remaining processes..."
pkill -f "eureka-discovery-server-2.0.0" 2>/dev/null || true
pkill -f "gateway-service-2.0.0" 2>/dev/null || true
pkill -f "auth-user-service-2.0.0" 2>/dev/null || true
pkill -f "video-catalog-service-2.0.0" 2>/dev/null || true
pkill -f "engagement-service-2.0.0" 2>/dev/null || true
pkill -f "transcoder-worker-2.0.0" 2>/dev/null || true
pkill -f "search-service-2.0.0" 2>/dev/null || true
pkill -f "recommendation-service-2.0.0" 2>/dev/null || true
pkill -f "vite --host 0.0.0.0" 2>/dev/null || true

# Stop Docker containers
echo -e "\n🐳 Stopping Docker Containers..."
docker compose -f "${ROOT_DIR}/docker/docker-compose.observability.yml" down 2>/dev/null || true
docker compose -f "${ROOT_DIR}/docker/docker-compose.infra.yml" down 2>/dev/null || true

echo -e "\n✔ All AuroraStream.v2 services and containers have been stopped."
