package com.projet.backend.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

@Configuration
// 🔑 CRITICAL: This annotation enables the broker and provides SimpMessagingTemplate.
@EnableWebSocketMessageBroker 
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    @Override
    public void configureMessageBroker(MessageBrokerRegistry config) {
        // Enables a simple in-memory broker for messages sent to destinations starting with "/topic"
        config.enableSimpleBroker("/topic");
        
        // Designates the prefix for application-specific messages from the client to the server
        config.setApplicationDestinationPrefixes("/app");
    }

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        // Registers the WebSocket endpoint (e.g., ws://localhost:8080/ws)
        registry.addEndpoint("/ws")
                // Configures CORS for the WebSocket handshake (using patterns for the mobile IP)
                .setAllowedOriginPatterns(
                    "http://localhost:5173", 
                    "http://localhost:3000",
                    "http://10.190.52.89:3000",
                    "http://10.215.148.89:3000",
                    "http://10.134.191.89:3000"
                ) 
                .withSockJS(); // Enables SockJS fallback
    }
}