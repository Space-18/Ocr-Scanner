FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS base
WORKDIR /app
EXPOSE 8080
EXPOSE 8081

FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
ARG BUILD_CONFIGURATION=Release
WORKDIR /src

COPY ["src/ApiGateway.Api/ApiGateway.Api.csproj", "src/ApiGateway.Api/"]
COPY ["src/ApiGateway.Application/ApiGateway.Application.csproj", "src/ApiGateway.Application/"]
COPY ["src/ApiGateway.Infrastructure/ApiGateway.Infrastructure.csproj", "src/ApiGateway.Infrastructure/"]
COPY ["src/ApiGateway.Domain/ApiGateway.Domain.csproj", "src/ApiGateway.Domain/"]

RUN dotnet restore "src/ApiGateway.Api/ApiGateway.Api.csproj"

COPY . .

RUN dotnet build "src/ApiGateway.Api/ApiGateway.Api.csproj" -c $BUILD_CONFIGURATION -o /app/build --no-restore

FROM build AS publish
RUN dotnet publish "src/ApiGateway.Api/ApiGateway.Api.csproj" -c $BUILD_CONFIGURATION -o /app/publish /p:UseAppHost=false --no-restore

FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .
ENTRYPOINT ["dotnet", "ApiGateway.Api.dll"]
