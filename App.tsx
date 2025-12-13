
import React, { useState, useEffect, useRef } from 'react';
import { 
  INITIAL_RESUME, INITIAL_COVER_LETTER, 
  WEB_DEV_RESUME, WEB_DEV_COVER,
  ResumeData, CoverLetterData, TemplateType, DesignSettings 
} from './types';
import DocumentPreview from './components/DocumentPreview';
import { ResumeEditor, CoverLetterEditor } from './components/EditorForms';
import Dashboard from './components/Dashboard';
import { Layout, FileText, Briefcase, ChevronLeft, Download, Save, FileDown, Eye, Edit2, Palette, Type, ZoomIn, Square, Circle, Maximize2, Minimize2 } from 'lucide-react';
import { exportResumeToWord, exportCoverLetterToWord } from './services/wordExportService';

const App: React.FC = () => {
  // --- State ---
  const [view, setView] = useState<'dashboard' | 'editor'>('dashboard');
  const [activeTab, setActiveTab] = useState<'resume' | 'cover-letter'>('resume');
  const [template, setTemplate] = useState<TemplateType>('modern');
  const [showMobilePreview, setShowMobilePreview] = useState(false);
  const [isPreviewFull, setIsPreviewFull] = useState(false);
  const [editorWidth, setEditorWidth] = useState(500); 

  // Design State - Default: Black, Sans, Medium (German Standards)
  const [design, setDesign] = useState<DesignSettings>({
    color: '#000000', 
    font: 'sans',
    size: 'medium',
    photoShape: 'square'
  });

  // Data Loading - Include Defaults if empty
  const [resumes, setResumes] = useState<ResumeData[]>(() => {
    const saved = localStorage.getItem('bm_resumes');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const migrated = parsed.map((r: any) => {
           const customSections = r.customSections || [];
           const defaultOrder = ['summary', 'experience', 'education', ...customSections.map((s: any) => s.id), 'skills', 'languages'];
           return { ...r, customSections, sectionOrder: r.sectionOrder || defaultOrder };
        });
        return migrated.length > 0 ? migrated : [INITIAL_RESUME, WEB_DEV_RESUME];
      } catch (e) { return [INITIAL_RESUME, WEB_DEV_RESUME]; }
    }
    return [INITIAL_RESUME, WEB_DEV_RESUME];
  });
  
  const [coverLetters, setCoverLetters] = useState<CoverLetterData[]>(() => {
    const saved = localStorage.getItem('bm_cover_letters');
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            return parsed.length > 0 ? parsed : [INITIAL_COVER_LETTER, WEB_DEV_COVER];
        } catch (e) { return [INITIAL_COVER_LETTER, WEB_DEV_COVER]; }
    }
    return [INITIAL_COVER_LETTER, WEB_DEV_COVER];
  });

  const [currentResumeId, setCurrentResumeId] = useState<string | null>(null);
  const [currentCoverLetterId, setCurrentCoverLetterId] = useState<string | null>(null);

  const activeResume = resumes.find(r => r.id === currentResumeId) || resumes[0];
  const activeCoverLetter = coverLetters.find(c => c.id === currentCoverLetterId) || coverLetters[0];

  useEffect(() => { localStorage.setItem('bm_resumes', JSON.stringify(resumes)); }, [resumes]);
  useEffect(() => { localStorage.setItem('bm_cover_letters', JSON.stringify(coverLetters)); }, [coverLetters]);

  // --- Handlers ---
  const handleCreateResume = () => {
    const newResume: ResumeData = { ...INITIAL_RESUME, id: Date.now().toString(), title: 'Neuer Lebenslauf', lastModified: Date.now() };
    setResumes([newResume, ...resumes]); setCurrentResumeId(newResume.id); setActiveTab('resume'); setView('editor');
  };

  const handleCreateCoverLetter = () => {
    const newLetter: CoverLetterData = { ...INITIAL_COVER_LETTER, id: Date.now().toString(), title: 'Neues Anschreiben', lastModified: Date.now() };
    setCoverLetters([newLetter, ...coverLetters]); setCurrentCoverLetterId(newLetter.id); setActiveTab('cover-letter'); setView('editor');
  };

  const handleEditResume = (id: string) => { setCurrentResumeId(id); setActiveTab('resume'); setView('editor'); };
  const handleEditCoverLetter = (id: string) => { setCurrentCoverLetterId(id); setActiveTab('cover-letter'); setView('editor'); };
  const handleDeleteResume = (id: string) => { if (confirm('Wirklich löschen?')) setResumes(resumes.filter(r => r.id !== id)); };
  const handleDeleteCoverLetter = (id: string) => { if (confirm('Wirklich löschen?')) setCoverLetters(coverLetters.filter(c => c.id !== id)); };
  const handleDuplicateResume = (r: ResumeData) => setResumes([{...r, id: Date.now().toString(), title: r.title + ' (Kopie)'}, ...resumes]);
  const handleDuplicateCoverLetter = (c: CoverLetterData) => setCoverLetters([{...c, id: Date.now().toString(), title: c.title + ' (Kopie)'}, ...coverLetters]);

  const updateResume = (data: ResumeData) => setResumes(resumes.map(r => r.id === data.id ? {...data, lastModified: Date.now()} : r));
  const updateCoverLetter = (data: CoverLetterData) => setCoverLetters(coverLetters.map(c => c.id === data.id ? {...data, lastModified: Date.now()} : c));

  const handlePhotoUpload = (file: File) => {
      const reader = new FileReader();
      reader.onloadend = () => {
          const result = reader.result as string;
          if (activeTab === 'resume' && activeResume) {
             const updated = { ...activeResume, personalInfo: { ...activeResume.personalInfo, photoUrl: result } };
             updateResume(updated);
          } else if (activeTab === 'cover-letter' && activeCoverLetter) {
             const updated = { ...activeCoverLetter, senderInfo: { ...activeCoverLetter.senderInfo, photoUrl: result } };
             updateCoverLetter(updated);
          }
      };
      reader.readAsDataURL(file);
  };

  const handleDownloadPDF = () => {
    const originalTitle = document.title;
    document.title = (activeTab === 'resume' ? activeResume.title : activeCoverLetter.title).replace(/[^a-z0-9]/gi, '_');
    window.print();
    document.title = originalTitle;
  };

  const handleWordDownload = () => {
    if (activeTab === 'resume' && activeResume) {
        exportResumeToWord(activeResume);
    } else if (activeTab === 'cover-letter' && activeCoverLetter) {
        exportCoverLetterToWord(activeCoverLetter);
    }
  };

  // --- Resizing Logic ---
  const resizingRef = useRef(false);
  const handleMouseDown = (e: React.MouseEvent) => { resizingRef.current = true; document.body.style.cursor = 'col-resize'; };
  const handleMouseMove = (e: MouseEvent) => { if (resizingRef.current) setEditorWidth(Math.max(300, Math.min(window.innerWidth - 300, e.clientX))); };
  const handleMouseUp = () => { resizingRef.current = false; document.body.style.cursor = 'default'; };

  useEffect(() => {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
          window.removeEventListener('mousemove', handleMouseMove);
          window.removeEventListener('mouseup', handleMouseUp);
      }
  }, []);

  // --- Render ---
  if (view === 'dashboard') {
    return (
      <Dashboard resumes={resumes} coverLetters={coverLetters} onCreateResume={handleCreateResume} onCreateCoverLetter={handleCreateCoverLetter} onEditResume={handleEditResume} onEditCoverLetter={handleEditCoverLetter} onDeleteResume={handleDeleteResume} onDeleteCoverLetter={handleDeleteCoverLetter} onDuplicateResume={handleDuplicateResume} onDuplicateCoverLetter={handleDuplicateCoverLetter} onResetData={() => {setResumes([INITIAL_RESUME]); setCoverLetters([INITIAL_COVER_LETTER]);}} onImportData={(d) => { if(d.resumes) setResumes(d.resumes); if(d.coverLetters) setCoverLetters(d.coverLetters); }} />
    );
  }

  const hasData = activeTab === 'resume' ? !!activeResume : !!activeCoverLetter;
  const accentColors = ['#000000', '#0ea5e9', '#1e3a8a', '#10b981', '#ef4444', '#8b5cf6', '#1f2937', '#14b8a6', '#d946ef', '#f59e0b'];

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-gray-100 text-gray-800">
      
      {/* Top Bar - Hidden on Print */}
      <header className={`bg-white border-b border-gray-200 z-20 flex flex-col md:flex-row md:h-16 h-auto no-print ${isPreviewFull ? 'hidden' : 'block'}`}>
        <div className="flex items-center justify-between px-4 h-14 md:h-full border-b md:border-b-0 border-gray-100">
             <div className="flex items-center gap-4">
              <button onClick={() => setView('dashboard')} className="flex items-center gap-1 text-gray-500 hover:text-gray-800 transition text-sm font-medium"><ChevronLeft size={18} /> <span className="hidden sm:inline">Dashboard</span></button>
              <div className="h-6 w-px bg-gray-300 hidden md:block"></div>
              <div className="hidden md:block font-semibold text-gray-700 truncate w-32">{hasData ? (activeTab === 'resume' ? activeResume.title : activeCoverLetter.title) : ''}</div>
            </div>
             <div className="flex bg-gray-100 p-1 rounded-lg ml-4">
              <button onClick={() => { if (!currentResumeId && resumes.length) setCurrentResumeId(resumes[0].id); setActiveTab('resume'); }} className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${activeTab === 'resume' ? 'bg-white shadow-sm text-brand-600' : 'text-gray-500 hover:text-gray-700'}`}>CV</button>
              <button onClick={() => { if (!currentCoverLetterId && coverLetters.length) setCurrentCoverLetterId(coverLetters[0].id); setActiveTab('cover-letter'); }} className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${activeTab === 'cover-letter' ? 'bg-white shadow-sm text-brand-600' : 'text-gray-500 hover:text-gray-700'}`}>Anschreiben</button>
            </div>
        </div>

        {/* Design Tools */}
        <div className="flex-1 overflow-x-auto flex items-center px-4 gap-4 bg-gray-50 md:bg-white no-scrollbar h-14 md:h-full">
            <div className="flex items-center gap-2 min-w-fit"><Layout size={16} className="text-gray-400"/><select value={template} onChange={(e) => setTemplate(e.target.value as TemplateType)} className="bg-transparent text-sm font-medium text-gray-700 focus:outline-none cursor-pointer"><option value="modern">Modern</option><option value="classic">Klassisch</option><option value="minimalist">Minimalistisch</option><option value="professional">Professionell</option><option value="creative">Kreativ</option><option value="executive">Executive</option><option value="elegant">Elegant</option><option value="tech">Tech</option><option value="compact">Kompakt</option><option value="timeline">Timeline</option></select></div>
            <div className="h-6 w-px bg-gray-300 flex-shrink-0"></div>
            <div className="flex items-center gap-2 min-w-fit"><Type size={16} className="text-gray-400"/><select value={design.font} onChange={(e) => setDesign({...design, font: e.target.value as any})} className="bg-transparent text-sm font-medium text-gray-700 focus:outline-none cursor-pointer"><option value="sans">Sans Serif</option><option value="serif">Serif</option><option value="mono">Mono</option><option value="roboto">Roboto</option><option value="lato">Lato</option><option value="opensans">Open Sans</option><option value="robotoslab">Roboto Slab</option></select></div>
            <div className="flex items-center gap-2 min-w-fit"><ZoomIn size={16} className="text-gray-400"/><select value={design.size} onChange={(e) => setDesign({...design, size: e.target.value as any})} className="bg-transparent text-sm font-medium text-gray-700 focus:outline-none cursor-pointer"><option value="xs">XS</option><option value="small">S</option><option value="medium">M</option><option value="large">L</option><option value="xl">XL</option></select></div>
            <div className="h-6 w-px bg-gray-300 flex-shrink-0"></div>
            <div className="flex items-center gap-1 min-w-fit"><button onClick={() => setDesign({...design, photoShape: 'square'})} className={`p-1 rounded ${design.photoShape === 'square' ? 'bg-gray-200' : 'text-gray-400'}`}><Square size={14}/></button><button onClick={() => setDesign({...design, photoShape: 'circle'})} className={`p-1 rounded ${design.photoShape === 'circle' ? 'bg-gray-200' : 'text-gray-400'}`}><Circle size={14}/></button></div>
            
            {/* COLORS + CUSTOM PICKER */}
            <div className="flex items-center gap-1 min-w-fit ml-2">
                {accentColors.map(c => (<button key={c} onClick={() => setDesign({...design, color: c})} className={`w-4 h-4 rounded-full border border-gray-200 ${design.color === c ? 'ring-2 ring-offset-1 ring-gray-400' : ''}`} style={{ backgroundColor: c }} />))}
                <label className="w-5 h-5 ml-1 rounded-full border border-gray-300 bg-white flex items-center justify-center cursor-pointer hover:bg-gray-100 overflow-hidden relative">
                    <Palette size={12} className="text-gray-500 absolute pointer-events-none" />
                    <input type="color" className="opacity-0 w-full h-full cursor-pointer" value={design.color} onChange={(e) => setDesign({...design, color: e.target.value})} />
                </label>
            </div>

            <div className="flex items-center gap-2 ml-auto min-w-fit">
                <button onClick={() => setIsPreviewFull(true)} className="p-2 text-gray-500 hover:text-brand-600" title="Vorschau"><Eye size={20}/></button>
                <button 
                  onClick={handleWordDownload}
                  className="flex items-center gap-2 bg-white border border-gray-300 text-gray-700 px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
                >
                    <FileDown size={16} /> <span className="hidden lg:inline">Word</span>
                </button>
                <button onClick={handleDownloadPDF} className="flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white px-3 py-1.5 rounded-lg text-sm font-medium shadow-sm"><Download size={16} /> <span className="hidden lg:inline">PDF</span></button>
            </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex overflow-hidden relative">
        
        {/* Left Panel: Editor (Resizable) */}
        {!isPreviewFull && (
          <>
            <div style={{ width: editorWidth }} className="bg-white border-r border-gray-200 overflow-y-auto z-10 flex flex-col flex-shrink-0 editor-panel">
              <div className="p-6 pb-24 md:pb-6">
                <div className="mb-6 flex items-center justify-between">
                  <h2 className="text-lg font-bold text-gray-800">{activeTab === 'resume' ? 'Editor: Lebenslauf' : 'Editor: Anschreiben'}</h2>
                  {hasData && <span className="text-xs text-green-600 flex items-center gap-1 font-medium bg-green-50 px-2 py-1 rounded"><Save size={12}/> Gespeichert</span>}
                </div>
                {activeTab === 'resume' ? (activeResume ? <ResumeEditor data={activeResume} onChange={updateResume} /> : null) : (activeCoverLetter ? <CoverLetterEditor data={activeCoverLetter} resumeData={activeResume} onChange={updateCoverLetter} /> : null)}
              </div>
            </div>
            {/* Resizer Handle */}
            <div onMouseDown={handleMouseDown} className="w-1 bg-gray-200 hover:bg-brand-400 cursor-col-resize z-20 flex-shrink-0 transition-colors" />
          </>
        )}

        {/* Right Panel: Preview */}
        <div className="flex-1 bg-zinc-200 overflow-y-auto relative print-container">
          {isPreviewFull && (
              <button onClick={() => setIsPreviewFull(false)} className="fixed top-6 right-6 z-50 bg-white shadow-lg p-3 rounded-full text-gray-800 hover:bg-gray-100 border border-gray-200 no-print flex items-center gap-2 font-medium">
                  <Minimize2 size={20}/> Editor öffnen
              </button>
          )}
          
          <div className={`w-full min-h-full flex justify-center py-10 ${isPreviewFull ? 'items-start' : 'items-start'}`}>
            <div className={`origin-top transition-transform duration-200 ease-in-out print-scale-reset w-fit ${isPreviewFull ? 'scale-100' : 'scale-[0.5] sm:scale-[0.6] md:scale-[0.7] lg:scale-[0.8] xl:scale-[0.9]'}`}>
               {hasData && <DocumentPreview type={activeTab} resumeData={activeResume} coverLetterData={activeCoverLetter} template={template} design={design} onPhotoUpload={handlePhotoUpload} isEditing={!isPreviewFull} />}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
