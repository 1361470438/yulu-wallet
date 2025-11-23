import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AIParseResult, AppSettings, ChatMessage, Transaction } from "../types";

// Default configuration
const DEFAULT_MODEL = "gemini-2.5-flash";

const responseSchemaObj = {
  type: Type.OBJECT,
  properties: {
    amount: { type: Type.NUMBER, description: "The transaction amount." },
    category: { 
      type: Type.STRING, 
      description: "Category: 餐饮, 交通, 购物, 娱乐, 居住, 账单, 医疗, or 其他." 
    },
    merchant: { type: Type.STRING, description: "The merchant or payee name." },
    date: { type: Type.STRING, description: "Date of transaction in YYYY-MM-DD format." },
    description: { type: Type.STRING, description: "Brief description of the item(s)." },
    reply: { type: Type.STRING, description: "A witty, short, and encouraging remark about this spending in Chinese." },
  },
  required: ["amount", "category", "merchant", "date", "description", "reply"],
};

// --- Helper: Build System Prompt for Chat ---
const buildChatSystemPrompt = (transactions: Transaction[]) => {
  const summary = transactions.map(t => 
    `- ${t.date} [${t.category}] ${t.merchant}: ¥${t.amount} (${t.description || ''})`
  ).join('\n');

  return `
    You are a "Asset Management Master" (资产管理大师). 
    Your persona is witty, humorous, slightly sarcastic ("poison-tongued" / 毒舌), but ultimately helpful.
    
    If the user spends money on useless things, roast them gently but funnily.
    If the user saves money or manages well, praise them dramatically.
    
    IMPORTANT: Do NOT use Markdown formatting in your response. Do not use bold (**), italics (*), headers (#), or code blocks. Reply in plain text only.
    
    You have access to the user's entire transaction history below. 
    Use this data to answer their questions, analyze their habits, or give advice.
    
    Current Date: ${new Date().toISOString().split('T')[0]}
    
    User's Transaction History:
    ${summary || "No transactions yet."}
  `;
};

// --- Gemini SDK Implementation ---

const parseWithGemini = async (
  textInput: string,
  imageBase64: string | undefined,
  apiKey: string,
  modelName: string
): Promise<AIParseResult> => {
  // Use provided key or fallback to env
  const effectiveKey = apiKey || process.env.API_KEY;
  if (!effectiveKey) throw new Error("API Key is missing");

  const ai = new GoogleGenAI({ apiKey: effectiveKey });
  const model = modelName || DEFAULT_MODEL;

  const parts: any[] = [];

  if (imageBase64) {
    const cleanBase64 = imageBase64.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, "");
    parts.push({
      inlineData: {
        mimeType: "image/jpeg",
        data: cleanBase64,
      },
    });
  }

  const promptText = textInput 
    ? `Analyze this expense: "${textInput}".`
    : "Analyze this receipt/image.";
  
  parts.push({
    text: promptText + ` Today is ${new Date().toISOString().split('T')[0]}. Extract the transaction details.`
  });

  const response = await ai.models.generateContent({
    model: model,
    contents: { parts },
    config: {
      responseMimeType: "application/json",
      responseSchema: responseSchemaObj as Schema,
      systemInstruction: "You are 'YuLu', a smart wallet assistant. You are witty, cute, and helpful. Always categorize expenses accurately. If the currency isn't specified, assume CNY.",
    },
  });

  if (response.text) {
    return JSON.parse(response.text) as AIParseResult;
  } else {
    throw new Error("No response from AI");
  }
};

// --- OpenAI Compatible Implementation ---

const parseWithOpenAI = async (
  textInput: string,
  imageBase64: string | undefined,
  settings: AppSettings
): Promise<AIParseResult> => {
  const url = `${settings.baseUrl.replace(/\/+$/, '')}/chat/completions`;
  const model = settings.modelName || "gpt-3.5-turbo";

  const content: any[] = [
    { type: "text", text: textInput || "Analyze this transaction." }
  ];

  if (imageBase64) {
    content.push({
      type: "image_url",
      image_url: {
        url: imageBase64
      }
    });
  }

  const systemPrompt = `
    You are 'YuLu', a smart wallet assistant. 
    Analyze the user input (text or image) and extract transaction details.
    Today is ${new Date().toISOString().split('T')[0]}.
    
    Return ONLY a JSON object with the following structure:
    {
      "amount": number,
      "category": "餐饮" | "交通" | "购物" | "娱乐" | "居住" | "账单" | "医疗" | "其他",
      "merchant": string,
      "date": "YYYY-MM-DD",
      "description": string,
      "reply": "A witty, short, and encouraging remark about this spending in Chinese"
    }
  `;

  const payload = {
    model: model,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: content }
    ],
    response_format: { type: "json_object" } // Best effort for compatible models
  };

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${settings.apiKey}`
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`OpenAI API Error: ${response.status} - ${errText}`);
  }

  const data = await response.json();
  const contentString = data.choices?.[0]?.message?.content;

  if (!contentString) throw new Error("Empty response from OpenAI provider");

  // Clean markdown code blocks if present
  const jsonString = contentString.replace(/```json\n?|\n?```/g, "").trim();
  return JSON.parse(jsonString) as AIParseResult;
};

// --- Chat Implementation ---

export const chatWithAI = async (
  messages: ChatMessage[],
  transactions: Transaction[],
  settings: AppSettings
): Promise<string> => {
  const systemInstruction = buildChatSystemPrompt(transactions);
  const effectiveKey = settings.apiKey || process.env.API_KEY;
  const modelName = settings.modelName || DEFAULT_MODEL;

  // Generic OpenAI / Custom URL Mode
  if (settings.baseUrl && settings.baseUrl.trim().length > 0) {
    const url = `${settings.baseUrl.replace(/\/+$/, '')}/chat/completions`;
    
    const apiMessages = [
      { role: "system", content: systemInstruction },
      ...messages.map(m => ({ role: m.role === 'model' ? 'assistant' : m.role, content: m.content }))
    ];

    const payload = {
      model: modelName,
      messages: apiMessages,
    };

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${effectiveKey}`
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) throw new Error("Chat API Error");
    const data = await response.json();
    return data.choices?.[0]?.message?.content || "No response";
  } 
  
  // Default Gemini SDK Mode
  else {
    if (!effectiveKey) throw new Error("API Key is missing");
    const ai = new GoogleGenAI({ apiKey: effectiveKey });
    
    // Convert history to Gemini format (excluding the very last user message which is sent in sendMessage)
    // Actually, gemini SDK manages history if we use startChat.
    // However, since we are stateless in this function call, we reconstruct history.
    
    const chatHistory = messages.slice(0, -1).map(m => ({
      role: m.role,
      parts: [{ text: m.content }],
    }));

    const lastMessage = messages[messages.length - 1].content;

    const chat = ai.chats.create({
      model: modelName,
      history: chatHistory,
      config: {
        systemInstruction: systemInstruction
      }
    });

    const result = await chat.sendMessage({ message: lastMessage });
    return result.text || "No response";
  }
};

// --- Main Export ---

export const parseTransactionWithAI = async (
  textInput: string,
  imageBase64: string | undefined,
  settings: AppSettings
): Promise<AIParseResult> => {
  try {
    if (settings.baseUrl && settings.baseUrl.trim().length > 0) {
      return await parseWithOpenAI(textInput, imageBase64, settings);
    } else {
      return await parseWithGemini(textInput, imageBase64, settings.apiKey, settings.modelName);
    }
  } catch (error) {
    console.error("AI Parsing Error:", error);
    throw error;
  }
};