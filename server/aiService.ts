import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || "sk-dummy-key-for-development-12345" 
});

export interface RoomAnalysis {
  dimensions: string;
  lighting: string;
  existingFurniture: string[];
  roomType: string;
  features: string[];
}

export interface LayoutRequest {
  roomAnalysis: RoomAnalysis;
  stylePreferences: string[];
  budget?: number;
  userPreferences?: string;
}

export interface LayoutSuggestion {
  layoutData: {
    furniture: Array<{
      item: string;
      position: { x: number; y: number };
      size: string;
      description: string;
    }>;
    colorScheme: string[];
    materials: string[];
    lighting: string;
  };
  productRecommendations: Array<{
    category: string;
    description: string;
    priceRange: string;
    priority: number;
  }>;
  moodboardDescription: string;
  estimatedCost: number;
}

export async function analyzeRoomFromImage(imageBase64: string): Promise<RoomAnalysis> {
  try {
    if (process.env.OPENAI_API_KEY === "sk-dummy-key-for-development-12345") {
      // Return mock data for development
      return {
        dimensions: "12x10 ft",
        lighting: "Natural light from east-facing window",
        existingFurniture: ["Basic bed", "Small wardrobe", "Study table"],
        roomType: "Bedroom",
        features: ["Window", "Electrical outlets", "Ceiling fan"]
      };
    }

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `Analyze this room image and provide detailed information about:
1. Estimated dimensions
2. Lighting conditions
3. Existing furniture (if any)
4. Room type
5. Key features (windows, doors, etc.)

Respond with JSON in this format: {
  "dimensions": "width x length description",
  "lighting": "lighting description",
  "existingFurniture": ["item1", "item2"],
  "roomType": "room type",
  "features": ["feature1", "feature2"]
}`
            },
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${imageBase64}`
              }
            }
          ],
        },
      ],
      response_format: { type: "json_object" },
      max_tokens: 500,
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return result as RoomAnalysis;
  } catch (error) {
    console.error("Error analyzing room:", error);
    throw new Error("Failed to analyze room image");
  }
}

export async function generateLayout(request: LayoutRequest): Promise<LayoutSuggestion> {
  try {
    if (process.env.OPENAI_API_KEY === "sk-dummy-key-for-development-12345") {
      // Return mock data for development
      return {
        layoutData: {
          furniture: [
            {
              item: "Modern Platform Bed",
              position: { x: 20, y: 30 },
              size: "Queen",
              description: "Low-profile bed with clean lines, perfect for minimalist aesthetic"
            },
            {
              item: "Floating Nightstands",
              position: { x: 15, y: 45 },
              size: "Small",
              description: "Wall-mounted storage to maintain clean floor lines"
            },
            {
              item: "Accent Chair",
              position: { x: 70, y: 20 },
              size: "Medium",
              description: "Reading corner with comfortable seating"
            }
          ],
          colorScheme: ["Warm White", "Natural Wood", "Soft Gray", "Sage Green"],
          materials: ["Oak wood", "Linen fabrics", "Ceramic", "Natural fiber rugs"],
          lighting: "Layered lighting with pendant lights and table lamps"
        },
        productRecommendations: [
          {
            category: "Seating",
            description: "Modern platform bed and comfortable reading chair",
            priceRange: "₹25,000 - ₹45,000",
            priority: 1
          },
          {
            category: "Storage",
            description: "Floating nightstands and wall-mounted shelving",
            priceRange: "₹8,000 - ₹15,000",
            priority: 2
          },
          {
            category: "Decor",
            description: "Minimalist artwork and natural fiber textiles",
            priceRange: "₹5,000 - ₹12,000",
            priority: 3
          }
        ],
        moodboardDescription: "A serene minimalist bedroom with warm wood tones, clean lines, and natural textures. The space emphasizes functionality while maintaining aesthetic appeal through carefully chosen furniture and a neutral color palette.",
        estimatedCost: 42000
      };
    }

    const prompt = `Create a personalized interior design layout based on these specifications:

Room Analysis:
- Dimensions: ${request.roomAnalysis.dimensions}
- Lighting: ${request.roomAnalysis.lighting}
- Existing Furniture: ${request.roomAnalysis.existingFurniture.join(", ")}
- Room Type: ${request.roomAnalysis.roomType}
- Features: ${request.roomAnalysis.features.join(", ")}

Style Preferences: ${request.stylePreferences.join(", ")}
${request.budget ? `Budget: ₹${request.budget}` : ""}
${request.userPreferences ? `Additional Preferences: ${request.userPreferences}` : ""}

Generate a complete layout design with:
1. Furniture placement (with x,y coordinates as percentages 0-100)
2. Color scheme and materials
3. Product recommendations with Indian pricing
4. Moodboard description

Respond in JSON format matching this structure: {
  "layoutData": {
    "furniture": [{"item": "name", "position": {"x": 20, "y": 30}, "size": "size", "description": "desc"}],
    "colorScheme": ["color1", "color2"],
    "materials": ["material1", "material2"],
    "lighting": "lighting description"
  },
  "productRecommendations": [{"category": "cat", "description": "desc", "priceRange": "₹X - ₹Y", "priority": 1}],
  "moodboardDescription": "detailed description",
  "estimatedCost": 50000
}`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert interior designer specializing in Indian homes and budgets. Create practical, beautiful designs that work within the given constraints."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      max_tokens: 1500,
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return result as LayoutSuggestion;
  } catch (error) {
    console.error("Error generating layout:", error);
    throw new Error("Failed to generate layout");
  }
}

export async function generateMoodboard(layoutSuggestion: LayoutSuggestion): Promise<string> {
  try {
    if (process.env.OPENAI_API_KEY === "sk-dummy-key-for-development-12345") {
      // Return placeholder image URL for development
      return "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600";
    }

    const response = await openai.images.generate({
      model: "dall-e-3",
      prompt: `Create a beautiful interior design moodboard showing: ${layoutSuggestion.moodboardDescription}. Style: modern interior design visualization, clean composition, high quality, professional photography aesthetic.`,
      n: 1,
      size: "1024x1024",
      quality: "standard",
    });

    return response.data[0].url || "";
  } catch (error) {
    console.error("Error generating moodboard:", error);
    // Return fallback image URL
    return "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600";
  }
}