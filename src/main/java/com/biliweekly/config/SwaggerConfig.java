package com.biliweekly.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

/**
 * @author: shayu
 * @date: 2022/11/20
 * @ClassName: yupao-backend01
 * @Description: 自定义 Knife4j 接口文档的配置
 */
@Configuration
//@Profile({"dev", "test"})
public class SwaggerConfig {

    @Bean
    public OpenAPI customOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("bilibili每周必看")
                        .description("bilibili每周必看接口文档")
                        .termsOfService("后续补充")
                        .contact(new Contact()
                                .name("fang")
                                .url("后续补充")
                                .email("后续补充"))
                        .version("1.0"));
    }
}
