FROM maven:3.9.9-eclipse-temurin-17 AS build
WORKDIR /app
COPY services/java-job-service/pom.xml ./
COPY services/java-job-service/src ./src
RUN mvn -B -DskipTests package

FROM eclipse-temurin:17-jre-alpine AS runtime
WORKDIR /app
COPY --from=build /app/target/java-job-service-*.jar ./app.jar
RUN addgroup -S app && adduser -S app -G app && chown app:app ./app.jar
USER app
EXPOSE 8081
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
