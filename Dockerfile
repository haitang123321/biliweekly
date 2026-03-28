
FROM maven:3.9-eclipse-temurin-17
WORKDIR /app
COPY . .
RUN mvn package -DskipTests
CMD ["java","-jar","target/biliweekly-0.0.1.jar"]
