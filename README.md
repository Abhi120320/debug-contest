# DebugStore Project

## Prerequisites

- Java 17+ (Java 17 recommended; Java 26 also works)
- Maven 3.9+

## Run Backend

```bash
cd backend
mvn spring-boot:run
```

Health check:

```text
http://localhost:8080/api/health
```

## Run Tests

```bash
cd backend
mvn test
```

Expected:

```text
BUILD SUCCESS
```

## Run Frontend

Start the backend first, then serve the frontend over HTTP (do not open the HTML file directly):

```bash
cd frontend
python3 -m http.server 5500
```

Open:

```text
http://localhost:5500
```

## Run with Docker

From the project root:

```bash
docker compose up --build
```

- Backend: http://localhost:8080/api/health
- Frontend: http://localhost:5500

## Configuration

Backend settings are in:

```text
backend/src/main/resources/application.yml
```
