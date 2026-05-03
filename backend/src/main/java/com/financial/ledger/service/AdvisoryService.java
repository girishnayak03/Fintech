package com.financial.ledger.service;

import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class AdvisoryService {

    public String generateAdvice(Map<String, Object> userData) {
        // Mocking an LLM based intelligent advisory
        // In a real scenario, this would use Spring AI or directly call OpenAI/Gemini APIs.
        
        StringBuilder advice = new StringBuilder();
        advice.append("Here is your Intelligent Financial Advisory based on your recent data:\n\n");
        
        if (userData.containsKey("portfolioValue")) {
            double value = Double.parseDouble(userData.get("portfolioValue").toString());
            if (value > 10000) {
                advice.append("📈 **Portfolio Insight**: Your portfolio is well-funded. Consider diversifying into index funds or bonds to minimize risk while maintaining steady growth.\n\n");
            } else {
                advice.append("🌱 **Portfolio Insight**: You are building a solid foundation. Continue to dollar-cost average into your preferred assets to grow your wealth over time.\n\n");
            }
        }
        
        if (userData.containsKey("savingsGoals")) {
            advice.append("🎯 **Savings Strategy**: You have active savings goals. Try setting up automated transfers immediately after payday to ensure you pay yourself first.\n\n");
        }

        advice.append("💡 **General Tip**: Keep an eye on your monthly subscription costs. They often creep up unnoticed!");
        
        return advice.toString();
    }

    public String chat(String message) {
        if (message == null || message.trim().isEmpty()) {
            return "Please tell me what you need help with.";
        }
        
        String lower = message.toLowerCase();
        
        if (lower.contains("budget")) {
            return "To manage your budget better, try the 50/30/20 rule: 50% for needs, 30% for wants, and 20% for savings and debt repayment.";
        } else if (lower.contains("invest") || lower.contains("portfolio")) {
            return "For investing, consider diversifying across asset classes like index funds and bonds. Remember, time in the market beats timing the market!";
        } else if (lower.contains("save") || lower.contains("goal")) {
            return "Setting up automated transfers to a high-yield savings account right after payday is the best way to reach your savings goals consistently.";
        } else if (lower.contains("hello") || lower.contains("hi")) {
            return "Hello there! I'm ready to help you with budgeting, saving, and investing. What's on your mind?";
        } else if (lower.contains("debt") || lower.contains("loan")) {
            return "When tackling debt, you might want to look into the Avalanche method (paying highest interest first) or the Snowball method (paying smallest balance first for motivation).";
        } else {
            return "That's an interesting question! While I'm still learning about your specific financial situation, I'm happy to help you explore budgeting, investing, or saving strategies.";
        }
    }
}
