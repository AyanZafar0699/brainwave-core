import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import "https://deno.land/x/xhr@0.1.0/mod.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { message } = await req.json();
    
    const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY');
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');

    if (!OPENAI_API_KEY || !LOVABLE_API_KEY) {
      throw new Error('API keys not configured');
    }

    console.log('Calling both AI services...');

    // Call OpenAI GPT and Gemini in parallel
    const [gptResponse, geminiResponse] = await Promise.all([
      // OpenAI GPT-5
      fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${OPENAI_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-5-nano-2025-08-07',
          messages: [
            { 
              role: 'system', 
              content: 'You are a helpful AI assistant. Provide clear, accurate, and concise responses.' 
            },
            { role: 'user', content: message }
          ],
          max_completion_tokens: 1000,
        }),
      }),
      // Gemini via Lovable AI
      fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${LOVABLE_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'google/gemini-2.5-flash',
          messages: [
            { 
              role: 'system', 
              content: 'You are a helpful AI assistant. Provide clear, accurate, and concise responses.' 
            },
            { role: 'user', content: message }
          ],
        }),
      })
    ]);

    const gptData = await gptResponse.json();
    const geminiData = await geminiResponse.json();

    console.log('GPT Response:', gptData);
    console.log('Gemini Response:', geminiData);

    // Extract responses
    const gptText = gptData.choices?.[0]?.message?.content || 'No response from GPT';
    const geminiText = geminiData.choices?.[0]?.message?.content || 'No response from Gemini';

    // Aggregate responses with a meta-prompt
    const aggregationPrompt = `You are an AI aggregator. Two different AI models have responded to the query: "${message}"

GPT-5 Response:
${gptText}

Gemini Response:
${geminiText}

Your task: Synthesize the BEST information from both responses into one comprehensive, accurate answer. Combine their strengths, resolve any conflicts intelligently, and provide the most helpful unified response. Be concise but thorough.`;

    const aggregationResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'user', content: aggregationPrompt }
        ],
      }),
    });

    const aggregationData = await aggregationResponse.json();
    const finalResponse = aggregationData.choices?.[0]?.message?.content || 'Unable to aggregate responses';

    return new Response(
      JSON.stringify({ 
        aggregated: finalResponse,
        sources: {
          gpt: gptText,
          gemini: geminiText
        }
      }), 
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Error in ai-aggregator:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }), 
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
