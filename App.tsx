
import React, { useState } from 'react';
import { ColoringOptions, Difficulty, ArtisticStyle, ColoringSize, GeneratedImage } from './types';
import { generateColoringPage } from './services/geminiService';
import Button from './components/Button';
import StepCard from './components/StepCard';

const App: React.FC = () => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GeneratedImage | null>(null);
  const [showModel, setShowModel] = useState(false);
  const [options, setOptions] = useState<ColoringOptions>({
    subject: '',
    characters: '',
    setting: '',
    style: ArtisticStyle.CARTOON,
    size: ColoringSize.MEDIUM,
    difficulty: Difficulty.EASY
  });

  const handleGenerate = async () => {
    setLoading(true);
    setShowModel(false);
    try {
      const { coloring, model } = await generateColoringPage(options);
      
      let baseTime = 15;
      if (options.difficulty === Difficulty.MEDIUM) baseTime = 30;
      if (options.difficulty === Difficulty.HARD) baseTime = 60;

      setResult({
        url: coloring,
        modelUrl: model,
        options: { ...options },
        duration: baseTime
      });
      setStep(7);
    } catch (error) {
      alert("Oh mince ! Le pinceau magique a glissé. Réessaie encore !");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setStep(1);
    setResult(null);
    setOptions({
      subject: '',
      characters: '',
      setting: '',
      style: ArtisticStyle.CARTOON,
      size: ColoringSize.MEDIUM,
      difficulty: Difficulty.EASY
    });
  };

  const handlePrint = () => {
    if (!result) return;
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>Mon Coloriage Magique - ${options.subject}</title>
            <style>
              @page { size: portrait; margin: 10mm; }
              body { font-family: sans-serif; margin: 0; padding: 0; display: flex; flex-direction: column; align-items: center; }
              .header { text-align: center; margin-bottom: 20px; }
              .container { width: 100%; display: flex; flex-direction: column; gap: 40px; }
              .model-box { border: 2px dashed #ff4d94; padding: 15px; border-radius: 15px; width: 45%; align-self: flex-start; background: #fff5f8; }
              .model-label { font-size: 16px; font-weight: bold; color: #ff4d94; margin-bottom: 8px; }
              .model-img { width: 100%; height: auto; border-radius: 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
              .coloring-box { width: 100%; text-align: center; }
              .coloring-img { width: 100%; height: auto; border: 1px solid #ddd; }
              @media print {
                .no-print { display: none; }
              }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="model-box">
                <div class="model-label">✨ Ton modèle magique :</div>
                <img src="${result.modelUrl}" class="model-img" />
              </div>
              <div class="coloring-box">
                <img src="${result.url}" class="coloring-img" onload="window.print();" />
              </div>
            </div>
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  };

  const inputClass = "w-full p-6 rounded-2xl border-4 border-slate-300 bg-white focus:border-blue-600 outline-none text-2xl shadow-inner text-black font-extrabold placeholder:text-slate-400 transition-all";

  return (
    <div className="min-h-screen pb-12 bg-sky-50">
      <header className="bg-blue-600 py-6 px-4 shadow-lg mb-8">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-4xl drop-shadow-md">🎨</span>
            <h1 className="text-3xl font-bold text-white tracking-tight">Atelier Magique</h1>
          </div>
          <Button variant="outline" onClick={reset} className="text-sm py-2 px-4 shadow-none border-blue-400 bg-white/10 text-white hover:bg-white/20">
            Recommencer 🔄
          </Button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4">
        {!loading && !result && (
          <div className="space-y-6">
            <StepCard title="Que veux-tu dessiner ?" icon="🚀" isActive={step === 1}>
              <p className="text-slate-900 mb-4 font-bold text-lg">Raconte ton idée magique :</p>
              <input type="text" placeholder="Un dinosaure qui fait du skate..." className={inputClass} value={options.subject} onChange={(e) => setOptions({ ...options, subject: e.target.value })} autoFocus />
              <div className="mt-8 flex justify-end"><Button disabled={!options.subject.trim()} onClick={() => setStep(2)}>Suivant ➡️</Button></div>
            </StepCard>

            <StepCard title="Qui sont les héros ?" icon="👫" isActive={step === 2}>
              <p className="text-slate-900 mb-4 font-bold text-lg">Décris tes personnages :</p>
              <input type="text" placeholder="Un petit robot et un chien..." className={inputClass} value={options.characters} onChange={(e) => setOptions({ ...options, characters: e.target.value })} autoFocus />
              <div className="mt-8 flex justify-between"><Button variant="outline" onClick={() => setStep(1)}>⬅️ Retour</Button><Button disabled={!options.characters.trim()} onClick={() => setStep(3)}>Suivant ➡️</Button></div>
            </StepCard>

            <StepCard title="Où sont-ils ?" icon="🌍" isActive={step === 3}>
              <p className="text-slate-900 mb-4 font-bold text-lg">Où se passe l'histoire ?</p>
              <input type="text" placeholder="Sur une planète de glace..." className={inputClass} value={options.setting} onChange={(e) => setOptions({ ...options, setting: e.target.value })} autoFocus />
              <div className="mt-8 flex justify-between"><Button variant="outline" onClick={() => setStep(2)}>⬅️ Retour</Button><Button disabled={!options.setting.trim()} onClick={() => setStep(4)}>Suivant ➡️</Button></div>
            </StepCard>

            <StepCard title="Choisis ton style" icon="🖌️" isActive={step === 4}>
              <div className="grid grid-cols-2 gap-4">
                {Object.values(ArtisticStyle).map((style) => (
                  <button key={style} onClick={() => setOptions({ ...options, style })} className={`p-6 rounded-3xl border-4 transition-all flex flex-col items-center gap-3 ${options.style === style ? 'border-blue-600 bg-blue-100 shadow-md scale-105' : 'border-slate-200 bg-white hover:border-blue-300'}`}>
                    <span className="text-4xl">
                      {style === ArtisticStyle.CARTOON ? "📺" : 
                       style === ArtisticStyle.MANGA ? "🤩" : 
                       style === ArtisticStyle.REALISTIC ? "📸" : 
                       style === ArtisticStyle.DOODLE ? "✏️" : 
                       style === ArtisticStyle.STAINED_GLASS ? "🌈" : "👾"}
                    </span>
                    <span className="font-black text-slate-900">{style}</span>
                  </button>
                ))}
              </div>
              <div className="mt-8 flex justify-between"><Button variant="outline" onClick={() => setStep(3)}>⬅️ Retour</Button><Button onClick={() => setStep(5)}>Suivant ➡️</Button></div>
            </StepCard>

            <StepCard title="Quelle taille ?" icon="📏" isActive={step === 5}>
              <div className="grid grid-cols-1 gap-4">
                {Object.values(ColoringSize).map((size) => (
                  <button key={size} onClick={() => setOptions({ ...options, size })} className={`p-6 rounded-3xl border-4 transition-all flex items-center justify-between ${options.size === size ? 'border-blue-600 bg-blue-100 shadow-md' : 'border-slate-200 bg-white hover:border-blue-300'}`}>
                    <div className="text-left"><div className="font-black text-2xl text-slate-900">{size}</div><div className="text-slate-600 font-bold">{size === ColoringSize.SMALL ? "Un petit carré" : size === ColoringSize.MEDIUM ? "Comme à la télé" : "Un grand poster !"}</div></div>
                    <span className="text-4xl">{size === ColoringSize.SMALL ? "⏹️" : size === ColoringSize.MEDIUM ? "📺" : "🎞️"}</span>
                  </button>
                ))}
              </div>
              <div className="mt-8 flex justify-between"><Button variant="outline" onClick={() => setStep(4)}>⬅️ Retour</Button><Button onClick={() => setStep(6)}>Suivant ➡️</Button></div>
            </StepCard>

            <StepCard title="C'est difficile ?" icon="⭐" isActive={step === 6}>
              <div className="space-y-4">
                {Object.values(Difficulty).map((d) => (
                  <button key={d} onClick={() => setOptions({ ...options, difficulty: d })} className={`w-full p-6 rounded-3xl border-4 transition-all flex items-center justify-between ${options.difficulty === d ? 'border-blue-600 bg-blue-100 shadow-md' : 'border-slate-200 bg-white hover:border-blue-300'}`}>
                    <div className="text-left"><div className="font-black capitalize text-2xl text-slate-900">{d}</div><div className="text-slate-700 font-bold">{d === Difficulty.EASY ? "Gros traits faciles" : d === Difficulty.MEDIUM ? "Quelques détails" : "Plein de détails !"}</div></div>
                    <div className="text-4xl">{d === Difficulty.EASY ? "👶" : d === Difficulty.MEDIUM ? "🧒" : "🎨"}</div>
                  </button>
                ))}
              </div>
              <div className="mt-8 flex justify-between"><Button variant="outline" onClick={() => setStep(5)}>⬅️ Retour</Button><Button variant="accent" onClick={handleGenerate} className="px-10">Agiter le crayon magique ! ✨</Button></div>
            </StepCard>
          </div>
        )}

        {loading && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="text-9xl mb-8 animate-bounce">✨</div>
            <h2 className="text-4xl font-black text-blue-900 drop-shadow-sm">Préparation magique...</h2>
            <p className="text-slate-800 mt-6 text-xl font-bold">Le crayon enchanté prépare ton dessin ET tes couleurs ! 🖍️</p>
          </div>
        )}

        {result && !loading && (
          <div className="space-y-6 animate-in zoom-in duration-500">
            <div className="relative group">
              <div className="bg-white p-6 rounded-[2rem] shadow-2xl border-4 border-white overflow-hidden">
                 <img src={showModel ? result.modelUrl : result.url} alt="Mon dessin" className="w-full h-auto rounded-xl border border-slate-100 transition-opacity duration-300" />
              </div>
              
              <button 
                onClick={() => setShowModel(!showModel)}
                className={`absolute -top-4 -right-4 p-4 rounded-2xl font-black text-white shadow-xl transition-all hover:scale-110 active:scale-95 flex items-center gap-2 ${showModel ? 'bg-blue-600' : 'bg-rose-500'}`}
              >
                {showModel ? '🎨 Voir mon coloriage' : '✨ Voir le modèle magique'}
              </button>
            </div>
            
            <div className="bg-white p-6 rounded-3xl border-4 border-indigo-100 flex flex-col gap-4 shadow-lg text-center">
              <div>
                <h3 className="font-black text-indigo-950 text-2xl">Ton œuvre est prête ! 👏</h3>
                <p className="text-indigo-800 font-bold">Tu vas t'amuser pendant environ {result.duration} minutes !</p>
              </div>
              <p className="text-slate-700 font-bold">💡 Clique sur le bouton rose pour voir comment ton crayon magique a imaginé les couleurs !</p>
            </div>

            <div className="flex flex-col gap-4 pb-12">
              <Button variant="primary" onClick={handlePrint} className="w-full flex items-center justify-center gap-3 py-5 text-2xl">Tout Imprimer 🖨️</Button>
              <Button variant="outline" onClick={reset} className="w-full border-slate-300 bg-white text-slate-900 font-black">Un autre dessin magique ? 🎨</Button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
