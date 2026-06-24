package com.biliweekly.config;

import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.DirectExchange;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.rabbit.connection.ConnectionFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
@ConditionalOnProperty(prefix = "bili.weekly.import", name = "mode", havingValue = "rabbit")
public class RabbitMqConfig {

    @Bean
    public Queue weeklyImportQueue(WeeklyImportQueueProperties properties) {
        return new Queue(properties.getQueue(), true);
    }

    @Bean
    public DirectExchange weeklyImportExchange(WeeklyImportQueueProperties properties) {
        return new DirectExchange(properties.getExchange(), true, false);
    }

    @Bean
    public Binding weeklyImportBinding(Queue weeklyImportQueue,
                                       DirectExchange weeklyImportExchange,
                                       WeeklyImportQueueProperties properties) {
        return BindingBuilder.bind(weeklyImportQueue)
                .to(weeklyImportExchange)
                .with(properties.getRoutingKey());
    }

    @Bean
    public MessageConverter jsonMessageConverter() {
        return new Jackson2JsonMessageConverter();
    }

    @Bean
    public RabbitTemplate rabbitTemplate(ConnectionFactory connectionFactory, MessageConverter jsonMessageConverter) {
        RabbitTemplate rabbitTemplate = new RabbitTemplate(connectionFactory);
        rabbitTemplate.setMessageConverter(jsonMessageConverter);
        return rabbitTemplate;
    }

}
