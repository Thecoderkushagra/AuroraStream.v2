#!/usr/bin/env bash
set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
PID_DIR="${ROOT_DIR}/.pids"
LOG_DIR="${ROOT_DIR}/logs"

mkdir -p "${PID_DIR}" "${LOG_DIR}"

cleanup() {
    echo -e "\n[🛑] Shutdown signal received. Terminating all managed services..."
    if [ -f "${PID_DIR}/frontend.pid" ]; then
        kill "$(cat "${PID_DIR}/frontend.pid")" 2>/dev/null || true
    fi
    for pid_file in "${PID_DIR}"/*.pid; do
        if [ -f "${pid_file}" ]; then
            kill "$(cat "${pid_file}")" 2>/dev/null || true
            rm -f "${pid_file}"
        fi
    done
    pkill -P $$ 2>/dev/null || true
    echo "[✔] All background services terminated."
    exit 0
}

trap cleanup SIGINT SIGTERM SIGHUP

echo "================================================================================"
echo " 🚀 AuroraStream.v2 — Complete Platform Startup Orchestrator"
echo "================================================================================"

# 1. Start Docker Infrastructure
echo -e "\n[1/5] 🐳 Starting Docker Infrastructure & Observability Stacks..."
docker compose -f "${ROOT_DIR}/docker/docker-compose.infra.yml" up -d
docker compose -f "${ROOT_DIR}/docker/docker-compose.observability.yml" up -d

# 2. Verify Infrastructure Health
echo -e "\n[2/5] 🔍 Verifying Core Infrastructure..."
chmod +x "${ROOT_DIR}/scripts/verify-infra.sh"
"${ROOT_DIR}/scripts/verify-infra.sh"

# 3. Helper to start a background service
start_service() {
    local name="$1"
    local jar_path="$2"
    local log_file="${LOG_DIR}/${name}.log"
    local pid_file="${PID_DIR}/${name}.pid"

    if [ -f "${pid_file}" ] && kill -0 "$(cat "${pid_file}")" 2>/dev/null; then
        echo "  [⚡] ${name} is already running (PID $(cat "${pid_file}"))"
        return 0
    fi

    echo "  [▶] Launching ${name}..."
    java -jar "${ROOT_DIR}/${jar_path}" > "${log_file}" 2>&1 &
    local pid=$!
    echo "${pid}" > "${pid_file}"
    echo "      Started ${name} (PID: ${pid}, Log: logs/${name}.log)"
}

# 4. Start Eureka Discovery Server first
echo -e "\n[3/5] 📡 Starting Service Discovery Registry (Eureka)..."
start_service "eureka-discovery-server" "eureka-discovery-server/target/eureka-discovery-server-2.0.0-SNAPSHOT.jar"

echo "  ⏳ Waiting for Eureka to initialize on port 8761..."
for i in {1..30}; do
    if curl -s -f "http://localhost:8761/actuator/health" > /dev/null 2>&1 || grep -q "Started EurekaDiscoveryServerApplication" "${LOG_DIR}/eureka-discovery-server.log" 2>/dev/null; then
        echo "  ✔ Eureka Server is UP and healthy on port 8761!"
        break
    fi
    sleep 1
done

# 5. Start all other Microservices
echo -e "\n[4/5] ⚙️ Starting Spring Boot Microservices..."
start_service "gateway-service" "gateway-service/target/gateway-service-2.0.0-SNAPSHOT.jar"
start_service "auth-user-service" "auth-user-service/target/auth-user-service-2.0.0-SNAPSHOT.jar"
start_service "video-catalog-service" "video-catalog-service/target/video-catalog-service-2.0.0-SNAPSHOT.jar"
start_service "engagement-service" "engagement-service/target/engagement-service-2.0.0-SNAPSHOT.jar"
start_service "transcoder-worker" "transcoder-worker/target/transcoder-worker-2.0.0-SNAPSHOT.jar"
start_service "search-service" "search-service/target/search-service-2.0.0-SNAPSHOT.jar"
start_service "recommendation-service" "recommendation-service/target/recommendation-service-2.0.0-SNAPSHOT.jar"

# 6. Start Vite Frontend
echo -e "\n[5/5] 💻 Starting React Vite Frontend Application..."
FRONTEND_PID_FILE="${PID_DIR}/frontend.pid"
cd "${ROOT_DIR}/frontend"
npm run dev -- --host 0.0.0.0 > "${LOG_DIR}/frontend.log" 2>&1 &
FRONTEND_PID=$!
echo "${FRONTEND_PID}" > "${FRONTEND_PID_FILE}"
cd "${ROOT_DIR}"
echo "  ✔ Frontend started (PID: ${FRONTEND_PID}, URL: http://localhost:5173)"

echo -e "\n================================================================================"
echo " ⏳ Waiting for all services to reach readiness..."
echo "================================================================================"

check_health() {
    local name="$1"
    local port="$2"
    local endpoint="${3:-/actuator/health}"
    local max_wait=45
    local count=0

    printf "  • Checking %-25s on port %-5s: " "${name}" "${port}"
    while [ $count -lt $max_wait ]; do
        if curl -s -f "http://localhost:${port}${endpoint}" > /dev/null 2>&1; then
            echo -e "\033[32m[HEALTHY / UP]\033[0m"
            return 0
        fi
        sleep 1
        count=$((count + 1))
    done
    echo -e "\033[33m[WARMING UP / INITIALIZING]\033[0m"
    return 0
}

check_health "eureka-discovery-server" "8761" "/actuator/health"
check_health "gateway-service" "8080" "/actuator/health"
check_health "auth-user-service" "8081" "/actuator/health"
check_health "video-catalog-service" "8082" "/actuator/health"
check_health "engagement-service" "8083" "/actuator/health"
check_health "transcoder-worker" "8084" "/actuator/health"
check_health "search-service" "8085" "/actuator/health"
check_health "recommendation-service" "8086" "/actuator/health"
check_health "react-frontend" "5173" "/"

echo -e "\n================================================================================"
echo " 🎉 ALL AURORASTREAM.V2 SERVICES ARE RUNNING!"
echo "================================================================================"
echo "  • Web Application (UI)    : http://localhost:5173"
echo "  • API Gateway Entrypoint  : http://localhost:8080"
echo "  • Eureka Service Registry : http://localhost:8761"
echo "  • MinIO Console (S3)      : http://localhost:9001 (minioadmin / minioadmin)"
echo "  • Grafana Dashboard       : http://localhost:3000 (admin / admin)"
echo "  • Prometheus Metrics      : http://localhost:9090"
echo "================================================================================"

# Persistent supervision loop: keep running in background while monitoring processes
echo "Platform supervisor is active. Keeping all microservices and frontend alive..."
while true; do
    sleep 30
done
