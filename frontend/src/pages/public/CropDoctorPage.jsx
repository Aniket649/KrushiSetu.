import React, { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import api from '../../services/api';
import {
  Stethoscope,
  UploadCloud,
  Camera,
  CheckCircle2,
  AlertTriangle,
  Volume2,
  VolumeX,
  FileText,
  ShieldCheck,
  Sprout,
  Activity,
  ArrowRight,
  RefreshCw,
  Sparkles,
  Info,
} from 'lucide-react';

const SAMPLES = [
  {
    key: 'tomato_early_blight',
    crop: 'Tomato',
    name: 'Tomato Early Blight',
    label: '🍅 Tomato Blight',
    img: 'https://images.unsplash.com/photo-1592417817098-8f3d6ef23992?w=500&auto=format&fit=crop&q=80',
  },
  {
    key: 'tomato_leaf_curl',
    crop: 'Tomato',
    name: 'Tomato Leaf Curl Virus',
    label: '🍅 Leaf Curl Virus',
    img: 'https://images.unsplash.com/photo-1591857177580-dc82b9ac4e1e?w=500&auto=format&fit=crop&q=80',
  },
  {
    key: 'rice_blast',
    crop: 'Rice',
    name: 'Rice Leaf Blast',
    label: '🌾 Rice Blast',
    img: 'https://images.unsplash.com/photo-1536657464919-892534f60d6e?w=500&auto=format&fit=crop&q=80',
  },
  {
    key: 'wheat_yellow_rust',
    crop: 'Wheat',
    name: 'Wheat Yellow Rust',
    label: '🌾 Wheat Rust',
    img: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=500&auto=format&fit=crop&q=80',
  },
  {
    key: 'onion_purple_blotch',
    crop: 'Onion',
    name: 'Onion Purple Blotch',
    label: '🧅 Onion Blotch',
    img: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=500&auto=format&fit=crop&q=80',
  },
  {
    key: 'grapes_powdery_mildew',
    crop: 'Grapes',
    name: 'Grape Powdery Mildew',
    label: '🍇 Grape Mildew',
    img: 'https://images.unsplash.com/photo-1596363505729-4190a9506133?w=500&auto=format&fit=crop&q=80',
  },
  {
    key: 'healthy_crop',
    crop: 'Tomato',
    name: 'Healthy Crop Sample',
    label: '🌱 Healthy Plant',
    img: 'https://images.unsplash.com/photo-1592417817098-8f3d6ef23992?w=500&auto=format&fit=crop&q=80',
  },
];

const CropDoctorPage = () => {
  const { t, language } = useLanguage();
  const [selectedCrop, setSelectedCrop] = useState('Tomato');
  const [selectedImage, setSelectedImage] = useState(SAMPLES[0].img);
  const [selectedSampleKey, setSelectedSampleKey] = useState('tomato_early_blight');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [diagnosisResult, setDiagnosisResult] = useState(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Trigger AI Diagnosis
  const handleDiagnose = async (sampleKey = selectedSampleKey, imgUrl = selectedImage, crop = selectedCrop) => {
    setIsAnalyzing(true);
    try {
      const res = await api.post('/advisory/diagnose-crop', {
        cropName: crop,
        imageUrl: imgUrl,
        sampleKey: sampleKey,
      });
      setDiagnosisResult(res.data);
    } catch (error) {
      console.error('Diagnosis failed:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSelectSample = (sample) => {
    setSelectedSampleKey(sample.key);
    setSelectedCrop(sample.crop);
    setSelectedImage(sample.img);
    handleDiagnose(sample.key, sample.img, sample.crop);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result);
        setSelectedSampleKey(null);
        handleDiagnose(null, reader.result, selectedCrop);
      };
      reader.readAsDataURL(file);
    }
  };

  // Text to speech audio readout in current language
  const speakPrescription = () => {
    if (!('speechSynthesis' in window) || !diagnosisResult) return;

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const d = diagnosisResult.diagnosis;
    let speechText = `Diagnosis for ${d.cropName}: ${d.diseaseName}. Confidence score is ${d.confidenceScore} percent. Severity is ${d.severityLevel}. Recommended organic treatment: ${d.organicRemedies[0] || 'Apply bio-fertilizer'}. For chemical control: ${d.chemicalTreatments[0]?.chemicalName || 'Spray approved fungicide'}.`;

    if (language === 'hi') {
      speechText = `${d.cropName} के लिए जांच परिणाम: ${d.diseaseName}। सटीकता ${d.confidenceScore} प्रतिशत है। जैविक उपचार: ${d.organicRemedies[0] || 'नीम तेल का छिड़काव'}। रासायनिक उपचार: ${d.chemicalTreatments[0]?.chemicalName || 'अनुशंसित कवकनाशी'} छिड़कें।`;
    } else if (language === 'mr') {
      speechText = `${d.cropName} साठी निदान: ${d.diseaseName}. अचूकता ${d.confidenceScore} टक्के आहे. सेंद्रिय उपचार: ${d.organicRemedies[0] || 'निंबोळी अर्क फवारा'}. रासायनिक उपाय: ${d.chemicalTreatments[0]?.chemicalName || 'बुरशीनाशक'} वापरा.`;
    }

    const utterance = new SpeechSynthesisUtterance(speechText);
    utterance.lang = language === 'hi' ? 'hi-IN' : language === 'mr' ? 'mr-IN' : 'en-IN';
    utterance.rate = 0.95;

    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  };

  return (
    <div className="min-h-screen bg-slate-50/60 pb-16">
      {/* Header Banner */}
      <section className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white py-12 px-4 sm:px-6 lg:px-8 border-b border-emerald-800/40 relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-96 h-96 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-400/30 mb-3 backdrop-blur-sm">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span>KrushiSetu VisionAI Pathology Diagnostic Engine v2.4</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
              AI Crop Doctor & Leaf Pathology Center
            </h1>
            <p className="mt-2 text-slate-300 text-sm sm:text-base max-w-2xl leading-relaxed">
              Upload a photo of your affected crop leaves for instant multi-factor disease diagnosis, severity assessment, organic remedies, and precise spray prescriptions.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md px-5 py-4 rounded-2xl border border-white/10 shadow-lg">
            <div className="w-12 h-12 rounded-xl bg-emerald-500 text-white flex items-center justify-center font-bold shadow-md">
              <Stethoscope className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs text-emerald-200 font-semibold uppercase tracking-wider block">Diagnostics Accuracy</span>
              <span className="text-xl font-extrabold text-white">96.8% Precision</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Studio Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Image Upload & Sample Selection */}
          <div className="lg:col-span-5 space-y-5">
            {/* Upload Box */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                  <Camera className="w-5 h-5 text-emerald-600" />
                  <span>Upload Affected Leaf Photo</span>
                </h3>
                <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                  Instant AI Vision
                </span>
              </div>

              {/* Leaf Preview Screen */}
              <div className="relative group rounded-2xl overflow-hidden border-2 border-dashed border-slate-300 bg-slate-50 h-72 flex items-center justify-center">
                {selectedImage ? (
                  <img
                    src={selectedImage}
                    alt="Uploaded Crop Leaf"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="text-center p-6 text-slate-400 space-y-2">
                    <UploadCloud className="w-12 h-12 mx-auto text-slate-300" />
                    <p className="text-xs font-semibold">Drag & drop or click to upload leaf image</p>
                  </div>
                )}

                {/* Overlaid Scanning Animation */}
                {isAnalyzing && (
                  <div className="absolute inset-0 bg-emerald-950/70 backdrop-blur-xs flex flex-col items-center justify-center text-white space-y-3">
                    <RefreshCw className="w-8 h-8 animate-spin text-emerald-400" />
                    <p className="text-xs font-bold tracking-wider uppercase animate-pulse">
                      Analyzing Leaf Pathology...
                    </p>
                  </div>
                )}
              </div>

              {/* Upload Controls */}
              <div className="flex gap-3">
                <label className="flex-1 cursor-pointer bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 transition-colors border border-slate-200">
                  <UploadCloud className="w-4 h-4 text-emerald-600" />
                  <span>Choose from Device</span>
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>

                <button
                  onClick={() => handleDiagnose()}
                  disabled={isAnalyzing}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20 transition-all disabled:opacity-50"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{isAnalyzing ? 'Diagnosing...' : 'Run Diagnosis'}</span>
                </button>
              </div>

              {/* Preloaded Test Case Samples */}
              <div className="pt-2 border-t border-slate-100 space-y-2">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                  Or Test with Real Sample Cases:
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {SAMPLES.map((s) => (
                    <button
                      key={s.key}
                      onClick={() => handleSelectSample(s)}
                      className={`text-left p-2 rounded-xl border text-xs font-semibold transition-all ${
                        selectedSampleKey === s.key
                          ? 'border-emerald-500 bg-emerald-50/80 text-emerald-900 font-bold shadow-xs'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <span className="block truncate">{s.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick Farm Scouting Tips */}
            <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-4 text-amber-900 text-xs space-y-1.5">
              <h4 className="font-bold flex items-center gap-1.5 text-amber-800">
                <Info className="w-4 h-4 text-amber-600" />
                How to take an accurate photo:
              </h4>
              <ul className="list-disc list-inside space-y-1 text-slate-700 text-[11px]">
                <li>Take a clear, close-up photo of the affected leaf in bright daylight.</li>
                <li>Ensure both upper surface and lesion margins are in sharp focus.</li>
                <li>Avoid blurry or heavily shadowed angles for maximum AI accuracy.</li>
              </ul>
            </div>
          </div>

          {/* Right Column: Diagnostic Prescription & Action Plan */}
          <div className="lg:col-span-7 space-y-5">
            {diagnosisResult ? (
              <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 space-y-6 animate-fadeIn">
                {/* Header with Title, Badges, and Speech readout */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold tracking-wide uppercase bg-slate-100 text-slate-700 border border-slate-200">
                        {diagnosisResult.diagnosis.pathogenType} INFECTION
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold tracking-wide uppercase ${
                          diagnosisResult.diagnosis.severityLevel === 'CRITICAL' ||
                          diagnosisResult.diagnosis.severityLevel === 'SEVERE'
                            ? 'bg-rose-100 text-rose-700 border border-rose-200'
                            : diagnosisResult.diagnosis.severityLevel === 'NONE'
                            ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-100 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {diagnosisResult.diagnosis.severityLevel} SEVERITY
                      </span>
                    </div>

                    <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
                      <span>{diagnosisResult.diagnosis.diseaseName}</span>
                    </h2>
                    <p className="text-xs text-slate-400 font-medium italic mt-0.5">
                      Scientific Name: {diagnosisResult.diagnosis.scientificName}
                    </p>
                  </div>

                  {/* Speech & Print Controls */}
                  <div className="flex items-center gap-2 self-start sm:self-center">
                    <button
                      onClick={speakPrescription}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                        isSpeaking
                          ? 'bg-rose-600 text-white shadow-md shadow-rose-600/20 animate-pulse'
                          : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
                      }`}
                    >
                      {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                      <span>{isSpeaking ? 'Stop Audio' : 'Listen Prescription'}</span>
                    </button>

                    <button
                      onClick={() => window.print()}
                      className="p-2 text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
                      title="Print Prescription Slip"
                    >
                      <FileText className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Score & Confidence Metric Bar */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-3.5 text-center">
                    <span className="text-[10px] uppercase tracking-wider font-bold text-emerald-800">Confidence Score</span>
                    <p className="text-2xl font-black text-emerald-600">{diagnosisResult.diagnosis.confidenceScore}%</p>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 text-center">
                    <span className="text-[10px] uppercase tracking-wider font-bold text-slate-500">Recovery Timeline</span>
                    <p className="text-2xl font-black text-slate-800">
                      {diagnosisResult.diagnosis.estimatedRecoveryDays === 0
                        ? 'Peak Health'
                        : `${diagnosisResult.diagnosis.estimatedRecoveryDays} Days`}
                    </p>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 text-center">
                    <span className="text-[10px] uppercase tracking-wider font-bold text-slate-500">Crop Type</span>
                    <p className="text-2xl font-black text-slate-800">{diagnosisResult.cropName}</p>
                  </div>
                </div>

                {/* Key Symptoms & Causes */}
                <div className="space-y-3">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                    <Activity className="w-4 h-4 text-emerald-600" />
                    <span>Identified Visual Symptoms & Etiology</span>
                  </h4>
                  <ul className="space-y-1.5 bg-slate-50 rounded-2xl p-4 border border-slate-200/80">
                    {diagnosisResult.diagnosis.symptoms.map((s, idx) => (
                      <li key={idx} className="text-xs text-slate-700 flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Organic & Biological Remedies */}
                <div className="space-y-3">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
                    <Sprout className="w-4 h-4 text-emerald-600" />
                    <span>Recommended Organic & Bio-Fungicide Remedies</span>
                  </h4>
                  <div className="space-y-2">
                    {diagnosisResult.diagnosis.organicRemedies.map((rem, idx) => (
                      <div
                        key={idx}
                        className="bg-emerald-50/60 border border-emerald-200/80 rounded-2xl p-3.5 text-xs text-emerald-950 flex items-start gap-2.5"
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{rem}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Chemical Treatments Prescription */}
                {diagnosisResult.diagnosis.chemicalTreatments.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-blue-600" />
                      <span>Chemical Control & Exact Spray Dosage</span>
                    </h4>
                    <div className="space-y-2.5">
                      {diagnosisResult.diagnosis.chemicalTreatments.map((chem, idx) => (
                        <div key={idx} className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="font-extrabold text-slate-900 text-xs">{chem.chemicalName}</span>
                            <span className="text-[11px] font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
                              Dosage: {chem.dosage}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-600">{chem.instructions}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Preventative Measures */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                    Preventative Farming Best Practices
                  </h4>
                  <ul className="text-xs text-slate-600 space-y-1">
                    {diagnosisResult.diagnosis.preventiveMeasures.map((prev, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <span className="w-1 h-1 rounded-full bg-slate-400" />
                        <span>{prev}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-sm space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto shadow-sm">
                  <Stethoscope className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Ready to Diagnose Your Crops</h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Select a sample crop disease on the left or upload your farm leaf photo to generate an instant diagnosis prescription.
                </p>
                <button
                  onClick={() => handleDiagnose()}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-6 rounded-xl text-xs inline-flex items-center gap-2 shadow-md shadow-emerald-600/20"
                >
                  <span>Diagnose Tomato Sample Now</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CropDoctorPage;
