
package com.biliweekly;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.scheduling.annotation.EnableScheduling;

import com.biliweekly.config.WeeklyImportQueueProperties;

@SpringBootApplication
@EnableScheduling
@EnableConfigurationProperties(WeeklyImportQueueProperties.class)
public class BiliWeeklyApplication {

 public static void main(String[] args){
  SpringApplication.run(BiliWeeklyApplication.class,args);
 }

}
