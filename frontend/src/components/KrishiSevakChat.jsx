import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bot,
  Send,
  RotateCcw,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  FileText,
  Gavel,
  Truck,
  Sprout,
  Globe,
  HelpCircle,
  Info,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

const SUGGESTED_QUESTIONS_EN = [
  'How do I sell my crops on KrushiSetu?',
  'Help me create a produce listing.',
  'How should I prepare my crop listing?',
  'How do I compare buyer offers?',
  'Where can I find my orders?',
  'Give me general guidance about a crop problem.',
];

const SUGGESTED_QUESTIONS_MR = [
  'कृषीसेतूवर शेतीमाल कसा विकावा?',
  'नवीन पीक विक्री नोंदणी कशी करावी?',
  'खरेदीदारांच्या बोलींची तुलना कशी करावी?',
  'माझ्या ऑर्डर्स कुठे पाहू?',
  'पिकांवरील कीड व रोगांबद्दल मार्गदर्शन करा.',
  'लासलगाव व नाशिकचे आजचे बाजारभाव काय आहेत?',
];

const WELCOME_MESSAGE_EN =
  'Namaskar! I am KrishiSevak, your farming companion. I can help you explore crops on KrushiSetu, prepare produce listings, understand general farming practices, and find available marketplace information. How can I help you today?';

const WELCOME_MESSAGE_MR =
  'नमस्कार! मी कृषीसेवक आहे, आपला शेती सखा. मी आपल्याला कृषीसेतूवर शेतीमाल शोधणे, नवीन पीक विक्री नोंदणी तयार करणे, खरेदीदारांच्या बोलींची तुलना करणे, ऑर्डर्स तपासणे आणि सामान्य शेतीविषयक माहिती मिळवण्यात मदत करू शकतो. आज मी आपल्याला कशी मदत करू?';

const KrishiSevakChat = ({ isFullPage = false }) => {
  const { user, isAuthenticated } = useAuth();
  const { language: globalLanguage } = useLanguage();
  const navigate = useNavigate();

  // Assistant language state (supports English 'en' and Marathi 'mr')
  const [chatLang, setChatLang] = useState(globalLanguage === 'mr' ? 'mr' : 'en');
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'assistant',
      text: chatLang === 'mr' ? WELCOME_MESSAGE_MR : WELCOME_MESSAGE_EN,
      suggestedActions: [],
      timestamp: new Date(),
    },
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [lastFailedMessage, setLastFailedMessage] = useState(null);
  const messagesEndRef = useRef(null);

  // Sync with global language on mount or change if user hasn't typed yet
  useEffect(() => {
    if (messages.length === 1 && messages[0].id === 'welcome') {
      const nextLang = globalLanguage === 'mr' ? 'mr' : 'en';
      setChatLang(nextLang);
      setMessages([
        {
          id: 'welcome',
          sender: 'assistant',
          text: nextLang === 'mr' ? WELCOME_MESSAGE_MR : WELCOME_MESSAGE_EN,
          suggestedActions: [],
          timestamp: new Date(),
        },
      ]);
    }
  }, [globalLanguage]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const switchLanguage = (lang) => {
    setChatLang(lang);
    if (messages.length === 1 && messages[0].id === 'welcome') {
      setMessages([
        {
          id: 'welcome',
          sender: 'assistant',
          text: lang === 'mr' ? WELCOME_MESSAGE_MR : WELCOME_MESSAGE_EN,
          suggestedActions: [],
          timestamp: new Date(),
        },
      ]);
    }
  };

  const handleSendMessage = async (textToSend) => {
    const text = (textToSend || inputMessage).trim();
    if (!text || isLoading) return;

    setErrorMsg('');
    setLastFailedMessage(null);

    const userMessageId = `user-${Date.now()}`;
    const newMessages = [
      ...messages,
      {
        id: userMessageId,
        sender: 'user',
        text,
        timestamp: new Date(),
      },
    ];

    setMessages(newMessages);
    setInputMessage('');
    setIsLoading(true);

    try {
      const res = await api.post('/assistant/chat', {
        message: text,
        language: chatLang,
      });

      if (res.success && res.data) {
        setMessages((prev) => [
          ...prev,
          {
            id: `assistant-${Date.now()}`,
            sender: 'assistant',
            text: res.data.reply || res.data.response || 'I am here to assist your farm trade.',
            suggestedActions: res.data.suggestedActions || [],
            draftListing: res.data.draftListing || null,
            calculationBreakdown: res.data.calculationBreakdown || null,
            provider: res.data.provider,
            timestamp: new Date(),
          },
        ]);
      } else {
        throw new Error(res.message || 'Unable to receive response from KrishiSevak.');
      }
    } catch (err) {
      console.error('KrishiSevak assistant request error:', err);
      setErrorMsg(
        chatLang === 'mr'
          ? 'कृषीसेवकाकडून उत्तर मिळवण्यात अडचण आली. कृपया पुन्हा प्रयत्न करा.'
          : 'Could not connect with KrishiSevak. Please check your connection and try again.'
      );
      setLastFailedMessage(text);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRetry = () => {
    if (lastFailedMessage) {
      handleSendMessage(lastFailedMessage);
    }
  };

  const handleActionClick = (action) => {
    if (action.query) {
      handleSendMessage(action.query);
    } else if (action.link) {
      navigate(action.link, { state: action.state || null });
    }
  };

  const suggestedQuestions = chatLang === 'mr' ? SUGGESTED_QUESTIONS_MR : SUGGESTED_QUESTIONS_EN;

  return (
    <div className={`flex flex-col bg-white ${isFullPage ? 'h-[780px] rounded-3xl border border-stone-200 shadow-sm' : 'h-full'}`}>
      {/* Header with KrishiSevak Identity */}
      <div className="bg-[#0F3A22] text-white p-4 sm:p-5 rounded-t-3xl flex items-center justify-between gap-3 border-b border-emerald-900">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-emerald-600/90 border border-emerald-400/40 flex items-center justify-center text-white shadow-md">
            <Bot className="w-6 h-6 text-emerald-100" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-extrabold text-base tracking-tight text-white">
                KrishiSevak <span className="text-emerald-300 font-semibold text-xs">(कृषीसेवक)</span>
              </h2>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </div>
            <p className="text-[11px] text-stone-200">
              {chatLang === 'mr' ? 'आपला कृषी सखा • शेती व बाजारपेठ मार्गदर्शक' : 'Your Farming Companion • Agricultural Guide'}
            </p>
          </div>
        </div>

        {/* Language Selector */}
        <div className="flex items-center gap-1 bg-stone-900/60 p-1 rounded-xl border border-emerald-500/20 text-xs font-bold">
          <button
            type="button"
            onClick={() => switchLanguage('en')}
            className={`px-2.5 py-1 rounded-lg transition-all ${
              chatLang === 'en' ? 'bg-emerald-600 text-white shadow-sm' : 'text-stone-300 hover:text-white'
            }`}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => switchLanguage('mr')}
            className={`px-2.5 py-1 rounded-lg transition-all ${
              chatLang === 'mr' ? 'bg-emerald-600 text-white shadow-sm' : 'text-stone-300 hover:text-white'
            }`}
          >
            मराठी
          </button>
        </div>
      </div>

      {/* Engine Status / Safety Banner */}
      <div className="bg-[#FAF7F2] border-b border-stone-200 px-4 py-2 flex items-center justify-between text-[11px] text-stone-600">
        <span className="flex items-center gap-1.5 font-medium">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
          <span>Verified Agricultural & Market Guidance</span>
        </span>
        <span className="text-[10px] text-stone-500">Zero Middleman Trade</span>
      </div>

      {/* Message Stream */}
      <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-4 bg-[#FAFAF7]">
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[85%] sm:max-w-[78%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                m.sender === 'user'
                  ? 'bg-emerald-700 text-white rounded-br-none shadow-sm'
                  : 'bg-white text-slate-800 rounded-bl-none border border-stone-200 shadow-sm space-y-3'
              }`}
            >
              {/* Message text with whitespace preservation */}
              <p className="whitespace-pre-line font-medium">{m.text}</p>

              {/* Draft Produce Listing Card (Requires explicit farmer confirmation before publishing) */}
              {m.draftListing && (
                <div className="mt-3 p-3.5 rounded-xl bg-[#FAF7F2] border border-emerald-300 text-slate-900 space-y-2">
                  <div className="flex items-center gap-1.5 text-emerald-800 font-extrabold text-xs">
                    <FileText className="w-4 h-4 text-emerald-700" />
                    <span>Draft Produce Listing Proposal</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                    <div className="bg-white p-2 rounded-lg border border-stone-200">
                      <span className="text-[10px] text-slate-500 block">Crop</span>
                      <strong className="text-slate-900">{m.draftListing.crop}</strong>
                    </div>
                    <div className="bg-white p-2 rounded-lg border border-stone-200">
                      <span className="text-[10px] text-slate-500 block">Available Lot</span>
                      <strong className="text-slate-900">{m.draftListing.quantity} {m.draftListing.unit}</strong>
                    </div>
                    <div className="bg-white p-2 rounded-lg border border-stone-200">
                      <span className="text-[10px] text-slate-500 block">Expected Price</span>
                      <strong className="text-emerald-800">₹{m.draftListing.expectedPrice}/{m.draftListing.unit}</strong>
                    </div>
                    <div className="bg-white p-2 rounded-lg border border-stone-200">
                      <span className="text-[10px] text-slate-500 block">Reserve Floor</span>
                      <strong className="text-slate-800">₹{m.draftListing.minBidPrice}/{m.draftListing.unit}</strong>
                    </div>
                  </div>
                  <p className="text-[11px] text-stone-500 italic pt-1">
                    {chatLang === 'mr'
                      ? 'नोंद: ही कच्ची माहिती आहे. आपल्या स्पष्ट पुष्टीकरणाशिवाय बाजारात प्रकाशित केली जात नाही.'
                      : 'Notice: Draft only. Will not be published without your explicit confirmation.'}
                  </p>
                </div>
              )}

              {/* FairDeal Calculation Breakdown Card */}
              {m.calculationBreakdown && (
                <div className="mt-3 p-3.5 rounded-xl bg-[#FAF7F2] border border-stone-200 text-slate-900 space-y-2">
                  <div className="flex items-center gap-1.5 text-emerald-800 font-extrabold text-xs">
                    <Gavel className="w-4 h-4 text-emerald-700" />
                    <span>FairDeal Transparent Net Value Formula</span>
                  </div>
                  <p className="font-mono text-xs text-slate-700 bg-white p-2 rounded-lg border border-stone-200">
                    {m.calculationBreakdown.formula}
                  </p>
                  <p className="text-[11px] text-emerald-800 font-bold">
                    ✓ {m.calculationBreakdown.platformFeeLabel}
                  </p>
                </div>
              )}

              {/* Suggested Action Buttons */}
              {m.suggestedActions && m.suggestedActions.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2 border-t border-stone-100">
                  {m.suggestedActions.map((action, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleActionClick(action)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                        action.primary
                          ? 'bg-emerald-700 text-white hover:bg-emerald-800 shadow-sm'
                          : 'bg-stone-100 text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 border border-stone-200'
                      }`}
                    >
                      <span>{action.label}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Loading Indicator */}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white p-3.5 rounded-2xl rounded-bl-none border border-stone-200 shadow-sm flex items-center gap-2 text-xs text-slate-500">
              <div className="w-2 h-2 rounded-full bg-emerald-600 animate-ping" />
              <span>{chatLang === 'mr' ? 'कृषीसेवक विचार करत आहे...' : 'KrishiSevak is analyzing your request...'}</span>
            </div>
          </div>
        )}

        {/* Error Notification with Retry Action */}
        {errorMsg && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
            {lastFailedMessage && (
              <button
                type="button"
                onClick={handleRetry}
                className="px-2.5 py-1 bg-white border border-rose-300 hover:bg-rose-100 text-rose-800 rounded-lg font-bold text-[11px] flex items-center gap-1 transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Retry</span>
              </button>
            )}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Questions Chips (When conversation is fresh) */}
      {messages.length <= 2 && (
        <div className="p-3 bg-[#FAF7F2] border-t border-stone-200 overflow-x-auto scrollbar-none">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
            {chatLang === 'mr' ? 'सुचवलेले प्रश्न:' : 'Suggested Questions:'}
          </p>
          <div className="flex gap-2 flex-wrap sm:flex-nowrap">
            {suggestedQuestions.map((q, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleSendMessage(q)}
                className="text-xs bg-white hover:bg-emerald-50 hover:text-emerald-800 hover:border-emerald-300 text-slate-700 px-3 py-1.5 rounded-xl border border-stone-200 font-medium whitespace-nowrap transition-all shadow-2xs"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="p-3 sm:p-4 bg-white border-t border-stone-200 rounded-b-3xl"
      >
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            disabled={isLoading}
            placeholder={
              chatLang === 'mr'
                ? 'कृषीसेवकाला प्रश्न विचारा (उदा. ५०० किलो कांदा विकायचा आहे)...'
                : 'Ask KrishiSevak (e.g. How to sell 500kg onion at ₹25/kg?)...'
            }
            className="flex-1 px-4 py-3 rounded-xl border border-stone-200 bg-[#FAFAF7] text-xs sm:text-sm text-slate-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white transition-all"
          />

          <button
            type="submit"
            disabled={!inputMessage.trim() || isLoading}
            className="px-4 py-3 bg-[#0F3A22] hover:bg-emerald-700 disabled:opacity-40 text-white rounded-xl font-bold transition-all shadow-sm flex items-center justify-center gap-1.5"
            aria-label="Send query to KrishiSevak"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline text-xs">Send</span>
          </button>
        </div>

        <div className="flex items-center justify-between text-[10px] text-stone-400 mt-2 px-1">
          <span>{inputMessage.length}/1000</span>
          <span>General agricultural information • Consult local KVK for verified field advice</span>
        </div>
      </form>
    </div>
  );
};

export default KrishiSevakChat;
