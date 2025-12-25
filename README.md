# Timestamp ⇄ Human Date Converter

Microservice-based web app that converts between Unix timestamps and human-readable dates with timezone awareness.

## Architecture
- **Services**: `time-converter-service` (Spring Boot 3, Java 17) and `time-converter-ui` (Vite + React + TypeScript + TailwindCSS).
- **Communication**: REST JSON over HTTP. Frontend calls backend via Axios with configurable base URL.
- **Stateless**: No database; all conversions are pure functions.
- **Extensible**: Clear package layout for backend (`controller`, `service`, `dto`, `exception`, `config`) so new converters (e.g., timezone lookup) can be added easily.

## Backend: time-converter-service (port 8081)
### Requirements
- Java 17+
- Maven 3.9+

### Run
```bash
cd time-converter-service
mvn spring-boot:run
```
Server runs on `http://localhost:8081`.

### API
- **Timestamp → Date**
  - `GET /api/convert/timestamp-to-date?value=1700000000&unit=seconds&timezone=Asia/Ho_Chi_Minh`
  - Response:
    ```json
    {
      "inputTimestamp": 1700000000,
      "unit": "seconds",
      "timezone": "Asia/Ho_Chi_Minh",
      "humanDate": "15/11/2023 05:13:20"
    }
    ```
- **Date → Timestamp**
  - `POST /api/convert/date-to-timestamp`
  - Body:
    ```json
    {
      "dateTime": "25/12/2025 19:45:30",
      "pattern": "dd/MM/yyyy HH:mm:ss",
      "unit": "seconds",
      "timezone": "Asia/Ho_Chi_Minh"
    }
    ```
  - Response:
    ```json
    {
      "timestamp": 1766666730,
      "unit": "seconds"
    }
    ```

### Validation and errors
- Invalid date pattern/format, timezone, or timestamp overflow → HTTP 400 with JSON error message.
- Global exception handler ensures consistent responses.
- CORS defaults to `http://localhost:3000` (override `timeconverter.cors.allowed-origins`).

## Frontend: time-converter-ui (port 3000)
### Requirements
- Node.js 18+
- npm

### Setup and run
```bash
cd time-converter-ui
npm install
cp .env.example .env        # adjust VITE_API_BASE_URL if needed
npm run dev                 # runs on http://localhost:3000
```

### UX features
- Two tabs: **Timestamp → Date** and **Date → Timestamp**
- Unit selector (seconds/milliseconds), timezone dropdown, pattern input
- “Now” button to auto-fill current timestamp
- Loading indicator, friendly validation, and API error messaging
- Copy-to-clipboard for results
- Gradient, card-based layout with icons and smooth hover states

## Docker / GHCR workflow (per mentor)
### Multi-arch build & push
```bash
# once
docker login ghcr.io
docker buildx create --name multiplatform --use

# backend image
docker buildx build --platform linux/amd64,linux/arm64 \
  -t ghcr.io/<username>/time-converter-service:latest \
  ./time-converter-service --push

# frontend image (override API base if needed)
docker buildx build --platform linux/amd64,linux/arm64 \
  -t ghcr.io/<username>/time-converter-ui:latest \
  ./time-converter-ui --push
```

### Compose (build locally)
```bash
docker compose up --build
# backend: http://localhost:8081, frontend: http://localhost:3000
```

### Compose using GHCR images (no local build)
1) In `docker-compose.nobuild.yml`, ensure
   - `time-converter-service.image: ghcr.io/<username>/time-converter-service`
   - `time-converter-ui.image: ghcr.io/<username>/time-converter-ui`
2) Run:
```bash
docker compose -f docker-compose.nobuild.yml up -d --build
```
> Lưu ý: `VITE_API_BASE_URL` được bake tại build-time của frontend. Khi build/push image frontend lên GHCR, hãy đặt `--build-arg VITE_API_BASE_URL=http://time-converter-service:8081/api` (hoặc domain backend production). Compose no-build chỉ pull và chạy image đã bake sẵn URL này.

## Notes
- Backend default timezone is the system timezone when not provided.
- Backend and frontend are independent; deploy separately and point `VITE_API_BASE_URL` to the backend (e.g., `https://api.example.com/api`).
