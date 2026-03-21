const API_ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent";

const ROOM_ANALYSIS_PROMPT = `As an expert in interior design and computer vision, analyze the provided room photo.
Core Requirements:
1. Identify all independent walls, ceiling, and floor.
2. For each element, provide a 'polygon' representing its exact visible 2D boundaries to perfectly trace perspective and corners. Output this as an array of [x, y] coordinates. Example: [[100, 200], [500, 220], [500, 800], [100, 750]]. Values MUST be normalized between 0 and 1000.
3. Output ONLY valid JSON in CHINESE.

Template:
{
  "scene_id": "scene_polygon_01",
  "structural_elements": [
    {
      "id": "struct_wall_01",
      "type": "wall",
      "name": "左侧墙面",
      "polygon": [[100, 200], [500, 220], [500, 800], [100, 750]],
      "current_state": { "material": "乳胶漆" }
    }
  ]
}`;

const MATERIAL_ANALYSIS_PROMPT = `As a professional material analysis expert, carefully analyze the provided close-up photo of a material.
Requirements:
1. Generate a precise Chinese name for the material (e.g., 深灰微水泥, 哑光白橡木).
2. In the properties object, include color_desc (in CHINESE) and material (exact material type description in CHINESE).
3. Output ONLY valid JSON.
Template:
{ "name": "Name in Chinese", "properties": { "color_desc": "Color", "material": "Material type" } }`;

function extractJSON(text) {
  // Try to extract JSON from markdown code blocks
  const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (jsonMatch) {
    return jsonMatch[1].trim();
  }
  // If no code block, return the text as-is
  return text.trim();
}

async function callGeminiAPI(apiKey, prompt, base64Data, mimeType) {
  const url = `${API_ENDPOINT}?key=${apiKey}`;
  
  const requestBody = {
    contents: [{
      parts: [
        { text: prompt },
        {
          inline_data: {
            mime_type: mimeType,
            data: base64Data
          }
        }
      ]
    }],
    generationConfig: {
      temperature: 0.4,
      topK: 32,
      topP: 1,
      maxOutputTokens: 4096,
    }
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(requestBody)
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `API request failed with status ${response.status}`);
  }

  const data = await response.json();
  
  if (!data.candidates || !data.candidates[0]?.content?.parts?.[0]?.text) {
    throw new Error('Invalid API response structure');
  }

  const textContent = data.candidates[0].content.parts[0].text;
  const jsonStr = extractJSON(textContent);
  
  try {
    return JSON.parse(jsonStr);
  } catch (e) {
    throw new Error(`Failed to parse JSON response: ${e.message}`);
  }
}

export async function analyzeRoomStructure(apiKey, base64Data, mimeType) {
  if (!apiKey) {
    throw new Error('请先输入 Gemini API Key');
  }
  return callGeminiAPI(apiKey, ROOM_ANALYSIS_PROMPT, base64Data, mimeType);
}

export async function analyzeMaterial(apiKey, base64Data, mimeType) {
  if (!apiKey) {
    throw new Error('请先输入 Gemini API Key');
  }
  return callGeminiAPI(apiKey, MATERIAL_ANALYSIS_PROMPT, base64Data, mimeType);
}
