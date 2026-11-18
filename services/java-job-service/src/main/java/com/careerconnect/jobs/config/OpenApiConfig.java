package com.careerconnect.jobs.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

  @Bean
  public OpenAPI jobServiceOpenApi() {
    return new OpenAPI()
        .info(
            new Info()
                .title("CareerConnect Job Service API")
                .description("Jobs, applications, interviews and recruiters")
                .version("0.1.0"));
  }
}
