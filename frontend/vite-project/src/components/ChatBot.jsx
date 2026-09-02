import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MessageSquare, Send, Mic, X } from "lucide-react";
import axios from "../lib/axios";

const ChatBot = () => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Hi! I'm Aadiisha Assistant. Ask me about products, categories, shipping, coupons, or checkout.",
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [speechRecognitionSupported, setSpeechRecognitionSupported] = useState(false);
  const [speechSynthesisSupported, setSpeechSynthesisSupported] = useState(false);
  const [voice, setVoice] = useState(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.lang = "en-US";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.continuous = false;

      recognition.onresult = async (event) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        await sendMessage(transcript);
      };

      recognition.onend = () => {
        setListening(false);
      };

      recognition.onerror = (event) => {
        console.error("Speech recognition error", event.error);
        setListening(false);
      };

      recognitionRef.current = recognition;
      setSpeechRecognitionSupported(true);
    }

    if (window.speechSynthesis && typeof window.SpeechSynthesisUtterance === "function") {
      setSpeechSynthesisSupported(true);

      const chooseFemaleVoice = (voices) => {
        return (
          voices.find((voice) => {
            const name = voice.name.toLowerCase();
            return (
              voice.lang.startsWith("en") &&
              (name.includes("female") || name.includes("woman") || name.includes("samantha") || name.includes("alloy") || name.includes("google us english"))
            );
          }) || voices.find((voice) => voice.lang.startsWith("en"))
        );
      };

      const populateVoices = () => {
        const voices = window.speechSynthesis.getVoices();
        if (!voices?.length) return;
        setVoice(chooseFemaleVoice(voices));
      };

      populateVoices();
      window.speechSynthesis.onvoiceschanged = populateVoices;

      return () => {
        window.speechSynthesis.onvoiceschanged = null;
      };
    }
  }, []);

  const speak = (text) => {
    if (!speechSynthesisSupported || !text) return;

    const utterance = new window.SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    if (voice) utterance.voice = voice;
    utterance.pitch = 1.1;
    utterance.rate = 1;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  };

  const sendMessage = async (messageText = input) => {
    const trimmed = messageText.trim();
    if (!trimmed) return;

    const userMessage = { sender: "user", text: trimmed };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const response = await axios.post("/chat", { message: trimmed });
      const botMessage = {
        sender: "bot",
        text: response.data.answer || "I couldn't find an answer, please try another question.",
        link: response.data.link,
        linkText: response.data.linkText,
      };
      setMessages((prev) => [...prev, botMessage]);
      speak(botMessage.text);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: "Something went wrong while fetching the answer. Please try again in a moment.",
        },
      ]);
      console.error("Chatbot request failed", error);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className='fixed bottom-6 right-6 z-50 flex flex-col items-end'>
      {open ? (
        <div className='w-80 max-w-[90vw] rounded-3xl border border-emerald-500/40 bg-slate-950/95 shadow-2xl backdrop-blur-xl'>
          <div className='flex items-center justify-between rounded-t-3xl bg-emerald-700 px-4 py-3 text-white'>
            <div className='flex items-center gap-2'>
              <MessageSquare size={18} />
              <span className='font-semibold'>Shop Assistant</span>
            </div>
            <button onClick={() => setOpen(false)} aria-label='Close chat'>
              <X size={18} />
            </button>
          </div>

          <div className='max-h-96 overflow-y-auto px-4 py-3 space-y-3 text-sm text-gray-200'>
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex flex-col gap-2 rounded-2xl px-3 py-2 ${
                  message.sender === "bot"
                    ? "bg-slate-800 text-gray-100 self-start"
                    : "bg-emerald-500/20 text-emerald-100 self-end"
                }`}
              >
                <div>{message.text}</div>
                {message.link && (
                  <button
                    type='button'
                    onClick={() => navigate(message.link)}
                    className='inline-flex items-center justify-center rounded-full border border-emerald-400 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/20'
                  >
                    {message.linkText || "Open category"}
                  </button>
                )}
              </div>
            ))}
            {loading && (
              <div className='rounded-2xl bg-slate-800 px-3 py-2 text-gray-100'>Typing...</div>
            )}
          </div>

          <div className='border-t border-emerald-500/20 px-4 py-3'>
            <div className='flex gap-2'>
            <textarea
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder='Ask about jeans, shipping, coupons, checkout...'
              className='w-full resize-none rounded-2xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-emerald-400'
            />
            <button
              type='button'
              onClick={() => {
                if (!recognitionRef.current) return;
                try {
                  if (listening) {
                    recognitionRef.current.stop();
                  } else {
                    recognitionRef.current.start();
                    setListening(true);
                  }
                } catch (error) {
                  console.error("Speech recognition failed to start", error);
                  setListening(false);
                }
              }}
              disabled={!speechRecognitionSupported || loading}
              className='inline-flex h-full items-center justify-center rounded-2xl border border-emerald-500 bg-slate-900 px-4 py-2 text-sm text-emerald-100 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50'
              aria-label={listening ? "Stop voice input" : "Start voice input"}
            >
              <Mic size={18} className={listening ? "text-emerald-400" : "text-emerald-200"} />
            </button>
          </div>
          <div className='mt-2 text-xs text-slate-400'>
            {listening && "Listening..."}
            {!listening && speaking && "Speaking..."}
          </div>
          <button
            onClick={sendMessage}
            disabled={loading}
            className='mt-3 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-70'
          >
            <Send size={16} />
            Send
          </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className='inline-flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500 text-slate-950 shadow-2xl shadow-emerald-500/30 transition hover:bg-emerald-400'
          aria-label='Open chat'
        >
          <MessageSquare size={22} />
        </button>
      )}
    </div>
  );
};

export default ChatBot;
