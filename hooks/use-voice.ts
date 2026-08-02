"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { VoiceState } from "@/types";

interface UseVoiceOptions {
  enabled: boolean;
  ttsEnabled: boolean;
  ttsVoice: string;
  speechRate: number;
  onTranscript: (text: string) => void;
}

export function useVoice({
  enabled,
  ttsEnabled,
  ttsVoice,
  speechRate,
  onTranscript,
}: UseVoiceOptions) {
  const [state, setState] = useState<VoiceState>({
    listening: false,
    speaking: false,
    muted: false,
    handsFree: false,
    voiceId: ttsVoice,
    level: 0,
  });

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);
  const levelIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      synthRef.current = window.speechSynthesis;
    }
  }, []);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    if (levelIntervalRef.current) {
      clearInterval(levelIntervalRef.current);
      levelIntervalRef.current = null;
    }
    setState((s) => ({ ...s, listening: false, level: 0 }));
  }, []);

  const startListening = useCallback(() => {
    if (!enabled) return;
    const SR =
      window.SpeechRecognition || (window as unknown as { webkitSpeechRecognition?: typeof SpeechRecognition }).webkitSpeechRecognition;
    if (!SR) return;

    const recognition = new SR();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event) => {
      let transcript = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      onTranscript(transcript);
    };

    recognition.onend = () => {
      setState((s) => ({ ...s, listening: false, level: 0 }));
      if (levelIntervalRef.current) {
        clearInterval(levelIntervalRef.current);
        levelIntervalRef.current = null;
      }
    };

    recognition.onerror = () => {
      setState((s) => ({ ...s, listening: false, level: 0 }));
    };

    recognitionRef.current = recognition;
    recognition.start();
    setState((s) => ({ ...s, listening: true }));

    // Simulate waveform levels
    levelIntervalRef.current = setInterval(() => {
      setState((s) => ({
        ...s,
        level: s.listening ? 0.3 + Math.random() * 0.7 : 0,
      }));
    }, 100);
  }, [enabled, onTranscript]);

  const toggleListening = useCallback(() => {
    if (state.listening) {
      stopListening();
    } else {
      startListening();
    }
  }, [state.listening, startListening, stopListening]);

  const speak = useCallback(
    (text: string) => {
      if (!ttsEnabled || state.muted || !synthRef.current) return;
      synthRef.current.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = speechRate;
      if (ttsVoice !== "default") {
        const voices = synthRef.current.getVoices();
        const voice = voices.find((v) => v.name === ttsVoice);
        if (voice) utterance.voice = voice;
      }
      utterance.onstart = () => setState((s) => ({ ...s, speaking: true }));
      utterance.onend = () => setState((s) => ({ ...s, speaking: false }));
      utterance.onerror = () => setState((s) => ({ ...s, speaking: false }));
      synthRef.current.speak(utterance);
    },
    [ttsEnabled, state.muted, speechRate, ttsVoice]
  );

  const stopSpeaking = useCallback(() => {
    synthRef.current?.cancel();
    setState((s) => ({ ...s, speaking: false }));
  }, []);

  const toggleMute = useCallback(() => {
    setState((s) => {
      const muted = !s.muted;
      if (muted) synthRef.current?.cancel();
      return { ...s, muted, speaking: muted ? false : s.speaking };
    });
  }, []);

  const toggleHandsFree = useCallback(() => {
    setState((s) => {
      const handsFree = !s.handsFree;
      if (handsFree) {
        startListening();
      } else {
        stopListening();
      }
      return { ...s, handsFree };
    });
  }, [startListening, stopListening]);

  const setVoice = useCallback((voiceId: string) => {
    setState((s) => ({ ...s, voiceId }));
  }, []);

  useEffect(() => {
    return () => {
      stopListening();
      stopSpeaking();
    };
  }, [stopListening, stopSpeaking]);

  return {
    state,
    startListening,
    stopListening,
    toggleListening,
    speak,
    stopSpeaking,
    toggleMute,
    toggleHandsFree,
    setVoice,
  };
}