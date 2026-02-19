# Financial Ledger System

A robust, double-entry ledger system built with Java 21, Spring Boot 3.2, and H2 Database.

## Features

*   **Double-Entry Ledger**: Immutable tracking of every transaction with debit/credit entries.
*   **ACID Compliance**: Strict `SERIALIZABLE` isolation for transfers to prevent race conditions.
*   **Virtual Threads**: High-performance concurrency for balance retrieval and stock price fetching.
*   **Security**: JWT Authentication, RBAC, and Audit Logging using AOP.
*   **Trading**: Mock Stock API integration with concurrent portfolio valuation.
*   **Reporting**: PDF Statement generation using OpenPDF.

## Prerequisites

*   Java 21 (JDK 21)
*   Maven 3.9+
*   Node.js & npm (For frontend - *See Note below*)

## Backend Setup

1.  Navigate to the backend directory:
    ```bash
    cd backend
    ```

2.  Build the project:
    ```bash
    mvn clean install
    ```

3.  Run the application:
    ```bash
    mvn spring-boot:run
    ```

The backend runs on `http://localhost:8080`.

## API Endpoints

### Authentication
*   `POST /api/auth/register` - Register a new user `{ "username": "user", "password": "password" }`
*   `POST /api/auth/authenticate` - Login and get JWT `{ "username": "user", "password": "password" }`

### Accounts & Transfers
*   `POST /api/accounts` - Create Account
*   `GET /api/accounts/{id}/balance` - Get Balance (Uses Virtual Threads)
*   `POST /api/transfer` - Transfer Funds (Atomic, Thread-Safe)

### Trading
*   `GET /api/mock/stocks/{symbol}` - Get Mock Stock Price
*   `GET /api/portfolio/{userId}` - Get User Portfolio (Concurrent Fetch)

### Reports
*   `GET /api/reports/{accountId}/pdf` - Download Monthly Statement PDF

## Frontend Setup

The React frontend has been initialized in `financial_ledger/frontend`.

1.  Navigate to the frontend directory:
    ```bash
    cd frontend
    ```

2.  Install dependencies (if not already done):
    ```bash
    npm install
    ```

3.  Start the development server:
    ```bash
    npm run dev
    ```

The frontend runs on `http://localhost:3000` (or the port shown in terminal).
It is configured to proxy API requests to `http://localhost:8080`.

## Testing Concurrency

A JUnit test `TransferServiceConcurrencyTest` is included to verify thread safety. It simulates 100 concurrent transfers.
To run it:
```bash
mvn test -Dtest=TransferServiceConcurrencyTest
```
