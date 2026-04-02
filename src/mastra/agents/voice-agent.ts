// ============================================
// Chapter 31: Voice - Speech-to-Text and Text-to-Speech
// File: src/mastra/agents/voice-agent.ts
// ============================================
//
// Mastra's Voice system enables speech interactions with agents.
//
// KEY CONCEPTS:
// 1. STT (Speech-to-Text) — Convert audio input to text
// 2. TTS (Text-to-Speech) — Convert agent responses to audio
// 3. STS (Speech-to-Speech) — Real-time bidirectional audio
// 4. CompositeVoice — Mix providers (e.g., OpenAI STT + ElevenLabs TTS)
//
// Voice Providers:
// - OpenAI (Whisper for STT, TTS-1 for TTS)
// - ElevenLabs (high-quality TTS)
// - Deepgram (real-time STT)
// - Google Cloud (STT + TTS)
// - Azure (STT + TTS)
//
// This agent demonstrates the voice configuration pattern.
// In production, you'd connect to audio streams from the web UI.

import { Agent } from "@mastra/core/agent";

/**
 * Voice-enabled Content Agent
 *
 * This agent can process voice input and generate voice output.
 * Voice providers are configured via the `voice` property.
 *
 * Architecture:
 * ```
 * User speaks → STT → Text → Agent.generate() → Text → TTS → Audio output
 * ```
 *
 * NOTE: Voice providers require separate packages:
 * - @mastra/voice-openai (OpenAI Whisper + TTS)
 * - @mastra/voice-elevenlabs (ElevenLabs TTS)
 * - @mastra/voice-deepgram (Deepgram STT)
 *
 * For this chapter, we demonstrate the configuration pattern.
 * Install the voice package for your provider to enable.
 */
export const voiceContentAgent = new Agent({
  id: "voice-content-agent",
  name: "Voice Content Agent",

  instructions: `You are a social media content consultant who communicates via voice.

When responding to voice input:
- Keep responses concise (2-3 sentences) — voice output should be natural
- Use conversational language — avoid bullet points and formatting
- Speak in a warm, energetic tone matching the FitPro brand voice
- If the user asks to create content, dictate it naturally
- Pause between sections to allow for natural speech flow

Remember: Your responses will be spoken aloud, not read. Write for the ear, not the eye.`,

  model: "ollama-cloud/cogito-2.1:671b",

  // Voice configuration pattern (requires voice provider package):
  //
  // voice: new CompositeVoice({
  //   listenProvider: new OpenAIVoice(),    // STT
  //   speakProvider: new ElevenLabsVoice(), // TTS
  // }),
  //
  // Usage:
  // const audioStream = await agent.voice.speak("Hello world");
  // const text = await agent.voice.listen(audioBuffer);
});
