# Etapa 1: compilación
FROM maven:3.9-eclipse-temurin-17-alpine AS build
WORKDIR /app
COPY backend/pom.xml .
COPY backend/src ./src
RUN mvn -q package -DskipTests

# Etapa 2: ejecución
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app

RUN addgroup -S sishi && adduser -S sishi -G sishi

COPY --from=build --chown=sishi:sishi /app/target/sis-hi.jar app.jar
USER sishi

ENV SPRING_DATASOURCE_URL=jdbc:postgresql://postgres:5432/sishi \
    SPRING_DATASOURCE_USERNAME=sishi \
    SPRING_DATASOURCE_PASSWORD=sishi \
    JAVA_OPTS="-XX:+UseContainerSupport -XX:MaxRAMPercentage=75.0"

EXPOSE 8080
ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar app.jar"]
