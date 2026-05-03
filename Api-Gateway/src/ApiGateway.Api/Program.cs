using ApiGateway.Api.Middleware;
using ApiGateway.Application;
using ApiGateway.Infrastructure;

var builder = WebApplication.CreateBuilder(args);

var ocrEngineAddress = builder.Configuration["OcrEngine:Address"]
    ?? throw new InvalidOperationException("OcrEngine:Address is not configured.");

var corsOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>()
    ?? throw new InvalidOperationException("Cors:AllowedOrigins is not configured.");

var corsMethods = builder.Configuration.GetSection("Cors:AllowedMethods").Get<string[]>()
    ?? ["GET", "POST"];

builder.Services.AddApplication();
builder.Services.AddInfrastructure(ocrEngineAddress);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddCors(options =>
{
    options.AddPolicy("DefaultPolicy", policy =>
    {
        policy.WithOrigins(corsOrigins).WithMethods(corsMethods);
    });
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseMiddleware<ValidationExceptionMiddleware>();
app.UseHttpsRedirection();
app.UseCors("DefaultPolicy");
app.MapControllers();

app.Run();
