using AppFormsAPI.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddScoped<ServiceRequestService>();

// Database connection
var connectionString = builder.Configuration.GetConnectionString("ClaysysDb")
    ?? throw new InvalidOperationException("Database connection string not found.");

// CORS configuration
builder.Services.AddCors(options =>
{
    options.AddPolicy("Frontend", policy =>
        policy.AllowAnyOrigin()
              .AllowAnyHeader()
              .AllowAnyMethod());
});

builder.Services.AddOpenApi();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseCors("Frontend");

// Register service request endpoints
app.MapServiceRequestEndpoints();

app.Run();