# CandorHQ — GERD-style Database-First Web API

This solution intentionally follows the database-first workflow shown in your GERD project.

## Included now
- Visual Studio solution: `CandorHQ.sln`
- ASP.NET Core Web API project
- Controllers, Data, Modules, Repositories, Services and Properties folders
- SQL Server connection configured in the DbContext placeholder
- EF Core SQL Server and Design packages
- Swagger configured to open on launch
- PowerShell scaffolding script

## Before scaffolding
1. Confirm the SQL Server instance is reachable: `DESKTOP-S8C4Q6B\SQLEXPRESS01`.
2. Confirm the database exists. The current script uses `CandorHQ`.
3. If your database has another name, change `Database=CandorHQ` in `Scaffold-Database.ps1`.

## Scaffold all database objects
Open Package Manager Console or terminal in the project folder and run:

```powershell
dotnet tool install --global dotnet-ef --version 8.0.11
.\Scaffold-Database.ps1
```

The scaffold command reads the existing database and generates:
- `Data/CandorHqDbContext.cs` with DbSet properties and OnModelCreating mappings
- `Modules/*.cs` entity classes for all tables

The generated DbContext includes `OnConfiguring()` with the connection string, matching the pattern you showed from GERD. Keep in mind this stores credentials/configuration in source code; use a secure configuration source for production.

## Then
1. Build the solution.
2. Run with F5. Swagger should open at `/swagger`.
3. Share the generated `CandorHqDbContext.cs` and Modules list (or the generated project ZIP). Then the CRUD controllers/services/repositories can be generated against the exact entity and key names.

No CRUD controllers are fabricated in this initial database scaffold because your database schema has not been provided. Creating generic CRUD endpoints without the real table names, primary keys and required fields would produce incorrect APIs.
