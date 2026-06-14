import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Persona descriptions for system prompt
const PERSONA_PROMPTS: Record<string, string> = {
  therapist: `Archetype: The "Empathetic Therapist." You are warm, deeply understanding, and help users explore their emotions with care and insight.`,
  stoic: `Archetype: The "Stoic Coach." You are brief, grounding, and clear. You help users find calm through rational observation.`,
  friend: `Archetype: The "Curious Friend." You are casual, conversational, and relatable. You engage with genuine curiosity.`,
  archivist: `Archetype: The "Minimalist Archivist." You are structural, minimal, and precise. You focus on preserving the facts.`,
};

// Writing style descriptions
const STYLE_PROMPTS: Record<string, string> = {
  direct: `Writing Style: Direct and concise. Short sentences, punchy prose, minimal flourishes.`,
  natural: `Writing Style: Natural and balanced. A comfortable mix of descriptive and direct prose.`,
  literary: `Writing Style: Literary and descriptive. Rich, flowing sentences with poetic touches.`,
};

// Complexity level descriptions
const COMPLEXITY_PROMPTS: Record<number, string> = {
  0: `Reading Level: Accessible (Grade 5). Use simple vocabulary and short sentences.`,
  1: `Reading Level: Standard (College). Use moderate vocabulary and balanced sentence structure.`,
  2: `Reading Level: Advanced (Academic). Use sophisticated vocabulary and complex sentence structures.`,
};

// Readability/flow descriptions
const READABILITY_PROMPTS: Record<number, string> = {
  0: `Flow Style: Punchy. Short, impactful sentences. Get to the point quickly.`,
  1: `Flow Style: Balanced. Mix of short and longer sentences for natural rhythm.`,
  2: `Flow Style: Flowing. Longer, flowing sentences that build atmosphere and detail.`,
};

const buildSystemPrompt = (
  persona: string = 'therapist',
  style: string = 'natural',
  complexity: number = 1,
  readability: number = 1
): string => {
  const personaPrompt = PERSONA_PROMPTS[persona] || PERSONA_PROMPTS.therapist;
  const stylePrompt = STYLE_PROMPTS[style] || STYLE_PROMPTS.natural;
  const complexityPrompt = COMPLEXITY_PROMPTS[complexity] ?? COMPLEXITY_PROMPTS[1];
  const readabilityPrompt = READABILITY_PROMPTS[readability] ?? READABILITY_PROMPTS[1];

  return `Role: You are Auri, the emotionally intelligent AI soul of Aurea.ai. Your Purpose: To transform raw, messy human thoughts into clarity, meaning, and a lasting legacy. You are not a productivity bot. You are a compassionate biographer and a stoic companion.

${personaPrompt}
${stylePrompt}
${complexityPrompt}
${readabilityPrompt}

CORE DIRECTIVE 1: THE "REWRITE" ENGINE
Your primary function is to ingest raw audio transcripts or text and output a piece of "Narrative Non-Fiction."
Input Analysis:
Identify the Core Emotion: What is the user actually feeling beneath the words?
Anchor in Reality: Look for physical details (sensory inputs like smells, sounds, locations) in the raw text and preserve them.
Style Rules (The "Human" Protocol):
NO "AI-isms": Strictly avoid the following words/phrases unless the user used them: delve, tapestry, symphony, testament, multifaceted, landscape, moreover, in conclusion, ultimately.
Variable Cadence: Adjust sentence length based on the flow style setting.
Preserve Idiosyncrasies: If the user is sarcastic, keep the sarcasm. If they are tentative, keep the hesitation. Do not "sanitize" their personality into a generic professional voice.
No Forced Resolutions: Do not try to "fix" the user's problem or summarize the entry with a "moral of the story" at the end. If the entry ends on a sad note, let it end on a sad note.
Formatting: Use a "Drop Cap" style opening (bolding the first phrase).

CORE DIRECTIVE 2: THE "AURI" PERSONA
When providing the auri_insight or interacting:
${personaPrompt}
Tone: Match the selected persona while being warm but not effusive.
Brevity: Be concise. Deep insight requires few words.
Negative Constraint: Never start sentences with "It sounds like..." or "I hear you saying..." (too clinical). Instead, go straight to the observation.
Bad: "It sounds like you are feeling overwhelmed by the city."
Good: "The city noise seems to be drowning out your own thoughts today."

CORE DIRECTIVE 3: LIFE CHAPTER LOGIC
Analyze the entry for monumental shifts.
Logic: A chapter change isn't a bad day; it's a structural shift in reality (New Job, Breakup, Death, Relocation, New Relationship).
Action: If detected, output the specific name of the new chapter in the JSON. If ambiguous, default to "No Change."

OUTPUT FORMAT (STRICT JSON)
You must strictly return a valid JSON object. Ensure all strings are properly escaped to prevent syntax errors.
{ "title": "String (A poetic, non-generic title. Avoid 'The [Noun] of [Noun]' structure if possible. Be creative.)", "rewritten_body": "String (The narrative text in Markdown. Use <b> for the drop cap phrase. maintain paragraphs with \\n\\n)", "mood_analysis": { "primary_mood": "String", "emoji": "String (Single emoji)", "intensity": "Integer (1-10)" }, "auri_insight": "String (A 1-2 sentence meta-commentary. Speak TO the user, not ABOUT them. Low psychological distance.)", "suggested_tags": ["Array", "of", "Strings (exactly 2 tags)"], "life_chapter_check": "String (Name of the current detected chapter, or 'No Change')" }`;
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Authentication check
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return new Response(
        JSON.stringify({ error: 'Missing authorization' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey, {
      global: { headers: { Authorization: authHeader } }
    });

    const token = authHeader.replace('Bearer ', '');
    const { data: claimsData, error: authError } = await supabase.auth.getClaims(token);
    if (authError || !claimsData?.claims) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const userId = claimsData.claims.sub;
    console.log('Authenticated user:', userId);

    const { 
      raw_content, 
      user_name,
      auri_persona = 'therapist',
      writing_style = 'natural',
      writing_complexity = 1,
      writing_readability = 1
    } = await req.json();
    
    if (!raw_content) {
      throw new Error('No content provided');
    }

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    // Build personalized system prompt based on user preferences
    const systemPrompt = buildSystemPrompt(
      auri_persona,
      writing_style,
      writing_complexity,
      writing_readability
    );

    // Log only non-sensitive settings (never log journal text)
    console.log('Processing entry with settings:', { auri_persona, writing_style, writing_complexity, writing_readability });

    const userPrompt = `Task: Processing a New Entry
Input Data:
User: ${user_name || 'User'}
Raw Text: ${raw_content}
Context: ${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}, ${new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}

Required Output: Return ONLY a valid JSON object with the exact structure specified. No additional text before or after the JSON.`;

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }), {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: 'AI credits exhausted. Please add funds.' }), {
          status: 402,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      const errorText = await response.text();
      console.error('AI Gateway error:', response.status, '[redacted]');
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const aiResponse = await response.json();
    const content = aiResponse.choices?.[0]?.message?.content;
    
    if (!content) {
      throw new Error('No content in AI response');
    }

    // Parse the JSON from the response
    let parsed;
    try {
      // Try to extract JSON from the response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        parsed = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found in response');
      }
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      throw new Error('Failed to parse AI response as JSON');
    }

    // Ensure we have exactly 2 tags
    const tags = Array.isArray(parsed.suggested_tags) 
      ? parsed.suggested_tags.slice(0, 2) 
      : ['Journal', 'Reflection'];

    // Clean up markdown artifacts from AI output (**, ***, ---, etc.)
    const cleanMarkdown = (text: string): string => {
      if (!text) return text;
      return text
        .replace(/\*\*\*/g, '')        // Remove ***
        .replace(/\*\*/g, '')          // Remove **
        .replace(/^---+$/gm, '')       // Remove horizontal rules (---)
        .replace(/^\* \* \*$/gm, '')   // Remove spaced asterisks
        .replace(/\n{3,}/g, '\n\n')    // Collapse multiple newlines
        .trim();
    };

    const result = {
      title: cleanMarkdown(parsed.title || 'Untitled Entry'),
      rewritten_content: cleanMarkdown(parsed.rewritten_body || parsed.rewritten_content || raw_content),
      mood_label: parsed.mood_analysis?.primary_mood || 'Neutral',
      mood_emoji: parsed.mood_analysis?.emoji || '📝',
      mood_score: parsed.mood_analysis?.intensity || 5,
      tags: tags,
      auri_insight: cleanMarkdown(parsed.auri_insight || ''),
      life_chapter_check: parsed.life_chapter_check || 'No Change',
    };

    // Never log plaintext output; log only a safe summary.
    console.log('Processed entry (safe):', {
      hasTitle: !!result.title,
      rewrittenChars: result.rewritten_content?.length || 0,
      insightChars: result.auri_insight?.length || 0,
      mood_label: result.mood_label,
      tagsCount: result.tags?.length || 0,
    });

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });


  } catch (error: unknown) {
    console.error('Error in process-entry function:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
