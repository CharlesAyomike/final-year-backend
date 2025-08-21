import OpenAI from "openai";
import { v2 as cloudinary } from "cloudinary";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY2,
});

async function uploadBase64ToCloudinary(b64) {
  const uploadResult = await cloudinary.uploader.upload(
    `data:image/png;base64,${b64}`,
    { folder: "ai_generated" }
  );

  return uploadResult.secure_url;
}

// gpt-4o-mini for text chat
export const chatMode = async (conversationHistory) => {
  const response = await client.responses.create({
    model: "gpt-4o-mini",
    input: conversationHistory,
  });

  return response.output_text;
};

export const textToImage = async (input) => {
  try {
    const response = await openai.images.generate({
      model: "gpt-image-1",
      prompt: input,
    });

    if (response.data.length > 0) {
      const imageUrl = response.data[0].b64_json;

      const result = await uploadBase64ToCloudinary(imageUrl);

      return { type: "success", message: result };
    }
  } catch (e) {
    return { type: "error", message: e.error.message };
  }
};

export const imagetoText = async (input, image) => {
  try {
    console.log("im here");
    const response = await openai.responses.create({
      model: "gpt-4o-mini",
      input: [
        {
          role: "user",
          content: [
            { type: "input_text", text: input },
            {
              type: "input_image",
              image_url: image,
            },
          ],
        },
      ],
    });

    console.log(response.output_text);
    return { type: "success", message: response.output_text };
  } catch (e) {
    return { type: "error", message: e.error.message };
  }
};
