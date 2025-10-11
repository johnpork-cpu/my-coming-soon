import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { image, transcript, prompt, language } = await request.json();

    // Validate required fields
    if (!image || !transcript || !prompt) {
      return NextResponse.json(
        { error: 'Missing required fields: image, transcript, or prompt' },
        { status: 400 }
      );
    }

    // Get CometAPI token from environment variable
    const cometApiToken = process.env.COMET_API_TOKEN;
    if (!cometApiToken) {
      return NextResponse.json(
        { error: 'CometAPI token not configured' },
        { status: 500 }
      );
    }

    // Language-specific prompts
    const languagePrompts = {
      en: "Please respond in English. ",
      cs: "Prosím odpovězte v češtině. ",
      fr: "Veuillez répondre en français. "
    };

    const languagePrompt = languagePrompts[language as keyof typeof languagePrompts] || languagePrompts.en;

    // Prepare the request to CometAPI
    const cometApiRequest = {
      model: "gpt-4o-mini",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `${languagePrompt}${prompt}\n\nUser transcript: "${transcript}"\n\nLanguage: ${language}`
            },
            {
              type: "image_url",
              image_url: {
                url: image
              }
            }
          ]
        }
      ],
      max_tokens: 1000,
      temperature: 0.7
    };

    // Call CometAPI
    const response = await fetch('https://api.comet.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${cometApiToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(cometApiRequest),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('CometAPI error:', errorData);
      return NextResponse.json(
        { error: 'Failed to process with AI service' },
        { status: 500 }
      );
    }

    const data = await response.json();
    
    // Extract the AI response
    const aiResponse = data.choices?.[0]?.message?.content || 'No response from AI';

    return NextResponse.json({
      response: aiResponse,
      model: data.model,
      usage: data.usage
    });

  } catch (error) {
    console.error('AI processing error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 