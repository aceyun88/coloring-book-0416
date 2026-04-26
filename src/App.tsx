import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Download, 
  RefreshCw, 
  Palette, 
  Baby, 
  Image as ImageIcon, 
  ArrowRight,
  Printer,
  X,
  CheckCircle2
} from 'lucide-react';
import { generateColoringImage, generateCoverImage } from './lib/gemini';
import { jsPDF } from 'jspdf';
import confetti from 'canvas-confetti';

const CATEGORIES = [
  { id: 'animals', name: '동물', icon: '🐾', examples: ['귀여운 판다', '춤추는 코끼리', '정글 속 사자'] },
  { id: 'space', name: '우주', icon: '🚀', examples: ['우주복을 입은 개아기', '행성 사이의 우주선', '웃는 달님'] },
  { id: 'dinosaurs', name: '공룡', icon: '🦖', examples: ['아기 티라노사우루스', '하늘을 나는 프테라노돈', '목이 긴 브라키오사우루스'] },
  { id: 'nature', name: '자연', icon: '🌻', examples: ['나비와 꽃밭', '비밀의 숲', '무지개와 구름'] },
  { id: 'vehicles', name: '탈것', icon: '🚲', examples: ['하늘을 나는 자동차', '용감한 소방차', '웃는 기차'] }
];

const PRESET_TOPICS = ['우주 공룡', '바닷속 인어공주', '마법 성의 요정', '도시를 지키는 슈퍼히어로', '눈 덮인 궁전의 펭귄'];

export default function App() {
  const [childName, setChildName] = useState('');
  const [topic, setTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [pages, setPages] = useState<string[]>([]);
  const [cover, setCover] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleRandomTopic = () => {
    const randomRect = PRESET_TOPICS[Math.floor(Math.random() * PRESET_TOPICS.length)];
    setTopic(randomRect);
  };

  const handleCategorySelect = (categoryExamples: string[]) => {
    const randomExample = categoryExamples[Math.floor(Math.random() * categoryExamples.length)];
    setTopic(randomExample);
  };

  const generateBook = async () => {
    if (!childName.trim() || !topic.trim()) {
      alert('아이 이름과 주제를 입력해주세요!');
      return;
    }

    setIsGenerating(true);
    setError(null);
    setProgress(10);
    setPages([]);
    setCover(null);

    try {
      // 1. Generate Cover
      setProgress(20);
      const coverImg = await generateCoverImage(childName, topic);
      setCover(coverImg);
      
      // 2. Generate 4 Pages
      const generatedPages: string[] = [];
      for (let i = 0; i < 4; i++) {
        setProgress(30 + (i * 15));
        // Variations of topic for 4 pages
        const variations = [
          topic,
          `${topic} 친구들`,
          `${topic}과 함께하는 모험`,
          `놀고 있는 ${topic}`
        ];
        const pageImg = await generateColoringImage(variations[i]);
        generatedPages.push(pageImg);
      }
      
      setPages(generatedPages);
      setProgress(100);
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#FFD700', '#FF69B4', '#00BFFF', '#7CFC00']
      });
    } catch (err: any) {
      console.error(err);
      setError('이미지 생성 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.');
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadPDF = () => {
    if (!cover || pages.length < 4) return;

    const doc = new jsPDF('p', 'mm', 'a4');
    const width = doc.internal.pageSize.getWidth();
    const height = doc.internal.pageSize.getHeight();

    // 1. Cover Page
    doc.addImage(cover, 'PNG', 0, 0, width, height);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text(`${childName}의 꿈꾸는 색칠공부`, width / 2, 20, { align: 'center' });
    
    // 2. Pages
    pages.forEach((page) => {
      doc.addPage();
      doc.addImage(page, 'PNG', 10, 10, width - 20, width - 20); // Square images centered
      doc.setFontSize(12);
      doc.text(`Designed for ${childName}`, width / 2, height - 10, { align: 'center' });
    });

    doc.save(`${childName}_coloring_book.pdf`);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-yellow-400 selection:text-slate-950 p-4 md:p-8 flex flex-col max-w-[1400px] mx-auto">
      {/* Header Section */}
      <header className="flex flex-col md:flex-row justify-between items-end mb-12 gap-4">
        <div>
          <motion.h1 
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="text-4xl md:text-5xl font-black text-yellow-400 tracking-tighter mb-1"
          >
            아이꿈 컬러링북 공장
            <span className="text-lg font-normal text-slate-500 ml-3">v1.5</span>
          </motion.h1>
          <p className="text-slate-400 text-sm tracking-wide">우리 아이만을 위한 세상에 하나뿐인 맞춤형 컬러링북</p>
        </div>
        <div className="flex gap-6">
          <div className="text-right">
            <span className="block text-[10px] uppercase tracking-[0.3em] text-slate-500 font-bold">Model Engine</span>
            <span className="font-mono text-sm border-b border-yellow-400/30">GEMINI_MULTIMODAL_2.5</span>
          </div>
          <div className="text-right hidden sm:block">
            <span className="block text-[10px] uppercase tracking-[0.3em] text-slate-500 font-bold">Output Format</span>
            <span className="font-mono text-sm border-b border-yellow-400/30">PDF_PRINT_READY</span>
          </div>
        </div>
      </header>

      <main className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-10 min-h-0">
        {/* Sidebar: Control Area */}
        <section className="md:col-span-4 space-y-8">
          <motion.div 
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-20 transition-opacity">
              <Palette className="w-24 h-24 rotate-12" />
            </div>

            <div className="space-y-10 relative z-10">
              <div className="space-y-4">
                <label className="block text-xs font-black text-yellow-500 uppercase tracking-[0.2em]">1. 주인공 이름</label>
                <input 
                  type="text" 
                  value={childName}
                  onChange={(e) => setChildName(e.target.value)}
                  placeholder="예: 김민준"
                  className="w-full bg-slate-950 border-b-2 border-slate-800 p-4 text-xl focus:border-yellow-400 outline-none transition-all rounded-t-xl"
                />
              </div>

              <div className="space-y-4">
                <label className="block text-xs font-black text-yellow-500 uppercase tracking-[0.2em]">2. 어떤 테마로 그릴까요?</label>
                <div className="relative">
                  <textarea 
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="예: 우주복을 입은 아기 호랑이"
                    className="w-full bg-slate-950 border-b-2 border-slate-800 p-4 text-lg h-32 focus:border-yellow-400 outline-none transition-all rounded-t-xl resize-none"
                  />
                  <button 
                    onClick={handleRandomTopic}
                    className="absolute right-4 bottom-4 p-2 bg-slate-900 hover:bg-slate-800 rounded-xl text-slate-400 transition-colors"
                    title="추천 주제 받기"
                  >
                    <RefreshCw className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                <span className="block text-[10px] text-slate-500 uppercase tracking-widest font-bold">빠른 주제 추천</span>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => handleCategorySelect(cat.examples)}
                      className="px-3 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700/50 rounded-full text-xs font-semibold transition-all flex items-center gap-2"
                    >
                      <span>{cat.icon}</span>
                      <span>{cat.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          <button 
            onClick={generateBook}
            disabled={!childName || !topic || isGenerating}
            className="w-full bg-yellow-400 text-slate-950 font-black py-5 rounded-2xl shadow-[0_0_30px_rgba(250,204,21,0.2)] hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:grayscale"
          >
            <Sparkles className="w-6 h-6" />
            <span>컬러링북 생성하기</span>
            <ArrowRight className="w-5 h-5" />
          </button>
          
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl text-red-400 flex items-center gap-3 text-sm">
              <X className="w-5 h-5" />
              <p>{error}</p>
            </div>
          )}
        </section>

        {/* Main: Preview & Progress Area */}
        <section className="md:col-span-8 bg-slate-900 border border-slate-800 rounded-[2.5rem] p-8 md:p-10 flex flex-col relative overflow-hidden min-h-[600px] shadow-2xl">
          <div className="flex justify-between items-center mb-10">
            <h2 className="text-xs font-black tracking-[0.3em] uppercase text-slate-500">
              {cover ? 'Book Preview' : 'Real-time Canvas'}
            </h2>
            {isGenerating && (
              <div className="flex items-center gap-3 text-xs text-yellow-400 font-bold">
                <span className="w-2 h-2 bg-yellow-400 rounded-full animate-ping"></span>
                AI 가 완벽한 굵은 선 그림을 준비 중입니다 ({progress}%)
              </div>
            )}
            {cover && !isGenerating && (
              <div className="flex gap-4">
                <button 
                  onClick={() => { setCover(null); setPages([]); }}
                  className="text-xs font-bold text-slate-400 hover:text-white transition-colors uppercase tracking-widest flex items-center gap-2"
                >
                  <RefreshCw className="w-3 h-3" /> Reset
                </button>
                <button 
                  onClick={downloadPDF}
                  className="px-5 py-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg text-xs font-black uppercase tracking-widest hover:bg-emerald-500 hover:text-white transition-all flex items-center gap-2"
                >
                  <Download className="w-4 h-4" /> Save as PDF
                </button>
              </div>
            )}
          </div>

          <div className="flex-1 grid grid-cols-2 md:grid-cols-3 gap-6">
            {!cover && !isGenerating ? (
              <div className="col-span-full flex flex-col items-center justify-center text-slate-700 opacity-20 py-20 grayscale">
                <Baby className="w-32 h-32 mb-6" />
                <p className="text-xl font-black uppercase tracking-[0.5em]">Waiting for Creation</p>
              </div>
            ) : (
              <>
                {/* Cover Page Slot */}
                <AnimatePresence>
                  {cover && (
                    <motion.div 
                      layout
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="relative border-4 border-yellow-400 rounded-2xl overflow-hidden shadow-2xl shadow-yellow-400/10 aspect-[3/4]"
                    >
                      <img src={cover} alt="Cover" className="w-full h-full object-cover" />
                      <div className="absolute top-2 left-2 bg-yellow-400 text-slate-950 text-[10px] px-2 py-0.5 font-black rounded uppercase tracking-tighter shadow-lg">
                        Cover
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Loading Placeholders for remaining slots if generating */}
                {isGenerating && pages.length < 4 && Array.from({ length: 4 - pages.length }).map((_, i) => (
                  <div key={`loading-${i}`} className="aspect-[3/4] bg-slate-950 rounded-2xl border border-slate-800 flex flex-col p-4">
                    <div className="flex-1 border-2 border-dashed border-slate-900 rounded-xl flex items-center justify-center">
                      <div className="w-8 h-8 border-2 border-slate-800 border-t-yellow-400 rounded-full animate-spin"></div>
                    </div>
                    <div className="mt-4 h-2 bg-slate-900 rounded-full w-2/3 mx-auto"></div>
                  </div>
                ))}

                {/* Generated Pages */}
                {pages.map((page, idx) => (
                  <motion.div 
                    key={idx}
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: idx * 0.1 }}
                    className="group relative aspect-[3/4] bg-white rounded-2xl p-4 shadow-xl border border-slate-200 overflow-hidden"
                  >
                    <div className="h-full w-full border-4 border-slate-950 flex flex-col p-2 grayscale hover:grayscale-0 transition-all cursor-zoom-in">
                      <div className="flex-1 overflow-hidden rounded">
                        <img src={page} alt={`Page ${idx+1}`} className="w-full h-full object-contain" />
                      </div>
                      <div className="mt-2 text-[8px] text-slate-500 font-bold text-center uppercase tracking-widest border-t border-slate-100 pt-2">
                        {idx + 1}. THE {topic.split(' ')[0]} ADVENTURE
                      </div>
                    </div>
                    <div className="absolute -bottom-10 group-hover:bottom-2 left-1/2 -translate-x-1/2 transition-all">
                       <span className="bg-slate-900 text-white text-[8px] px-2 py-1 rounded-full border border-slate-800 shadow-xl font-bold uppercase tracking-widest">Page {idx + 1}</span>
                    </div>
                  </motion.div>
                ))}
              </>
            )}
          </div>

          {/* Footer Area inside Preview */}
          <div className="mt-8 flex justify-between items-center text-[9px] font-black uppercase tracking-widest text-slate-600 border-t border-slate-800 pt-6">
            <div className="flex gap-6">
              <span>Paper: A4 Standard</span>
              <span>Weight: 4.0 Bold</span>
              <span>Layout: Centered</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
              <span>Ready for Print</span>
            </div>
          </div>
        </section>
      </main>

      {/* Outer Footer */}
      <footer className="mt-12 flex justify-between items-center text-[10px] text-slate-600 border-t border-slate-900 pt-6">
        <p className="font-bold tracking-[0.2em] uppercase">Created with Gemini Intelligence • 2026</p>
        <div className="flex gap-4">
          <span className="hover:text-yellow-400 transition-colors cursor-help">Terms</span>
          <span className="hover:text-yellow-400 transition-colors cursor-help">Privacy</span>
          <span className="hover:text-yellow-400 transition-colors cursor-none">Support</span>
        </div>
      </footer>
    </div>
  );
}
