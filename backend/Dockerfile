FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src
COPY global.json ./
COPY src/PetSpa.Domain/PetSpa.Domain.csproj src/PetSpa.Domain/
COPY src/PetSpa.Application/PetSpa.Application.csproj src/PetSpa.Application/
COPY src/PetSpa.Infrastructure/PetSpa.Infrastructure.csproj src/PetSpa.Infrastructure/
COPY src/PetSpa.Api/PetSpa.Api.csproj src/PetSpa.Api/
RUN dotnet restore src/PetSpa.Api/PetSpa.Api.csproj
COPY src/ src/
RUN dotnet publish src/PetSpa.Api/PetSpa.Api.csproj -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS final
WORKDIR /app
COPY --from=build /app/publish .
ENV ASPNETCORE_HTTP_PORTS=10000
EXPOSE 10000
ENTRYPOINT ["dotnet", "PetSpa.Api.dll"]