import React from 'react';

interface WelcomeScreenProps {
  onPlay: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onPlay }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full w-full bg-[#f3f3f3] dark:bg-[#121213] px-6 text-center animate-pop">
      <div className="mb-8 p-4 bg-white dark:bg-black rounded-xl shadow-lg transform rotate-3">
        <span className="font-serif-header text-6xl font-bold text-black dark:text-white">F</span>
      </div>
      
      <h1 className="font-serif-header text-5xl mb-4 text-black dark:text-white tracking-tight">Fjalëz</h1>
      
      <p className="text-xl mb-12 font-light text-black dark:text-gray-300 max-w-md leading-relaxed">
        Gjeje fjalën e fshehur në <span className="font-bold">6 përpjekje</span>.<br/>
        Një fjalë e re çdo ditë.
      </p>
      
      <button 
        onClick={onPlay}
        className="w-48 bg-black dark:bg-white text-white dark:text-black rounded-full py-4 text-xl font-bold uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl hover:shadow-2xl"
      >
        Luaj
      </button>
      
      <div className="mt-16 text-sm text-gray-500 dark:text-gray-600 font-serif-header">
        E PREMTE, 24 JANAR
      </div>
    </div>
  );
};