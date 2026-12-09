# Run from the folder containing CandorHQ.csproj.
# Update Database=CandorHQ if your existing database has a different name.
# This is Database-First: the database and tables must already exist.

$connection = "Server=DESKTOP-S8C4Q6B\SQLEXPRESS01;Database=CandorHQ;Trusted_Connection=True;TrustServerCertificate=True"

dotnet restore

# Scaffold ALL tables, columns, keys, relationships and mappings into Modules and Data.
dotnet ef dbcontext scaffold $connection Microsoft.EntityFrameworkCore.SqlServer `
  --context CandorHqDbContext `
  --context-dir Data `
  --output-dir Modules `
  --namespace CandorHQ.Modules `
  --context-namespace CandorHQ.Data `
  --force
