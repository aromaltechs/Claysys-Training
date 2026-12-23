# AppForms – Service Request Management Portal

An employee service request management application that allows employees to submit service requests, track their status, and view recent requests through a centralized portal. 
> Developed as part of my ClaySys training programme.

## Tech Stack

- **Frontend:** HTML5, CSS3, JavaScript
- **Backend:** C#, ASP.NET Core Minimal API(.NET 10)
- **Database:** Microsoft SQL Server
- **Database Tool:** SQL Server Management Studio (SSMS)

## Features

- Submit employee service requests.
- Select request categories and provide asset details.
- Calculate suggested priority based on business impact and urgency.
- Preview request details before submission.
- Retrieve and display recent service requests.
- Retrieve individual service requests using their IDs.
- Validate request data through backend APIs.
- Store service requests, comments, and audit records in SQL Server.

## API Endpoints

- `GET /api/service-requests` – Retrieve recent service requests.
- `GET /api/service-requests/{id}` – Retrieve a specific service request.
- `POST /api/service-requests` – Create a new service request.

## Database Setup

1. Open SQL Server Management Studio.
2. Create a database named `Claysys`.
3. Open `ClaysysQuery.sql`.
4. Select the `Claysys` database.
5. Execute the table-creation sections.

The database contains:

- `RequestCategory`
- `ServiceRequest`
- `RequestComment`
- `RequestAudit`

Review the SQL script before execution. It includes sample data and an intentionally invalid foreign-key test that is expected to fail.

### Example POST Request

```json
{
  "requestTitle": "Postman test request",
  "requestDescription": "Testing the service request API.",
  "categoryId": 2,
  "assetTag": null,
  "impact": "individual",
  "urgency": "routine"
}
```

Accepted impact values: `individual`, `team`, `work`.

Accepted urgency values: `routine`, `soon`, `immediate`.

Priority is calculated and validated by the backend.

## Running Locally

1. Clone the repository.
2. Create a SQL Server database named `Claysys`.
3. Execute the SQL script provided in `ClaysysQuery.sql`.
4. Update the database connection string in `AppFormsAPI/appsettings.json`.
5. Navigate to the `AppFormsAPI` directory and run:

   `dotnet restore`

   `dotnet run`

6. Start the frontend using Visual Studio Code Live Server.

The API runs at `http://localhost:5031`.

## Notes

- Use fictional data only.
- Do not commit passwords, credentials, or other secrets.
- SQL Server and the backend API must be running for request submission and retrieval.

## Author

**Aromal Suresh**

[GitHub Profile](https://github.com/aromaltechs)  
[LinkedIn Profile](https://www.linkedin.com/in/aruz/)
