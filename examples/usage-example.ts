/**
 * LLM Cost Tracker - Usage Examples
 * 
 * This file demonstrates how to use the tracked LLM wrapper functions
 * in your application to automatically log costs and usage.
 */

import { trackedAnthropic, trackedOpenAI, trackedGemini, trackedChat } from "@/lib/ai-tracker";

// ============================================================================
// Example 1: Basic Anthropic Usage
// ============================================================================

async function example1_basicAnthropic() {
  console.log("Example 1: Basic Anthropic call");
  
  const response = await trackedAnthropic(
    {
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      messages: [
        { role: "user", content: "What is the capital of France?" }
      ],
    },
    {
      feature: "geography-quiz",
      userId: "user-123",
    }
  );
  
  console.log("Response:", response.content[0].text);
  console.log("Tokens used:", response.usage);
}

// ============================================================================
// Example 2: OpenAI with Feature Tagging
// ============================================================================

async function example2_openaiWithTags() {
  console.log("Example 2: OpenAI with feature tags");
  
  const response = await trackedOpenAI(
    {
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "You are a helpful coding assistant." },
        { role: "user", content: "Write a Python function to calculate fibonacci numbers" }
      ],
      temperature: 0.7,
    },
    {
      feature: "code-generation",
      userId: "developer-456",
      tags: ["python", "algorithms", "education"],
    }
  );
  
  console.log("Response:", response.choices[0].message.content);
  console.log("Tokens used:", response.usage);
}

// ============================================================================
// Example 3: Google Gemini
// ============================================================================

async function example3_gemini() {
  console.log("Example 3: Google Gemini call");
  
  const response = await trackedGemini(
    {
      model: "gemini-1.5-flash",
      prompt: "Explain quantum entanglement in simple terms",
    },
    {
      feature: "science-education",
      tags: ["physics", "quantum"],
    }
  );
  
  console.log("Response:", response.text);
  console.log("Tokens used:", response.usageMetadata);
}

// ============================================================================
// Example 4: Dynamic Provider Selection
// ============================================================================

async function example4_dynamicProvider() {
  console.log("Example 4: Dynamic provider selection");
  
  // Choose provider based on some logic
  const provider = Math.random() > 0.5 ? "anthropic" : "openai";
  
  const params = provider === "anthropic" 
    ? {
        model: "claude-haiku-4-5-20251001",
        max_tokens: 512,
        messages: [{ role: "user", content: "Hello!" }],
      }
    : {
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: "Hello!" }],
      };
  
  const response = await trackedChat(
    provider as "anthropic" | "openai",
    params,
    {
      feature: "greeting",
      tags: ["dynamic-routing"],
    }
  );
  
  console.log(`Used ${provider}:`, response);
}

// ============================================================================
// Example 5: Batch Processing with Cost Tracking
// ============================================================================

async function example5_batchProcessing() {
  console.log("Example 5: Batch processing with cost tracking");
  
  const questions = [
    "What is 2+2?",
    "What is the speed of light?",
    "Who wrote Romeo and Juliet?",
  ];
  
  const results = await Promise.all(
    questions.map((question, index) =>
      trackedOpenAI(
        {
          model: "gpt-4o-mini",
          messages: [{ role: "user", content: question }],
        },
        {
          feature: "batch-qa",
          userId: "batch-user",
          tags: ["batch", `question-${index + 1}`],
        }
      )
    )
  );
  
  results.forEach((result, index) => {
    console.log(`Q${index + 1}:`, questions[index]);
    console.log(`A${index + 1}:`, result.choices[0].message.content);
  });
}

// ============================================================================
// Example 6: User-Specific Tracking
// ============================================================================

async function example6_userTracking(userId: string, userQuery: string) {
  console.log("Example 6: User-specific tracking");
  
  const response = await trackedAnthropic(
    {
      model: "claude-sonnet-4-6",
      max_tokens: 2048,
      messages: [
        { role: "user", content: userQuery }
      ],
    },
    {
      feature: "customer-support",
      userId: userId,
      tags: ["support-ticket", "priority-high"],
    }
  );
  
  console.log(`Response for user ${userId}:`, response.content[0].text);
  
  // Now you can track costs per user in the dashboard!
}

// ============================================================================
// Example 7: Feature-Based Cost Attribution
// ============================================================================

async function example7_featureAttribution() {
  console.log("Example 7: Feature-based cost attribution");
  
  // Different features in your app
  const features = [
    { name: "chat-completion", model: "gpt-4o-mini" },
    { name: "code-review", model: "claude-sonnet-4-6" },
    { name: "summarization", model: "gemini-1.5-flash" },
  ];
  
  for (const feature of features) {
    if (feature.model.startsWith("gpt")) {
      await trackedOpenAI(
        {
          model: feature.model,
          messages: [{ role: "user", content: "Test message" }],
        },
        { feature: feature.name }
      );
    } else if (feature.model.startsWith("claude")) {
      await trackedAnthropic(
        {
          model: feature.model,
          max_tokens: 512,
          messages: [{ role: "user", content: "Test message" }],
        },
        { feature: feature.name }
      );
    } else if (feature.model.startsWith("gemini")) {
      await trackedGemini(
        {
          model: feature.model,
          prompt: "Test message",
        },
        { feature: feature.name }
      );
    }
  }
  
  console.log("Check dashboard to see costs broken down by feature!");
}

// ============================================================================
// Example 8: Error Handling
// ============================================================================

async function example8_errorHandling() {
  console.log("Example 8: Error handling");
  
  try {
    const response = await trackedOpenAI(
      {
        model: "gpt-4o",
        messages: [{ role: "user", content: "Hello!" }],
      },
      {
        feature: "test-feature",
      }
    );
    
    console.log("Success:", response.choices[0].message.content);
  } catch (error) {
    console.error("Error calling LLM:", error);
    // The error is logged but tracking still happens in the background
    // Check your dashboard for failed calls
  }
}

// ============================================================================
// Example 9: Streaming Responses (Advanced)
// ============================================================================

async function example9_streaming() {
  console.log("Example 9: Streaming responses");
  
  // Note: For streaming, you'll need to handle token counting manually
  // The wrapper currently supports non-streaming calls
  
  // For streaming support, you would need to:
  // 1. Call the provider SDK directly with streaming enabled
  // 2. Count tokens as they arrive
  // 3. Manually call insertUsageLog() when complete
  
  console.log("Streaming support requires manual token counting");
  console.log("See documentation for implementation details");
}

// ============================================================================
// Example 10: Cost Monitoring in Production
// ============================================================================

async function example10_productionMonitoring() {
  console.log("Example 10: Production monitoring");
  
  // In production, you might want to add additional metadata
  const environment = process.env.NODE_ENV || "development";
  const version = process.env.APP_VERSION || "1.0.0";
  
  const response = await trackedAnthropic(
    {
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      messages: [{ role: "user", content: "Production query" }],
    },
    {
      feature: "production-api",
      userId: "prod-user-789",
      tags: [environment, version, "api-v2"],
    }
  );
  
  console.log("Production call tracked with environment metadata");
  return response;
}

// ============================================================================
// Run Examples
// ============================================================================

async function runAllExamples() {
  console.log("=".repeat(80));
  console.log("LLM Cost Tracker - Usage Examples");
  console.log("=".repeat(80));
  
  try {
    // Uncomment the examples you want to run
    // Note: These will make real API calls and incur costs!
    
    // await example1_basicAnthropic();
    // await example2_openaiWithTags();
    // await example3_gemini();
    // await example4_dynamicProvider();
    // await example5_batchProcessing();
    // await example6_userTracking("user-123", "How do I reset my password?");
    // await example7_featureAttribution();
    // await example8_errorHandling();
    // await example9_streaming();
    // await example10_productionMonitoring();
    
    console.log("\n" + "=".repeat(80));
    console.log("Examples completed! Check your dashboard at http://localhost:3000/dashboard");
    console.log("=".repeat(80));
  } catch (error) {
    console.error("Error running examples:", error);
  }
}

// Export for use in other files
export {
  example1_basicAnthropic,
  example2_openaiWithTags,
  example3_gemini,
  example4_dynamicProvider,
  example5_batchProcessing,
  example6_userTracking,
  example7_featureAttribution,
  example8_errorHandling,
  example9_streaming,
  example10_productionMonitoring,
  runAllExamples,
};

// Run if executed directly
if (require.main === module) {
  runAllExamples();
}

// Made with Bob
