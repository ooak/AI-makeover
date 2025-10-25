import { GoogleGenAI, Type, Modality } from "@google/genai";
import type { Product, RoomDimensions } from '../types';

const API_KEY = process.env.API_KEY;

// Validate API key is set and not a placeholder
if (!API_KEY || API_KEY === 'PLACEHOLDER_API_KEY' || API_KEY.trim() === '') {
  throw new Error(
    "Google Gemini API key not configured. " +
    "Please follow these steps:\n" +
    "1. Get a free API key from Google AI Studio: https://aistudio.google.com/app/apikey\n" +
    "2. Create/update .env.local file in the project root\n" +
    "3. Add: GEMINI_API_KEY=your_actual_api_key_here\n" +
    "4. Restart the development server"
  );
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const productSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      name: {
        type: Type.STRING,
        description: "The official name of the furniture or decor item.",
      },
      description: {
        type: Type.STRING,
        description: "A brief, compelling description of the item, highlighting its style.",
      },
      url: {
        type: Type.STRING,
        description: "The direct URL to the product's page on the store's official website.",
      },
      store: {
        type: Type.STRING,
        description: "The name of the retailer (e.g., 'IKEA', 'Amazon', 'Walmart')."
      },
      price: {
        type: Type.STRING,
        description: "The estimated price of the item in USD, formatted as a string (e.g., '$199.99')."
      },
      boundingBox: {
        type: Type.OBJECT,
        description: "Normalized coordinates for the item's location in the image.",
        properties: {
            x_min: { type: Type.NUMBER },
            y_min: { type: Type.NUMBER },
            x_max: { type: Type.NUMBER },
            y_max: { type: Type.NUMBER },
        },
        required: ["x_min", "y_min", "x_max", "y_max"],
      },
      silhouette: {
        type: Type.ARRAY,
        description: "An array of {x, y} points to trace the object's silhouette. Coordinates must be percentages (0-100) relative to the bounding box. Optional.",
        items: {
            type: Type.OBJECT,
            properties: {
                x: { type: Type.NUMBER },
                y: { type: Type.NUMBER },
            },
            required: ["x", "y"],
        }
      }
    },
    required: ["name", "description", "url", "store", "price", "boundingBox"],
  },
};

const dimensionsSchema = {
    type: Type.OBJECT,
    properties: {
        length: { type: Type.NUMBER, description: "Estimated length of the room in feet." },
        width: { type: Type.NUMBER, description: "Estimated width of the room in feet." },
        height: { type: Type.NUMBER, description: "Estimated height of the room in feet." },
    },
    required: ["length", "width", "height"],
};


/**
 * Cleans and parses a JSON string that may be wrapped in markdown code fences.
 */
const parseGeminiJson = <T>(text: string): T | null => {
    try {
        // Find JSON block within markdown fences
        const match = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
        const jsonText = match ? match[1] : text;
        
        if (!jsonText.trim()) {
            return null;
        }

        return JSON.parse(jsonText) as T;
    } catch (e) {
        console.error("Failed to parse JSON response:", e, "\nRaw text:", text);
        return null;
    }
}


export const redesignRoomAndFindProducts = async (
  base64ImageData: string,
  mimeType: string,
  prompt: string
): Promise<{ 
  redesignedImage: string; 
  products: Product[];
  estimatedDimensions: RoomDimensions | null;
}> => {

  // --- Step 1: Redesign the image ---
  const imageGenerationModel = 'gemini-2.5-flash-image';
  
  const imageResponse = await ai.models.generateContent({
    model: imageGenerationModel,
    contents: {
      parts: [
        {
          inlineData: {
            data: base64ImageData,
            mimeType: mimeType,
          },
        },
        {
          text: `Extremely important: Edit this photo of a room. You MUST preserve the exact perspective, camera angle, scale, window placement, door placement, and all structural elements of the original room. Only change the furniture, decor, lighting, and wall/floor coverings to match this style: "${prompt}". The result must be a realistic makeover of the *exact same room*.`,
        },
      ],
    },
    config: {
      responseModalities: [Modality.IMAGE],
    },
  });

  const redesignedImagePart = imageResponse.candidates?.[0]?.content?.parts?.[0];
  if (!redesignedImagePart || !redesignedImagePart.inlineData) {
    throw new Error("Failed to generate a redesigned image.");
  }
  const redesignedBase64 = redesignedImagePart.inlineData.data;
  const redesignedMimeType = redesignedImagePart.inlineData.mimeType;

  // --- Step 2: After getting the image, run analysis calls in parallel ---

  // Estimate Room Dimensions (using original image)
  const dimensionsPromise = ai.models.generateContent({
      model: 'gemini-2.5-pro',
      contents: {
          parts: [
              { inlineData: { data: base64ImageData, mimeType: mimeType } },
              { text: "Analyze this image of a room. Based on common furniture sizes and visual perspective, provide an *estimated* length, width, and height of the room in feet. Respond in a simple JSON format." }
          ]
      },
      config: {
          responseMimeType: "application/json",
          responseSchema: dimensionsSchema,
      }
  }).catch(e => {
      console.error("Could not estimate dimensions:", e);
      return null; // Don't block the redesign if this fails
  });

  // Identify products from the new image
  const productPromise = ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: {
      parts: [
        {
          inlineData: {
            data: redesignedBase64,
            mimeType: redesignedMimeType,
          },
        },
        {
          text: "Analyze this redesigned room image. Identify ALL major new or replaced furniture and decor items. For each item: 1. Find a real, similar product available for purchase from IKEA, Amazon, or Walmart. 2. **EXTREMELY IMPORTANT**: You must verify that the URL is a valid, working link to an in-stock product page. Do NOT use shortened URLs (e.g., bit.ly). The link must be the full, direct URL. Broken or fake links are unacceptable. 3. Provide the item's name, store, an estimated price in USD, and the verified URL. 4. Provide a rectangular, normalized bounding box (`x_min`, `y_min`, `x_max`, `y_max` from 0.0 to 1.0) for each item's location. 5. **For a more precise highlight, also provide a `silhouette`**. This should be an array of {x, y} coordinate points that trace the visible outline of the object. The coordinates MUST be percentages from 0 to 100, relative to the item's bounding box (e.g., center is {x: 50, y: 50}). Provide enough points to create a reasonably detailed shape. If the shape is too complex or obscured, you may omit this field. Respond with a JSON array.",
        },
      ],
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: productSchema,
    },
  }).catch(e => {
    console.error("Could not identify products:", e);
    return null; // Also don't block if this fails
  });
  
  // --- Step 3: Await and process all analysis results ---
  const [dimensionsResult, productResult] = await Promise.all([dimensionsPromise, productPromise]);
  
  const products = productResult ? parseGeminiJson<Product[]>(productResult.text) : [];
  const estimatedDimensions = dimensionsResult ? parseGeminiJson<RoomDimensions>(dimensionsResult.text) : null;
  
  return {
    redesignedImage: `data:${redesignedMimeType};base64,${redesignedBase64}`,
    products: products || [],
    estimatedDimensions,
  };
};