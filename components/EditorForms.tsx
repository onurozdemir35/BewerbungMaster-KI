
import React, { useState, useEffect } from 'react';
import { ResumeData, Experience, Education, Skill, Language, CoverLetterData, CustomSection, CustomItem, DesignSettings, TemplateType } from '../types';
import { Trash2, Plus, Sparkles, Wand2, Edit2, X, ArrowUp, ArrowDown, Upload, Image as ImageIcon, Briefcase, Move, Maximize2, PenTool, CheckCircle, AlertCircle, Palette, Type, ZoomIn, Layout, Square, Circle } from 'lucide-react';
import { generateProfessionalSummary, improveExperienceDescription, generateCoverLetter } from '../services/geminiService';

interface DesignProps {
    design: DesignSettings;
    setDesign: (d: DesignSettings) => void;
    template: TemplateType;
    setTemplate: (t: TemplateType) => void;
}

interface ResumeEditorProps extends DesignProps {
  data: ResumeData;
  onChange: (data: ResumeData) => void;
  lang: 'de' | 'en';
}

interface CoverLetterEditorProps extends DesignProps {
  data: CoverLetterData;
  resumeData: ResumeData;
  onChange: (data: CoverLetterData) => void;
  lang: 'de' | 'en';
}

const translations = {
    de: {
        docName: 'Dokumentenname',
        personal: 'Persönlich',
        experience: 'Erfahrung',
        education: 'Ausbildung',
        skills: 'Skills',
        languages: 'Sprachen',
        profile: 'Profil',
        addSection: 'Abschnitt',
        fullName: 'Vollständiger Name',
        jobTitle: 'Berufsbezeichnung / Titel',
        email: 'E-Mail',
        phone: 'Telefon',
        address: 'Adresse',
        birthDate: 'Geburtsdatum',
        birthPlace: 'Geburtsort',
        profilePic: 'Profilbild',
        changePic: 'Bild ändern',
        uploadPic: 'Bild hochladen',
        imgPos: 'Bildposition',
        horizontal: 'Horizontal',
        vertical: 'Vertikal',
        zoom: 'Zoom',
        aiSuggest: 'AI Vorschlag',
        aiCreating: 'Erstelle...',
        summaryPlaceholder: 'Kurze berufliche Zusammenfassung...',
        pos: 'Position',
        company: 'Firma / Arbeitgeber',
        start: 'Startdatum',
        end: 'Enddatum',
        current: 'Aktuell',
        location: 'Ort',
        desc: 'Beschreibung',
        aiOptimize: 'AI Optimieren',
        addEntry: 'Eintrag hinzufügen',
        degree: 'Abschluss / Titel',
        institution: 'Institution / Schule',
        skillName: 'Skill (z.B. React)',
        level: 'Niveau',
        langName: 'Sprache',
        langLevel: 'Niveau (z.B. C1)',
        sectionTitle: 'Abschnittstitel',
        title: 'Titel',
        subtitle: 'Untertitel',
        date: 'Datum / Jahr',
        deleteSection: 'Diesen Abschnitt wirklich löschen?',
        missingName: 'Name fehlt',
        missingEmail: 'E-Mail fehlt',
        missingPhone: 'Telefon fehlt',
        recPhoto: 'Foto wird empfohlen',
        addSummary: 'Kurzprofil hinzufügen',
        missingExp: 'Berufserfahrung fehlt',
        expandExp: 'Erfahrungen detaillierter beschreiben',
        missingEdu: 'Ausbildung fehlt',
        moreSkills: 'Mehr Skills angeben (min. 3)',
        perfect: 'Perfekt! Alle wichtigen Bereiche sind ausgefüllt.',
        recommendations: 'Empfehlungen',
        more: 'weitere',
        optCheck: 'CV Optimierungs-Check',
        designSettings: 'Design Einstellungen',
        
        // Cover Letter
        recipientName: 'Empfänger Name',
        recipientCompany: 'Firma',
        recipientAddress: 'Empfänger Adresse',
        subject: 'Betreff',
        content: 'Inhalt (Inkl. Anrede & Gruß)',
        signature: 'Digitale Unterschrift',
        removeSig: 'Unterschrift entfernen',
        uploadSig: 'Bild der Unterschrift hochladen',
        transparentBg: 'Transparenter Hintergrund empfohlen (PNG)',
        aiWriter: 'AI Texter',
        insertJobAd: 'Stellenanzeige einfügen',
        jobAdPlaceholder: 'Kopieren Sie hier den Text der Stellenanzeige hinein. Die KI passt das Anschreiben darauf an.',
        generate: 'Anschreiben generieren',
        generating: 'Generiere Text...',
    },
    en: {
        docName: 'Document Name',
        personal: 'Personal',
        experience: 'Experience',
        education: 'Education',
        skills: 'Skills',
        languages: 'Languages',
        profile: 'Profile',
        addSection: 'Section',
        fullName: 'Full Name',
        jobTitle: 'Job Title',
        email: 'Email',
        phone: 'Phone',
        address: 'Address',
        birthDate: 'Date of Birth',
        birthPlace: 'Place of Birth',
        profilePic: 'Profile Picture',
        changePic: 'Change Picture',
        uploadPic: 'Upload Picture',
        imgPos: 'Image Position',
        horizontal: 'Horizontal',
        vertical: 'Vertical',
        zoom: 'Zoom',
        aiSuggest: 'AI Suggestion',
        aiCreating: 'Creating...',
        summaryPlaceholder: 'Short professional summary...',
        pos: 'Position',
        company: 'Company / Employer',
        start: 'Start Date',
        end: 'End Date',
        current: 'Current',
        location: 'Location',
        desc: 'Description',
        aiOptimize: 'AI Optimize',
        addEntry: 'Add Entry',
        degree: 'Degree / Title',
        institution: 'Institution / School',
        skillName: 'Skill (e.g. React)',
        level: 'Level',
        langName: 'Language',
        langLevel: 'Level (e.g. C1)',
        sectionTitle: 'Section Title',
        title: 'Title',
        subtitle: 'Subtitle',
        date: 'Date / Year',
        deleteSection: 'Delete this section?',
        missingName: 'Name missing',
        missingEmail: 'Email missing',
        missingPhone: 'Phone missing',
        recPhoto: 'Photo recommended',
        addSummary: 'Add professional summary',
        missingExp: 'Experience missing',
        expandExp: 'Describe experience in more detail',
        missingEdu: 'Education missing',
        moreSkills: 'Add more skills (min. 3)',
        perfect: 'Perfect! All key areas are filled.',
        recommendations: 'Recommendations',
        more: 'more',
        optCheck: 'CV Optimization Check',
        designSettings: 'Design Settings',

        // Cover Letter
        recipientName: 'Recipient Name',
        recipientCompany: 'Company',
        recipientAddress: 'Recipient Address',
        subject: 'Subject',
        content: 'Content (Incl. Salutation & Closing)',
        signature: 'Digital Signature',
        removeSig: 'Remove Signature',
        uploadSig: 'Upload Signature Image',
        transparentBg: 'Transparent background recommended (PNG)',
        aiWriter: 'AI Writer',
        insertJobAd: 'Insert Job Advertisement',
        jobAdPlaceholder: 'Paste the job description here. AI will tailor the cover letter to it.',
        generate: 'Generate Cover Letter',
        generating: 'Generating text...',
    }
};

// --- NEW: Design Toolbar Component ---
const DesignToolbar: React.FC<{ t: any } & DesignProps> = ({ t, design, setDesign, template, setTemplate }) => {
    const accentColors = ['#000000', '#0ea5e9', '#1e3a8a', '#10b981', '#ef4444', '#8b5cf6', '#1f2937', '#14b8a6', '#d946ef', '#f59e0b'];

    return (
        <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm mb-6 space-y-4">
            <h3 className="font-bold text-gray-800 dark:text-white flex items-center gap-2 text-sm"><Palette size={16}/> {t.designSettings}</h3>
            
            <div className="flex flex-wrap gap-4 items-center">
                {/* Template */}
                <div className="flex items-center gap-2">
                    <Layout size={16} className="text-gray-400"/>
                    <select value={template} onChange={(e) => setTemplate(e.target.value as TemplateType)} className="bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded p-1 text-sm text-gray-800 dark:text-white focus:outline-none">
                        <option value="modern">Modern</option>
                        <option value="classic">Classic</option>
                        <option value="minimalist">Minimalist</option>
                        <option value="professional">Professional</option>
                        <option value="creative">Creative</option>
                        <option value="executive">Executive</option>
                        <option value="elegant">Elegant</option>
                        <option value="tech">Tech</option>
                        <option value="compact">Compact</option>
                        <option value="timeline">Timeline</option>
                    </select>
                </div>

                {/* Font */}
                <div className="flex items-center gap-2">
                    <Type size={16} className="text-gray-400"/>
                    <select value={design.font} onChange={(e) => setDesign({...design, font: e.target.value as any})} className="bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded p-1 text-sm text-gray-800 dark:text-white focus:outline-none">
                        <option value="sans">Sans Serif</option>
                        <option value="serif">Serif</option>
                        <option value="mono">Mono</option>
                        <option value="roboto">Roboto</option>
                        <option value="lato">Lato</option>
                        <option value="opensans">Open Sans</option>
                        <option value="robotoslab">Roboto Slab</option>
                    </select>
                </div>

                {/* Size */}
                <div className="flex items-center gap-2">
                    <ZoomIn size={16} className="text-gray-400"/>
                    <select value={design.size} onChange={(e) => setDesign({...design, size: e.target.value as any})} className="bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded p-1 text-sm text-gray-800 dark:text-white focus:outline-none">
                        <option value="xs">XS</option>
                        <option value="small">Small</option>
                        <option value="medium">Medium</option>
                        <option value="large">Large</option>
                        <option value="xl">XL</option>
                    </select>
                </div>

                {/* Photo Shape */}
                <div className="flex items-center bg-gray-100 dark:bg-slate-700 rounded p-1 gap-1">
                    <button onClick={() => setDesign({...design, photoShape: 'square'})} className={`p-1 rounded ${design.photoShape === 'square' ? 'bg-white dark:bg-slate-600 shadow-sm' : 'text-gray-400'}`}><Square size={14}/></button>
                    <button onClick={() => setDesign({...design, photoShape: 'circle'})} className={`p-1 rounded ${design.photoShape === 'circle' ? 'bg-white dark:bg-slate-600 shadow-sm' : 'text-gray-400'}`}><Circle size={14}/></button>
                </div>
            </div>

            {/* Colors */}
            <div className="flex flex-wrap gap-2 items-center">
                {accentColors.map(c => (
                    <button key={c} onClick={() => setDesign({...design, color: c})} className={`w-6 h-6 rounded-full border border-gray-200 ${design.color === c ? 'ring-2 ring-offset-2 ring-gray-400' : ''}`} style={{ backgroundColor: c }} />
                ))}
                <label className="w-7 h-7 ml-1 rounded-full border border-gray-300 bg-white flex items-center justify-center cursor-pointer hover:bg-gray-100 relative overflow-hidden">
                    <Palette size={14} className="text-gray-500 absolute pointer-events-none" />
                    <input type="color" className="opacity-0 w-full h-full cursor-pointer" value={design.color} onChange={(e) => setDesign({...design, color: e.target.value})} />
                </label>
            </div>
        </div>
    );
};

// --- Resume Quality Score ---
const ResumeScore: React.FC<{ data: ResumeData, t: any }> = ({ data, t }) => {
    const [score, setScore] = useState(0);
    const [suggestions, setSuggestions] = useState<string[]>([]);

    useEffect(() => {
        let s = 0;
        const suggs = [];
        
        // Basic Info
        if (data.personalInfo.fullName) s += 10; else suggs.push(t.missingName);
        if (data.personalInfo.email) s += 10; else suggs.push(t.missingEmail);
        if (data.personalInfo.phone) s += 10; else suggs.push(t.missingPhone);
        if (data.personalInfo.photoUrl) s += 5; else suggs.push(t.recPhoto);
        
        // Content
        if (data.summary && data.summary.length > 50) s += 15; else suggs.push(t.addSummary);
        if (data.experience.length > 0) s += 20; else suggs.push(t.missingExp);
        if (data.experience.some(e => e.description.length > 20)) s += 10; else suggs.push(t.expandExp);
        if (data.education.length > 0) s += 10; else suggs.push(t.missingEdu);
        if (data.skills.length >= 3) s += 10; else suggs.push(t.moreSkills);

        setScore(Math.min(100, s));
        setSuggestions(suggs);
    }, [data, t]);

    const getColor = () => {
        if (score < 50) return 'text-red-500 border-red-500';
        if (score < 80) return 'text-orange-500 border-orange-500';
        return 'text-green-500 border-green-500';
    };

    return (
        <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm mb-6 flex items-start gap-4">
            <div className={`relative w-16 h-16 rounded-full border-4 flex items-center justify-center font-bold text-lg ${getColor()}`}>
                {score}%
            </div>
            <div className="flex-1">
                <h3 className="font-bold text-gray-800 dark:text-white">{t.optCheck}</h3>
                {suggestions.length === 0 ? (
                    <p className="text-sm text-green-600 dark:text-green-400 flex items-center gap-1"><CheckCircle size={14}/> {t.perfect}</p>
                ) : (
                    <div className="mt-1">
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">{t.recommendations}:</p>
                        <div className="flex flex-wrap gap-1">
                            {suggestions.slice(0, 3).map((s, i) => (
                                <span key={i} className="text-[10px] bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-300 px-2 py-0.5 rounded-full border border-red-100 dark:border-red-800 flex items-center gap-1"><AlertCircle size={10}/> {s}</span>
                            ))}
                            {suggestions.length > 3 && <span className="text-[10px] text-gray-400">+{suggestions.length - 3} {t.more}</span>}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export const ResumeEditor: React.FC<ResumeEditorProps> = ({ data, onChange, lang, design, setDesign, template, setTemplate }) => {
  const [activeSection, setActiveSection] = useState<string>('personal');
  const [loadingAI, setLoadingAI] = useState<string | null>(null);
  const [newSectionName, setNewSectionName] = useState('');
  const [isAddingSection, setIsAddingSection] = useState(false);

  const t = translations[lang];

  const updatePersonalInfo = (field: string, value: any) => {
    onChange({
      ...data,
      personalInfo: { ...data.personalInfo, [field]: value }
    });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        updatePersonalInfo('photoUrl', reader.result as string);
        updatePersonalInfo('photoPosX', 50);
        updatePersonalInfo('photoPosY', 50);
        updatePersonalInfo('photoScale', 1);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAISummary = async () => {
    setLoadingAI('summary');
    const summary = await generateProfessionalSummary(data);
    onChange({ ...data, summary });
    setLoadingAI(null);
  };
  
  const handleAIExperience = async (id: string, text: string, title: string) => {
    setLoadingAI(`exp-${id}`);
    const improved = await improveExperienceDescription(text, title);
    const newExp = data.experience.map(e => e.id === id ? { ...e, description: improved } : e);
    onChange({ ...data, experience: newExp });
    setLoadingAI(null);
  };

  const updateItem = <T extends { id: string }>(collection: keyof ResumeData, id: string, field: keyof T, value: any) => {
    const list = (data[collection] as any[]).map(item => item.id === id ? { ...item, [field]: value } : item);
    onChange({ ...data, [collection]: list });
  };

  const addItem = (collection: 'experience' | 'education' | 'skills' | 'languages') => {
    const id = Date.now().toString();
    let newItem: any;
    if (collection === 'experience') newItem = { id, company: '', position: '', location: '', startDate: '', endDate: '', current: false, description: '' };
    else if (collection === 'education') newItem = { id, institution: '', degree: '', location: '', startDate: '', endDate: '', current: false, description: '' };
    else if (collection === 'skills') newItem = { id, name: '', level: 3 };
    else newItem = { id, name: '', level: '' };
    onChange({ ...data, [collection]: [...data[collection] as any, newItem] });
  };

  const removeItem = (collection: keyof ResumeData, id: string) => {
    const list = (data[collection] as any[]).filter(item => item.id !== id);
    onChange({ ...data, [collection]: list });
  };

  const handleAddCustomSection = () => {
    if (!newSectionName.trim()) return;
    const newId = `custom-${Date.now()}`;
    const newSection: CustomSection = { id: newId, title: newSectionName, items: [] };
    const newOrder = [...data.sectionOrder];
    const skillsIndex = newOrder.indexOf('skills');
    if (skillsIndex !== -1) newOrder.splice(skillsIndex, 0, newId); else newOrder.push(newId);
    onChange({ ...data, customSections: [...data.customSections, newSection], sectionOrder: newOrder });
    setNewSectionName(''); setIsAddingSection(false); setActiveSection(newSection.id);
  };

  const removeCustomSection = (id: string) => {
    if(confirm(t.deleteSection)) {
      onChange({ ...data, customSections: data.customSections.filter(s => s.id !== id), sectionOrder: data.sectionOrder.filter(sid => sid !== id) });
      setActiveSection('personal');
    }
  };

  const addCustomItem = (sectionId: string) => {
    const newItem: CustomItem = { id: Date.now().toString(), title: '', subtitle: '', dateStr: '', description: '' };
    const newSections = data.customSections.map(s => s.id === sectionId ? { ...s, items: [...s.items, newItem] } : s);
    onChange({ ...data, customSections: newSections });
  };

  const updateCustomItem = (sectionId: string, itemId: string, field: keyof CustomItem, value: string) => {
    const newSections = data.customSections.map(s => s.id === sectionId ? { ...s, items: s.items.map(i => i.id === itemId ? { ...i, [field]: value } : i) } : s);
    onChange({ ...data, customSections: newSections });
  };

  const removeCustomItem = (sectionId: string, itemId: string) => {
    const newSections = data.customSections.map(s => s.id === sectionId ? { ...s, items: s.items.filter(i => i.id !== itemId) } : s);
    onChange({ ...data, customSections: newSections });
  };

  const updateCustomSectionTitle = (id: string, newTitle: string) => {
     const newSections = data.customSections.map(s => s.id === id ? { ...s, title: newTitle } : s);
    onChange({ ...data, customSections: newSections });
  }

  const moveSection = (sectionId: string, direction: 'up' | 'down') => {
    const order = [...data.sectionOrder];
    const index = order.indexOf(sectionId);
    if (index === -1) return;
    if (direction === 'up' && index > 0) [order[index], order[index - 1]] = [order[index - 1], order[index]];
    else if (direction === 'down' && index < order.length - 1) [order[index], order[index + 1]] = [order[index + 1], order[index]];
    onChange({ ...data, sectionOrder: order });
  }

  return (
    <div className="space-y-6 pb-20">
      
      {/* Design Controls at Top */}
      <DesignToolbar t={t} design={design} setDesign={setDesign} template={template} setTemplate={setTemplate} />

      {/* Resume Score Widget */}
      <ResumeScore data={data} t={t} />

      {/* Document Title Edit */}
      <div className="mb-4">
        <label className="block text-xs font-medium text-gray-400 mb-1 uppercase tracking-wide">{t.docName}</label>
        <div className="flex items-center gap-2">
           <Edit2 size={16} className="text-gray-400"/>
           <input value={data.title} onChange={(e) => onChange({...data, title: e.target.value})} className="font-bold text-gray-800 dark:text-white bg-transparent border-b border-transparent hover:border-gray-300 focus:border-brand-500 focus:outline-none w-full" />
        </div>
      </div>

      {/* Navigation for Sections */}
      <div className="flex flex-wrap gap-2 pb-2 border-b border-gray-200 dark:border-slate-700">
        <button onClick={() => setActiveSection('personal')} className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${activeSection === 'personal' ? 'bg-brand-600 text-white' : 'bg-white dark:bg-slate-700 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-600'}`}>{t.personal}</button>
         {data.sectionOrder.map(secId => {
           let label = secId;
           if (secId === 'experience') label = t.experience;
           if (secId === 'education') label = t.education;
           if (secId === 'skills') label = t.skills;
           if (secId === 'languages') label = t.languages;
           if (secId === 'summary') label = t.profile;
           const customSec = data.customSections.find(s => s.id === secId);
           if (customSec) label = customSec.title;
           return ( <button key={secId} onClick={() => setActiveSection(secId)} className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors flex items-center gap-1 ${activeSection === secId ? 'bg-brand-600 text-white' : 'bg-white dark:bg-slate-700 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-600'}`}>{label}</button> )
        })}
         {isAddingSection ? (
          <div className="flex items-center gap-1 animate-fadeIn">
            <input autoFocus className="px-2 py-1 text-sm border border-brand-300 rounded focus:outline-none dark:bg-slate-800 dark:text-white" placeholder="Titel..." value={newSectionName} onChange={(e) => setNewSectionName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleAddCustomSection()} />
            <button onClick={handleAddCustomSection} className="text-green-600 hover:bg-green-50 p-1 rounded"><Plus size={16}/></button>
            <button onClick={() => setIsAddingSection(false)} className="text-red-400 hover:bg-red-50 p-1 rounded"><X size={16}/></button>
          </div>
        ) : (
          <button onClick={() => setIsAddingSection(true)} className="px-3 py-1.5 rounded-full text-sm font-medium bg-gray-100 dark:bg-slate-700 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-slate-600 hover:text-gray-800 dark:hover:text-white flex items-center gap-1 transition-colors"><Plus size={14} /> {t.addSection}</button>
        )}
      </div>

       {/* --- PERSONAL SECTION (Includes Photo) --- */}
      {activeSection === 'personal' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input label={t.fullName} value={data.personalInfo.fullName} onChange={v => updatePersonalInfo('fullName', v)} />
          <Input label={t.jobTitle} value={data.personalInfo.jobTitle} onChange={v => updatePersonalInfo('jobTitle', v)} />
          
           <div className="col-span-1 md:col-span-2 bg-gray-50 dark:bg-slate-700/50 p-4 rounded-lg border border-gray-200 dark:border-slate-700 text-center">
             <div className="flex flex-col md:flex-row gap-6 items-center">
                 <div className="flex flex-col items-center flex-1">
                     <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wide">{t.profilePic}</label>
                     {data.personalInfo.photoUrl ? (
                        <div className="relative mb-3 group">
                            <img src={data.personalInfo.photoUrl} alt="Preview" className="w-24 h-24 rounded-full object-cover border-2 border-brand-200 shadow-sm" />
                            <button onClick={() => updatePersonalInfo('photoUrl', '')} className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={12}/></button>
                        </div>
                    ) : (
                        <div className="w-24 h-24 rounded-full bg-gray-200 dark:bg-slate-600 flex items-center justify-center text-gray-400 dark:text-slate-400 mb-3"><ImageIcon size={32}/></div>
                    )}
                    <label className="cursor-pointer bg-white dark:bg-slate-600 border border-gray-300 dark:border-slate-500 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-slate-500 flex items-center gap-2 transition-colors dark:text-white"><Upload size={16}/> {data.personalInfo.photoUrl ? t.changePic : t.uploadPic} <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} /></label>
                 </div>
                 {data.personalInfo.photoUrl && (
                     <div className="flex-1 w-full border-l dark:border-slate-600 pl-6">
                        <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-3 uppercase tracking-wide flex items-center gap-2"><Move size={12}/> {t.imgPos}</label>
                        <div className="space-y-4">
                            <div><span className="text-xs text-gray-500 dark:text-gray-400">{t.horizontal} (X)</span><input type="range" min="0" max="100" value={data.personalInfo.photoPosX ?? 50} onChange={(e) => updatePersonalInfo('photoPosX', parseInt(e.target.value))} className="w-full h-2 bg-gray-200 dark:bg-slate-600 rounded-lg appearance-none cursor-pointer" /></div>
                            <div><span className="text-xs text-gray-500 dark:text-gray-400">{t.vertical} (Y)</span><input type="range" min="0" max="100" value={data.personalInfo.photoPosY ?? 50} onChange={(e) => updatePersonalInfo('photoPosY', parseInt(e.target.value))} className="w-full h-2 bg-gray-200 dark:bg-slate-600 rounded-lg appearance-none cursor-pointer" /></div>
                            <div><span className="text-xs text-gray-500 dark:text-gray-400">{t.zoom}</span><input type="range" min="1" max="2" step="0.1" value={data.personalInfo.photoScale ?? 1} onChange={(e) => updatePersonalInfo('photoScale', parseFloat(e.target.value))} className="w-full h-2 bg-gray-200 dark:bg-slate-600 rounded-lg appearance-none cursor-pointer" /></div>
                        </div>
                     </div>
                 )}
             </div>
          </div>
          <Input label={t.email} value={data.personalInfo.email} onChange={v => updatePersonalInfo('email', v)} />
          <Input label={t.phone} value={data.personalInfo.phone} onChange={v => updatePersonalInfo('phone', v)} />
          <div className="col-span-2"><Input label={t.address} value={data.personalInfo.address} onChange={v => updatePersonalInfo('address', v)} /></div>
          <Input label={t.birthDate} type="date" value={data.personalInfo.birthDate || ''} onChange={v => updatePersonalInfo('birthDate', v)} />
          <Input label={t.birthPlace} value={data.personalInfo.birthPlace || ''} onChange={v => updatePersonalInfo('birthPlace', v)} />
        </div>
      )}
      
      {activeSection === 'summary' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2"><label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t.profile} / Zusammenfassung</label><ReorderButtons onUp={() => moveSection('summary', 'up')} onDown={() => moveSection('summary', 'down')} /></div>
            <button onClick={handleAISummary} disabled={!!loadingAI} className="flex items-center gap-1 text-xs bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 px-3 py-1 rounded-full hover:bg-purple-200">{loadingAI === 'summary' ? t.aiCreating : <><Sparkles size={12}/> {t.aiSuggest}</>}</button>
          </div>
          <textarea className="w-full h-32 p-3 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-transparent dark:bg-slate-700 dark:text-white" value={data.summary || ''} onChange={(e) => onChange({...data, summary: e.target.value})} placeholder={t.summaryPlaceholder} />
        </div>
      )}
      {activeSection === 'experience' && (
        <div className="space-y-6">
           <div className="flex items-center justify-between border-b dark:border-slate-700 pb-2"><h3 className="font-bold text-gray-700 dark:text-white">{t.experience}</h3><ReorderButtons onUp={() => moveSection('experience', 'up')} onDown={() => moveSection('experience', 'down')} /></div>
           {data.experience.map((exp) => (
             <div key={exp.id} className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm relative group">
                <button onClick={() => removeItem('experience', exp.id)} className="absolute top-4 right-4 text-gray-400 hover:text-red-500"><Trash2 size={18} /></button>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <Input label={t.pos} value={exp.position} onChange={v => updateItem<Experience>('experience', exp.id, 'position', v)} />
                    <Input label={t.company} value={exp.company} onChange={v => updateItem<Experience>('experience', exp.id, 'company', v)} />
                    <Input label={t.start} type="month" value={exp.startDate} onChange={v => updateItem<Experience>('experience', exp.id, 'startDate', v)} />
                    <div className="flex flex-col"><Input label={t.end} type="month" value={exp.endDate} onChange={v => updateItem<Experience>('experience', exp.id, 'endDate', v)} disabled={exp.current} /><label className="flex items-center mt-2 text-xs text-gray-600 dark:text-gray-400"><input type="checkbox" checked={exp.current} onChange={(e) => updateItem<Experience>('experience', exp.id, 'current', e.target.checked)} className="mr-1" /> {t.current}</label></div>
                    <Input label={t.location} value={exp.location} onChange={v => updateItem<Experience>('experience', exp.id, 'location', v)} />
                </div>
                <div>
                   <div className="flex justify-between items-center mb-1"><label className="text-xs font-medium text-gray-500 dark:text-gray-400">{t.desc}</label><button onClick={() => handleAIExperience(exp.id, exp.description, exp.position)} disabled={!!loadingAI || !exp.description} className="text-xs text-purple-600 dark:text-purple-400 hover:text-purple-800 flex items-center gap-1"><Wand2 size={12}/> {t.aiOptimize}</button></div>
                   <textarea className="w-full h-24 p-2 text-sm border border-gray-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded focus:outline-none focus:border-brand-500" value={exp.description} onChange={(e) => updateItem<Experience>('experience', exp.id, 'description', e.target.value)} placeholder="• ..." />
                </div>
             </div>
           ))}
           <button onClick={() => addItem('experience')} className="w-full py-3 border-2 border-dashed border-gray-300 dark:border-slate-600 rounded-lg text-gray-500 dark:text-slate-400 hover:border-brand-500 hover:text-brand-500 flex items-center justify-center gap-2"><Plus size={20} /> {t.addEntry}</button>
        </div>
      )}
      {activeSection === 'education' && (
        <div className="space-y-6">
           <div className="flex items-center justify-between border-b dark:border-slate-700 pb-2"><h3 className="font-bold text-gray-700 dark:text-white">{t.education}</h3><ReorderButtons onUp={() => moveSection('education', 'up')} onDown={() => moveSection('education', 'down')} /></div>
           {data.education.map((edu) => (
             <div key={edu.id} className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm relative"><button onClick={() => removeItem('education', edu.id)} className="absolute top-4 right-4 text-gray-400 hover:text-red-500"><Trash2 size={18} /></button><div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-2"><Input label={t.degree} value={edu.degree} onChange={v => updateItem<Education>('education', edu.id, 'degree', v)} /><Input label={t.institution} value={edu.institution} onChange={v => updateItem<Education>('education', edu.id, 'institution', v)} /><Input label={t.start} type="month" value={edu.startDate} onChange={v => updateItem<Education>('education', edu.id, 'startDate', v)} /><Input label={t.end} type="month" value={edu.endDate} onChange={v => updateItem<Education>('education', edu.id, 'endDate', v)} /></div></div>
           ))}
           <button onClick={() => addItem('education')} className="w-full py-3 border-2 border-dashed border-gray-300 dark:border-slate-600 rounded-lg text-gray-500 dark:text-slate-400 hover:border-brand-500 hover:text-brand-500 flex items-center justify-center gap-2"><Plus size={20} /> {t.addEntry}</button>
        </div>
      )}
      {activeSection === 'skills' && (<div><div className="flex items-center justify-between border-b dark:border-slate-700 pb-2 mb-4"><h3 className="font-bold text-gray-700 dark:text-white">{t.skills}</h3><ReorderButtons onUp={() => moveSection('skills', 'up')} onDown={() => moveSection('skills', 'down')} /></div><div className="grid grid-cols-1 gap-4 mb-6">{data.skills.map((skill) => (<div key={skill.id} className="flex gap-2 items-center"><input className="flex-1 p-2 border dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded" value={skill.name} onChange={(e) => updateItem<Skill>('skills', skill.id, 'name', e.target.value)} placeholder={t.skillName} /><select className="p-2 border dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded" value={skill.level} onChange={(e) => updateItem<Skill>('skills', skill.id, 'level', parseInt(e.target.value))}>{[1,2,3,4,5].map(n => <option key={n} value={n}>{n}/5</option>)}</select><button onClick={() => removeItem('skills', skill.id)} className="text-red-400 hover:text-red-600"><Trash2 size={18}/></button></div>))}<button onClick={() => addItem('skills')} className="text-sm text-brand-600 font-medium flex items-center gap-1"><Plus size={16}/> {t.addEntry}</button></div></div>)}
      {activeSection === 'languages' && (<div><div className="flex items-center justify-between border-b dark:border-slate-700 pb-2 mb-4"><h3 className="font-bold text-gray-700 dark:text-white">{t.languages}</h3><ReorderButtons onUp={() => moveSection('languages', 'up')} onDown={() => moveSection('languages', 'down')} /></div><div className="grid grid-cols-1 gap-4 border-t dark:border-slate-700 pt-4">{data.languages.map((lang) => (<div key={lang.id} className="flex gap-2 items-center"><input className="flex-1 p-2 border dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded" value={lang.name} onChange={(e) => updateItem<Language>('languages', lang.id, 'name', e.target.value)} placeholder={t.langName} /><input className="flex-1 p-2 border dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded" value={lang.level} onChange={(e) => updateItem<Language>('languages', lang.id, 'level', e.target.value)} placeholder={t.langLevel} /><button onClick={() => removeItem('languages', lang.id)} className="text-red-400 hover:text-red-600"><Trash2 size={18}/></button></div>))}<button onClick={() => addItem('languages')} className="text-sm text-brand-600 font-medium flex items-center gap-1"><Plus size={16}/> {t.addEntry}</button></div></div>)}
      {data.customSections.map(section => { if (activeSection !== section.id) return null; return (<div key={section.id} className="space-y-6"><div className="flex justify-between items-center bg-gray-50 dark:bg-slate-700/50 p-3 rounded-lg border border-gray-200 dark:border-slate-700"><div className="w-full mr-4"><label className="text-xs uppercase font-bold text-gray-400">{t.sectionTitle}</label><input value={section.title} onChange={(e) => updateCustomSectionTitle(section.id, e.target.value)} className="w-full bg-transparent font-bold text-lg focus:outline-none border-b border-transparent hover:border-gray-300 focus:border-brand-500 dark:text-white" /></div><div className="flex items-center gap-4"><ReorderButtons onUp={() => moveSection(section.id, 'up')} onDown={() => moveSection(section.id, 'down')} /><button onClick={() => removeCustomSection(section.id)} className="text-red-500 hover:bg-red-50 p-2 rounded-lg text-sm flex items-center gap-2 whitespace-nowrap"><Trash2 size={16}/></button></div></div>{section.items.map(item => (<div key={item.id} className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm relative"><button onClick={() => removeCustomItem(section.id, item.id)} className="absolute top-4 right-4 text-gray-400 hover:text-red-500"><Trash2 size={18} /></button><div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3"><Input label={t.title} value={item.title} onChange={v => updateCustomItem(section.id, item.id, 'title', v)} /><Input label={t.subtitle} value={item.subtitle} onChange={v => updateCustomItem(section.id, item.id, 'subtitle', v)} /><Input label={t.date} value={item.dateStr || ''} onChange={v => updateCustomItem(section.id, item.id, 'dateStr', v)} /></div><Input label={t.desc} value={item.description || ''} onChange={v => updateCustomItem(section.id, item.id, 'description', v)} /></div>))}<button onClick={() => addCustomItem(section.id)} className="w-full py-3 border-2 border-dashed border-gray-300 dark:border-slate-600 rounded-lg text-gray-500 dark:text-slate-400 hover:border-brand-500 hover:text-brand-500 flex items-center justify-center gap-2"><Plus size={20} /> {t.addEntry}</button></div>)})}
    </div>
  );
};

const ReorderButtons: React.FC<{ onUp: () => void; onDown: () => void }> = ({ onUp, onDown }) => (
    <div className="flex items-center bg-gray-100 dark:bg-slate-600 rounded-lg p-1 gap-1">
        <button onClick={onUp} className="p-1 hover:bg-white dark:hover:bg-slate-500 rounded hover:shadow text-gray-600 dark:text-gray-200" title="Nach oben"><ArrowUp size={14}/></button>
        <button onClick={onDown} className="p-1 hover:bg-white dark:hover:bg-slate-500 rounded hover:shadow text-gray-600 dark:text-gray-200" title="Nach unten"><ArrowDown size={14}/></button>
    </div>
);


export const CoverLetterEditor: React.FC<CoverLetterEditorProps> = ({ data, resumeData, onChange, lang, design, setDesign, template, setTemplate }) => {
  const [loading, setLoading] = useState(false);
  const [jobDescription, setJobDescription] = useState('');
  const t = translations[lang];

  const update = (field: keyof CoverLetterData, value: string) => {
    onChange({ ...data, [field]: value });
  };
  
  const updateSenderInfo = (field: string, value: any) => {
    onChange({ ...data, senderInfo: { ...data.senderInfo, [field]: value } });
  }

  const handleSignatureUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onloadend = () => {
              updateSenderInfo('signatureUrl', reader.result as string);
          };
          reader.readAsDataURL(file);
      }
  };

  const handleAIGenerate = async () => {
    setLoading(true);
    const content = await generateCoverLetter(resumeData, data.recipientCompany, data.recipientName, data.subject, jobDescription);
    update('content', content);
    setLoading(false);
  };

  return (
    <div className="space-y-6 pb-20">
      
      {/* Design Controls at Top */}
      <DesignToolbar t={t} design={design} setDesign={setDesign} template={template} setTemplate={setTemplate} />

       <div className="mb-4">
        <label className="block text-xs font-medium text-gray-400 mb-1 uppercase tracking-wide">{t.docName}</label>
        <div className="flex items-center gap-2">
           <Edit2 size={16} className="text-gray-400"/>
           <input value={data.title} onChange={(e) => onChange({...data, title: e.target.value})} className="font-bold text-gray-800 dark:text-white bg-transparent border-b border-transparent hover:border-gray-300 focus:border-brand-500 focus:outline-none w-full" />
        </div>
      </div>

      <div className="p-4 bg-purple-50 dark:bg-purple-900/30 border border-purple-100 dark:border-purple-800 rounded-lg space-y-3">
        <h3 className="font-bold text-purple-800 dark:text-purple-300 flex items-center gap-2"><Sparkles size={16}/> {t.aiWriter}</h3>
        <div>
           <label className="block text-xs font-bold text-purple-700 dark:text-purple-300 mb-1 flex items-center gap-1"><Briefcase size={12}/> {t.insertJobAd}</label>
           <textarea className="w-full h-24 p-2 text-sm border border-purple-200 dark:border-purple-800 rounded focus:outline-none focus:border-purple-500 placeholder-purple-300 dark:bg-slate-800 dark:text-white" placeholder={t.jobAdPlaceholder} value={jobDescription} onChange={(e) => setJobDescription(e.target.value)} />
        </div>
        <button onClick={handleAIGenerate} disabled={loading} className="w-full bg-purple-600 text-white py-2 rounded-md hover:bg-purple-700 transition disabled:opacity-50 font-medium">{loading ? t.generating : t.generate}</button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        <Input label={t.recipientName} value={data.recipientName} onChange={v => update('recipientName', v)} placeholder="z.B. Frau Müller" />
        <Input label={t.recipientCompany} value={data.recipientCompany} onChange={v => update('recipientCompany', v)} placeholder="z.B. Tech Corp GmbH" />
        <Input label={t.recipientAddress} value={data.recipientAddress} onChange={v => update('recipientAddress', v)} />
        <Input label={t.subject} value={data.subject} onChange={v => update('subject', v)} placeholder="z.B. Bewerbung als Web Developer" />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t.content}</label>
        <textarea className="w-full h-96 p-4 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-transparent font-serif leading-relaxed dark:bg-slate-700 dark:text-white" value={data.content} onChange={(e) => update('content', e.target.value)} placeholder="Sehr geehrte..." />
      </div>
      
      {/* Signature Section */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-gray-200 dark:border-slate-700 mt-6">
          <div className="flex justify-between items-center mb-4">
             <label className="block text-sm font-bold text-gray-700 dark:text-white flex items-center gap-2"><PenTool size={16}/> {t.signature}</label>
             {data.senderInfo.signatureUrl && <button onClick={() => updateSenderInfo('signatureUrl', undefined)} className="text-xs text-red-500 hover:underline">{t.removeSig}</button>}
          </div>
          
          {data.senderInfo.signatureUrl ? (
              <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg flex justify-center">
                  <img src={data.senderInfo.signatureUrl} alt="Signature" className="h-16 object-contain mix-blend-multiply" />
              </div>
          ) : (
             <div className="border-2 border-dashed border-gray-300 dark:border-slate-600 rounded-lg p-6 text-center hover:bg-gray-50 dark:hover:bg-slate-700 transition cursor-pointer relative">
                 <input type="file" accept="image/*" onChange={handleSignatureUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
                 <Upload className="mx-auto text-gray-400 mb-2" size={24}/>
                 <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">{t.uploadSig}</p>
                 <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{t.transparentBg}</p>
             </div>
          )}
      </div>
    </div>
  );
};

const Input: React.FC<{ label: string; value: string; onChange: (val: string) => void; type?: string; placeholder?: string; disabled?: boolean; }> = ({ label, value, onChange, type = "text", placeholder, disabled }) => (
  <div className="w-full"><label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wide">{label}</label><input type={type} value={value} onChange={(e) => onChange(e.target.value)} className="w-full p-2 text-sm border border-gray-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded focus:outline-none focus:border-brand-500 disabled:bg-gray-100 dark:disabled:bg-slate-800" placeholder={placeholder} disabled={disabled} /></div>
);
