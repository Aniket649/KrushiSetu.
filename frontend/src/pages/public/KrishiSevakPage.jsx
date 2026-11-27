import React from 'react';
import { Link } from 'react-router-dom';
import {
  Bot,
  Sparkles,
  Sprout,
  Store,
  Gavel,
  ShieldCheck,
  CheckCircle2,
  HelpCircle,
  FileText,
  MapPin,
  Truck,
  ArrowRight,
} from 'lucide-react';
import KrishiSevakChat from '../../components/KrishiSevakChat';
import { useLanguage } from '../../context/LanguageContext';

const KrishiSevakPage = () => {
  const { language } = useLanguage();
  const isMr = language === 'mr';

  const helpfulTopics = [
    {
      title: isMr ? 'शेतीमाल विक्री व लिलाव' : 'Marketplace & Bidding',
      desc: isMr ? 'पीक कसे विकावे, बोली प्रक्रिया व खरेदीदार तुलना समजून घ्या.' : 'Learn how to list produce, monitor real-time bids, and accept buyers.',
      icon: <Store className="w-5 h-5 text-emerald-700" />,
      query: isMr ? 'कृषीसेतूवर शेतीमाल कसा विकावा?' : 'How do I sell my crops on KrushiSetu?',
    },
    {
      title: isMr ? 'पीक विक्री ड्राफ्ट मदत' : 'Draft Produce Helper',
      desc: isMr ? 'पिकाचे नाव, प्रमाण व अपेक्षित भाव सांगून ड्राफ्ट तयार करा.' : 'Tell KrishiSevak your crop, quantity, and price to prepare a listing draft.',
      icon: <FileText className="w-5 h-5 text-emerald-700" />,
      query: isMr ? 'नवीन पीक विक्री नोंदणी ड्राफ्ट तयार करा' : 'Help me create a produce listing.',
    },
    {
      title: isMr ? 'फेअरडील निव्वळ नफा तुलना' : 'FairDeal Net Proceeds',
      desc: isMr ? 'वाहतूक व पॅकेजिंग वजा जाता प्रत्यक्ष हातात मिळणारे पैसे मोजा.' : 'Calculate transparent net proceeds after freight with 0% platform fee.',
      icon: <Gavel className="w-5 h-5 text-emerald-700" />,
      query: isMr ? 'खरेदीदारांच्या बोलींची तुलना कशी करावी?' : 'How do I compare buyer offers?',
    },
    {
      title: isMr ? 'ऑर्डर्स व ओटीपी डिलिव्हरी' : 'Order Tracking & Delivery',
      desc: isMr ? 'वाहतूक स्थिती, सुरक्षित ओटीपी हँडओव्हर व बँक पेमेंट ट्रॅक करा.' : 'Track logistics dispatches, OTP delivery verification, and bank transfers.',
      icon: <Truck className="w-5 h-5 text-emerald-700" />,
      query: isMr ? 'माझ्या ऑर्डर्स कुठे पाहू?' : 'Where can I find my orders?',
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAFAF7] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Page Header */}
        <div className="bg-gradient-to-r from-[#0F3A22] to-[#164e2e] rounded-3xl p-6 sm:p-8 text-white shadow-lg border border-emerald-950 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-900/80 border border-emerald-400/30 text-emerald-300 text-xs font-bold uppercase tracking-wider">
              <Bot className="w-3.5 h-3.5" />
              <span>{isMr ? 'आपला शेती सखा' : 'Official KrushiSetu Assistant'}</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
              KrishiSevak <span className="text-emerald-300 font-semibold text-lg sm:text-2xl">— {isMr ? 'आपला कृषी सखा' : 'Your Farming Companion'}</span>
            </h1>
            <p className="text-xs sm:text-sm text-stone-200 leading-relaxed">
              {isMr
                ? 'कृषीसेतूवरील शेतीमाल शोधणे, नवीन पीक विक्री नोंदणी तयार करणे, खरेदीदार बोलींची तुलना करणे आणि सामान्य शेतीविषयक माहिती मिळवण्यासाठी कृषीसेवक सदैव सज्ज आहे.'
                : 'Ask questions in English or Marathi about crop listings, fair offer calculations, order tracking, and agricultural practices.'}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <Link
              to="/marketplace"
              className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center justify-center gap-2 border border-white/20 transition-all"
            >
              <Store className="w-4 h-4" />
              <span>{isMr ? 'बाजारपेठ पहा' : 'Explore Marketplace'}</span>
            </Link>
            <Link
              to="/farmer/add-product"
              className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md"
            >
              <Sprout className="w-4 h-4" />
              <span>{isMr ? 'पीक विक्री नोंदणी' : 'List Produce'}</span>
            </Link>
          </div>
        </div>

        {/* Main Grid: Chat Panel & Quick Guides */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Chat Panel (8 cols) */}
          <div className="lg:col-span-8">
            <KrishiSevakChat isFullPage={true} />
          </div>

          {/* Quick Guidance Column (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm space-y-3">
              <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-emerald-700" />
                <span>{isMr ? 'महत्त्वाचे विषय' : 'Common Farming Topics'}</span>
              </h3>
              <p className="text-xs text-slate-500">
                {isMr
                  ? 'खालील विषयांवर क्लिक करून थेट विचारू शकता:'
                  : 'Click any topic to get immediate step-by-step guidance:'}
              </p>

              <div className="space-y-2.5 pt-1">
                {helpfulTopics.map((topic, index) => (
                  <div
                    key={index}
                    className="p-3 rounded-xl bg-[#FAF7F2] border border-stone-200 hover:border-emerald-400 transition-all space-y-1"
                  >
                    <div className="flex items-center gap-2">
                      {topic.icon}
                      <h4 className="font-bold text-xs text-slate-900">{topic.title}</h4>
                    </div>
                    <p className="text-[11px] text-slate-600 leading-relaxed">{topic.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Trust & Safety Assurance */}
            <div className="bg-[#FAF7F2] p-5 rounded-2xl border border-stone-200 space-y-3 text-xs text-slate-700">
              <div className="flex items-center gap-2 text-emerald-800 font-extrabold">
                <ShieldCheck className="w-4 h-4" />
                <span>{isMr ? 'कृषीसेतू सुरक्षा व विश्वास' : 'KrushiSetu Trust & Safety'}</span>
              </div>
              <ul className="space-y-1.5 text-[11px] text-slate-600 list-disc list-inside">
                <li>{isMr ? '०% मध्यस्थ कमिशन: शेतकऱ्यास थेट १००% मोबदला' : '0% Brokerage: Farmers retain 100% of fair value'}</li>
                <li>{isMr ? 'डिजिटल एस्क्रो पेमेंट: डिलिव्हरीनंतरच पैसे बँक खात्यात' : 'Digital Escrow: Funds secured before dispatch'}</li>
                <li>{isMr ? 'रासायनिक खत/औषधांसाठी स्थानिक KVK चा सल्ला आवश्यक' : 'Consult your local KVK for verified field chemical dosage'}</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default KrishiSevakPage;
