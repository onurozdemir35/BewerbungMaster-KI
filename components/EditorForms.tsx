
import React, { useState, useEffect } from 'react';
import { ResumeData, Experience, Education, Skill, Language, CoverLetterData, CustomSection, CustomItem } from '../types';
import { Trash2, Plus, Sparkles, Wand2, Edit2, X, ArrowUp, ArrowDown, Upload, Image as ImageIcon, Briefcase, Move, Maximize2, PenTool, CheckCircle, AlertCircle } from 'lucide-react';
import { generateProfessionalSummary, improveExperienceDescription, generateCoverLetter } from '../services/geminiService';

interface ResumeEditorProps {
  data: ResumeData;
  onChange: (data: ResumeData) => void;
}

// --- NEW COMPONENT: Resume Quality Score ---
const ResumeScore: React.FC<{ data: ResumeData }> = ({ data }) => {
    const [score, setScore] = useState(0);
    const [suggestions, setSuggestions] = useState<string[]>([]);

    useEffect(() => {
        let s = 0;
        const suggs = [];
        
        // Basic Info
        if (data.personalInfo.fullName) s += 10; else suggs.push("Name fehlt");
        if (data.personalInfo.email) s += 10; else suggs.push("E-Mail fehlt");
        if (data.personalInfo.phone) s += 10; else suggs.push("Telefon fehlt");
        if (data.personalInfo.photoUrl) s += 5; else suggs.push("Foto wird empfohlen");
        
        // Content
        if (data.summary && data.summary.length > 50) s += 15; else suggs.push("Kurzprofil hinzufügen");
        if (data.experience.length > 0) s += 20; else suggs.push("Berufserfahrung fehlt");
        if (data.experience.some(e => e.description.length > 20)) s += 10; else suggs.push("Erfahrungen detaillierter beschreiben");
        if (data.education.length > 0) s += 10; else suggs.push("Ausbildung fehlt");
        if (data.skills.length >= 3) s += 10; else suggs.push("Mehr Skills angeben (min. 3)");

        setScore(Math.min(100, s));
        setSuggestions(suggs);
    }, [data]);

    const getColor = () => {
        if (score < 50) return 'text-red-500 border-red-500';
        if (score < 80) return 'text-orange-500 border-orange-500';
        return 'text-green-500 border-green-500';
    };

    return (
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm mb-6 flex items-start gap-4">
            <div className={`relative w-16 h-16 rounded-full border-4 flex items-center justify-center font-bold text-lg ${getColor()}`}>
                {score}%
            </div>
            <div className="flex-1">
                <h3 className="font-bold text-gray-800">CV Optimierungs-Check</h3>
                {suggestions.length === 0 ? (
                    <p className="text-sm text-green-600 flex items-center gap-1"><CheckCircle size={14}/> Perfekt! Alle wichtigen Bereiche sind ausgefüllt.</p>
                ) : (
                    <div className="mt-1">
                        <p className="text-xs text-gray-500 mb-1">Empfehlungen:</p>
                        <div className="flex flex-wrap gap-1">
                            {suggestions.slice(0, 3).map((s, i) => (
                                <span key={i} className="text-[10px] bg-red-50 text-red-600 px-2 py-0.5 rounded-full border border-red-100 flex items-center gap-1"><AlertCircle size={10}/> {s}</span>
                            ))}
                            {suggestions.length > 3 && <span className="text-[10px] text-gray-400">+{suggestions.length - 3} weitere</span>}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export const ResumeEditor: React.FC<ResumeEditorProps> = ({ data, onChange }) => {
  const [activeSection, setActiveSection] = useState<string>('personal');
  const [loadingAI, setLoadingAI] = useState<string | null>(null);
  const [newSectionName, setNewSectionName] = useState('');
  const [isAddingSection, setIsAddingSection] = useState(false);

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
    if(confirm('Diesen Abschnitt wirklich löschen?')) {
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
      {/* Resume Score Widget */}
      <ResumeScore data={data} />

      {/* Document Title Edit */}
      <div className="mb-4">
        <label className="block text-xs font-medium text-gray-400 mb-1 uppercase tracking-wide">Dokumentenname</label>
        <div className="flex items-center gap-2">
           <Edit2 size={16} className="text-gray-400"/>
           <input value={data.title} onChange={(e) => onChange({...data, title: e.target.value})} className="font-bold text-gray-800 border-b border-transparent hover:border-gray-300 focus:border-brand-500 focus:outline-none w-full" />
        </div>
      </div>

      {/* Navigation for Sections */}
      <div className="flex flex-wrap gap-2 pb-2 border-b border-gray-200">
        <button onClick={() => setActiveSection('personal')} className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${activeSection === 'personal' ? 'bg-brand-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-100'}`}>Persönlich</button>
         {data.sectionOrder.map(secId => {
           let label = secId;
           if (secId === 'experience') label = 'Erfahrung';
           if (secId === 'education') label = 'Ausbildung';
           if (secId === 'skills') label = 'Skills';
           if (secId === 'languages') label = 'Sprachen';
           if (secId === 'summary') label = 'Profil';
           const customSec = data.customSections.find(s => s.id === secId);
           if (customSec) label = customSec.title;
           return ( <button key={secId} onClick={() => setActiveSection(secId)} className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors flex items-center gap-1 ${activeSection === secId ? 'bg-brand-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-100'}`}>{label}</button> )
        })}
         {isAddingSection ? (
          <div className="flex items-center gap-1 animate-fadeIn">
            <input autoFocus className="px-2 py-1 text-sm border border-brand-300 rounded focus:outline-none" placeholder="Titel..." value={newSectionName} onChange={(e) => setNewSectionName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleAddCustomSection()} />
            <button onClick={handleAddCustomSection} className="text-green-600 hover:bg-green-50 p-1 rounded"><Plus size={16}/></button>
            <button onClick={() => setIsAddingSection(false)} className="text-red-400 hover:bg-red-50 p-1 rounded"><X size={16}/></button>
          </div>
        ) : (
          <button onClick={() => setIsAddingSection(true)} className="px-3 py-1.5 rounded-full text-sm font-medium bg-gray-100 text-gray-500 hover:bg-gray-200 hover:text-gray-800 flex items-center gap-1 transition-colors"><Plus size={14} /> Abschnitt</button>
        )}
      </div>

       {/* --- PERSONAL SECTION (Includes Photo) --- */}
      {activeSection === 'personal' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input label="Vollständiger Name" value={data.personalInfo.fullName} onChange={v => updatePersonalInfo('fullName', v)} />
          <Input label="Berufsbezeichnung / Titel" value={data.personalInfo.jobTitle} onChange={v => updatePersonalInfo('jobTitle', v)} />
          
           <div className="col-span-1 md:col-span-2 bg-gray-50 p-4 rounded-lg border border-gray-200 text-center">
             <div className="flex flex-col md:flex-row gap-6 items-center">
                 <div className="flex flex-col items-center flex-1">
                     <label className="block text-xs font-medium text-gray-500 mb-2 uppercase tracking-wide">Profilbild</label>
                     {data.personalInfo.photoUrl ? (
                        <div className="relative mb-3 group">
                            <img src={data.personalInfo.photoUrl} alt="Preview" className="w-24 h-24 rounded-full object-cover border-2 border-brand-200 shadow-sm" />
                            <button onClick={() => updatePersonalInfo('photoUrl', '')} className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={12}/></button>
                        </div>
                    ) : (
                        <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center text-gray-400 mb-3"><ImageIcon size={32}/></div>
                    )}
                    <label className="cursor-pointer bg-white border border-gray-300 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 flex items-center gap-2 transition-colors"><Upload size={16}/> {data.personalInfo.photoUrl ? 'Bild ändern' : 'Bild hochladen'} <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} /></label>
                 </div>
                 {data.personalInfo.photoUrl && (
                     <div className="flex-1 w-full border-l pl-6">
                        <label className="block text-xs font-medium text-gray-500 mb-3 uppercase tracking-wide flex items-center gap-2"><Move size={12}/> Bildposition</label>
                        <div className="space-y-4">
                            <div><span className="text-xs text-gray-500">Horizontal (X)</span><input type="range" min="0" max="100" value={data.personalInfo.photoPosX ?? 50} onChange={(e) => updatePersonalInfo('photoPosX', parseInt(e.target.value))} className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer" /></div>
                            <div><span className="text-xs text-gray-500">Vertikal (Y)</span><input type="range" min="0" max="100" value={data.personalInfo.photoPosY ?? 50} onChange={(e) => updatePersonalInfo('photoPosY', parseInt(e.target.value))} className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer" /></div>
                            <div><span className="text-xs text-gray-500">Zoom</span><input type="range" min="1" max="2" step="0.1" value={data.personalInfo.photoScale ?? 1} onChange={(e) => updatePersonalInfo('photoScale', parseFloat(e.target.value))} className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer" /></div>
                        </div>
                     </div>
                 )}
             </div>
          </div>
          <Input label="E-Mail" value={data.personalInfo.email} onChange={v => updatePersonalInfo('email', v)} />
          <Input label="Telefon" value={data.personalInfo.phone} onChange={v => updatePersonalInfo('phone', v)} />
          <div className="col-span-2"><Input label="Adresse (Straße, PLZ Ort)" value={data.personalInfo.address} onChange={v => updatePersonalInfo('address', v)} /></div>
          <Input label="Geburtsdatum" type="date" value={data.personalInfo.birthDate || ''} onChange={v => updatePersonalInfo('birthDate', v)} />
          <Input label="Geburtsort" value={data.personalInfo.birthPlace || ''} onChange={v => updatePersonalInfo('birthPlace', v)} />
        </div>
      )}
      
      {activeSection === 'summary' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2"><label className="block text-sm font-medium text-gray-700">Profil / Zusammenfassung</label><ReorderButtons onUp={() => moveSection('summary', 'up')} onDown={() => moveSection('summary', 'down')} /></div>
            <button onClick={handleAISummary} disabled={!!loadingAI} className="flex items-center gap-1 text-xs bg-purple-100 text-purple-700 px-3 py-1 rounded-full hover:bg-purple-200">{loadingAI === 'summary' ? 'Erstelle...' : <><Sparkles size={12}/> AI Vorschlag</>}</button>
          </div>
          <textarea className="w-full h-32 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-transparent" value={data.summary || ''} onChange={(e) => onChange({...data, summary: e.target.value})} placeholder="Kurze berufliche Zusammenfassung..." />
        </div>
      )}
      {activeSection === 'experience' && (
        <div className="space-y-6">
           <div className="flex items-center justify-between border-b pb-2"><h3 className="font-bold text-gray-700">Berufserfahrung</h3><ReorderButtons onUp={() => moveSection('experience', 'up')} onDown={() => moveSection('experience', 'down')} /></div>
           {data.experience.map((exp) => (
             <div key={exp.id} className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm relative group">
                <button onClick={() => removeItem('experience', exp.id)} className="absolute top-4 right-4 text-gray-400 hover:text-red-500"><Trash2 size={18} /></button>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <Input label="Position" value={exp.position} onChange={v => updateItem<Experience>('experience', exp.id, 'position', v)} />
                    <Input label="Firma / Arbeitgeber" value={exp.company} onChange={v => updateItem<Experience>('experience', exp.id, 'company', v)} />
                    <Input label="Startdatum" type="month" value={exp.startDate} onChange={v => updateItem<Experience>('experience', exp.id, 'startDate', v)} />
                    <div className="flex flex-col"><Input label="Enddatum" type="month" value={exp.endDate} onChange={v => updateItem<Experience>('experience', exp.id, 'endDate', v)} disabled={exp.current} /><label className="flex items-center mt-2 text-xs text-gray-600"><input type="checkbox" checked={exp.current} onChange={(e) => updateItem<Experience>('experience', exp.id, 'current', e.target.checked)} className="mr-1" /> Aktuell</label></div>
                    <Input label="Ort" value={exp.location} onChange={v => updateItem<Experience>('experience', exp.id, 'location', v)} />
                </div>
                <div>
                   <div className="flex justify-between items-center mb-1"><label className="text-xs font-medium text-gray-500">Beschreibung (Aufgaben & Erfolge)</label><button onClick={() => handleAIExperience(exp.id, exp.description, exp.position)} disabled={!!loadingAI || !exp.description} className="text-xs text-purple-600 hover:text-purple-800 flex items-center gap-1"><Wand2 size={12}/> AI Optimieren</button></div>
                   <textarea className="w-full h-24 p-2 text-sm border border-gray-300 rounded focus:outline-none focus:border-brand-500" value={exp.description} onChange={(e) => updateItem<Experience>('experience', exp.id, 'description', e.target.value)} placeholder="• Aufgabe 1..." />
                </div>
             </div>
           ))}
           <button onClick={() => addItem('experience')} className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-brand-500 hover:text-brand-500 flex items-center justify-center gap-2"><Plus size={20} /> Eintrag hinzufügen</button>
        </div>
      )}
      {activeSection === 'education' && (
        <div className="space-y-6">
           <div className="flex items-center justify-between border-b pb-2"><h3 className="font-bold text-gray-700">Ausbildung</h3><ReorderButtons onUp={() => moveSection('education', 'up')} onDown={() => moveSection('education', 'down')} /></div>
           {data.education.map((edu) => (
             <div key={edu.id} className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm relative"><button onClick={() => removeItem('education', edu.id)} className="absolute top-4 right-4 text-gray-400 hover:text-red-500"><Trash2 size={18} /></button><div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-2"><Input label="Abschluss / Titel" value={edu.degree} onChange={v => updateItem<Education>('education', edu.id, 'degree', v)} /><Input label="Institution / Schule" value={edu.institution} onChange={v => updateItem<Education>('education', edu.id, 'institution', v)} /><Input label="Startdatum" type="month" value={edu.startDate} onChange={v => updateItem<Education>('education', edu.id, 'startDate', v)} /><Input label="Enddatum" type="month" value={edu.endDate} onChange={v => updateItem<Education>('education', edu.id, 'endDate', v)} /></div></div>
           ))}
           <button onClick={() => addItem('education')} className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-brand-500 hover:text-brand-500 flex items-center justify-center gap-2"><Plus size={20} /> Eintrag hinzufügen</button>
        </div>
      )}
      {activeSection === 'skills' && (<div><div className="flex items-center justify-between border-b pb-2 mb-4"><h3 className="font-bold text-gray-700">Kenntnisse & Fähigkeiten</h3><ReorderButtons onUp={() => moveSection('skills', 'up')} onDown={() => moveSection('skills', 'down')} /></div><div className="grid grid-cols-1 gap-4 mb-6">{data.skills.map((skill) => (<div key={skill.id} className="flex gap-2 items-center"><input className="flex-1 p-2 border rounded" value={skill.name} onChange={(e) => updateItem<Skill>('skills', skill.id, 'name', e.target.value)} placeholder="z.B. React, MS Office" /><select className="p-2 border rounded" value={skill.level} onChange={(e) => updateItem<Skill>('skills', skill.id, 'level', parseInt(e.target.value))}>{[1,2,3,4,5].map(n => <option key={n} value={n}>{n}/5</option>)}</select><button onClick={() => removeItem('skills', skill.id)} className="text-red-400 hover:text-red-600"><Trash2 size={18}/></button></div>))}<button onClick={() => addItem('skills')} className="text-sm text-brand-600 font-medium flex items-center gap-1"><Plus size={16}/> Skill hinzufügen</button></div></div>)}
      {activeSection === 'languages' && (<div><div className="flex items-center justify-between border-b pb-2 mb-4"><h3 className="font-bold text-gray-700">Sprachen</h3><ReorderButtons onUp={() => moveSection('languages', 'up')} onDown={() => moveSection('languages', 'down')} /></div><div className="grid grid-cols-1 gap-4 border-t pt-4">{data.languages.map((lang) => (<div key={lang.id} className="flex gap-2 items-center"><input className="flex-1 p-2 border rounded" value={lang.name} onChange={(e) => updateItem<Language>('languages', lang.id, 'name', e.target.value)} placeholder="Sprache (z.B. Englisch)" /><input className="flex-1 p-2 border rounded" value={lang.level} onChange={(e) => updateItem<Language>('languages', lang.id, 'level', e.target.value)} placeholder="Niveau (z.B. C1)" /><button onClick={() => removeItem('languages', lang.id)} className="text-red-400 hover:text-red-600"><Trash2 size={18}/></button></div>))}<button onClick={() => addItem('languages')} className="text-sm text-brand-600 font-medium flex items-center gap-1"><Plus size={16}/> Sprache hinzufügen</button></div></div>)}
      {data.customSections.map(section => { if (activeSection !== section.id) return null; return (<div key={section.id} className="space-y-6"><div className="flex justify-between items-center bg-gray-50 p-3 rounded-lg border border-gray-200"><div className="w-full mr-4"><label className="text-xs uppercase font-bold text-gray-400">Abschnittstitel</label><input value={section.title} onChange={(e) => updateCustomSectionTitle(section.id, e.target.value)} className="w-full bg-transparent font-bold text-lg focus:outline-none border-b border-transparent hover:border-gray-300 focus:border-brand-500" /></div><div className="flex items-center gap-4"><ReorderButtons onUp={() => moveSection(section.id, 'up')} onDown={() => moveSection(section.id, 'down')} /><button onClick={() => removeCustomSection(section.id)} className="text-red-500 hover:bg-red-50 p-2 rounded-lg text-sm flex items-center gap-2 whitespace-nowrap"><Trash2 size={16}/></button></div></div>{section.items.map(item => (<div key={item.id} className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm relative"><button onClick={() => removeCustomItem(section.id, item.id)} className="absolute top-4 right-4 text-gray-400 hover:text-red-500"><Trash2 size={18} /></button><div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3"><Input label="Titel" value={item.title} onChange={v => updateCustomItem(section.id, item.id, 'title', v)} /><Input label="Untertitel" value={item.subtitle} onChange={v => updateCustomItem(section.id, item.id, 'subtitle', v)} /><Input label="Datum / Jahr" value={item.dateStr || ''} onChange={v => updateCustomItem(section.id, item.id, 'dateStr', v)} /></div><Input label="Beschreibung" value={item.description || ''} onChange={v => updateCustomItem(section.id, item.id, 'description', v)} /></div>))}<button onClick={() => addCustomItem(section.id)} className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-brand-500 hover:text-brand-500 flex items-center justify-center gap-2"><Plus size={20} /> Eintrag hinzufügen zu {section.title}</button></div>)})}
    </div>
  );
};

const ReorderButtons: React.FC<{ onUp: () => void; onDown: () => void }> = ({ onUp, onDown }) => (
    <div className="flex items-center bg-gray-100 rounded-lg p-1 gap-1">
        <button onClick={onUp} className="p-1 hover:bg-white rounded hover:shadow text-gray-600" title="Nach oben"><ArrowUp size={14}/></button>
        <button onClick={onDown} className="p-1 hover:bg-white rounded hover:shadow text-gray-600" title="Nach unten"><ArrowDown size={14}/></button>
    </div>
);


interface CoverLetterEditorProps {
  data: CoverLetterData;
  resumeData: ResumeData;
  onChange: (data: CoverLetterData) => void;
}

export const CoverLetterEditor: React.FC<CoverLetterEditorProps> = ({ data, resumeData, onChange }) => {
  const [loading, setLoading] = useState(false);
  const [jobDescription, setJobDescription] = useState('');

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
      
       <div className="mb-4">
        <label className="block text-xs font-medium text-gray-400 mb-1 uppercase tracking-wide">Dokumentenname</label>
        <div className="flex items-center gap-2">
           <Edit2 size={16} className="text-gray-400"/>
           <input value={data.title} onChange={(e) => onChange({...data, title: e.target.value})} className="font-bold text-gray-800 border-b border-transparent hover:border-gray-300 focus:border-brand-500 focus:outline-none w-full" />
        </div>
      </div>

      <div className="p-4 bg-purple-50 border border-purple-100 rounded-lg space-y-3">
        <h3 className="font-bold text-purple-800 flex items-center gap-2"><Sparkles size={16}/> AI Texter</h3>
        <div>
           <label className="block text-xs font-bold text-purple-700 mb-1 flex items-center gap-1"><Briefcase size={12}/> Stellenanzeige einfügen</label>
           <textarea className="w-full h-24 p-2 text-sm border border-purple-200 rounded focus:outline-none focus:border-purple-500 placeholder-purple-300" placeholder="Kopieren Sie hier den Text der Stellenanzeige hinein. Die KI passt das Anschreiben darauf an." value={jobDescription} onChange={(e) => setJobDescription(e.target.value)} />
        </div>
        <button onClick={handleAIGenerate} disabled={loading} className="w-full bg-purple-600 text-white py-2 rounded-md hover:bg-purple-700 transition disabled:opacity-50 font-medium">{loading ? 'Generiere Text...' : 'Anschreiben generieren'}</button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        <Input label="Empfänger Name" value={data.recipientName} onChange={v => update('recipientName', v)} placeholder="z.B. Frau Müller" />
        <Input label="Firma" value={data.recipientCompany} onChange={v => update('recipientCompany', v)} placeholder="z.B. Tech Corp GmbH" />
        <Input label="Empfänger Adresse" value={data.recipientAddress} onChange={v => update('recipientAddress', v)} />
        <Input label="Betreff" value={data.subject} onChange={v => update('subject', v)} placeholder="z.B. Bewerbung als Web Developer" />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Inhalt (Inkl. Anrede & Gruß)</label>
        <textarea className="w-full h-96 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-transparent font-serif leading-relaxed" value={data.content} onChange={(e) => update('content', e.target.value)} placeholder="Sehr geehrte..." />
      </div>
      
      {/* Signature Section */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 mt-6">
          <div className="flex justify-between items-center mb-4">
             <label className="block text-sm font-bold text-gray-700 flex items-center gap-2"><PenTool size={16}/> Digitale Unterschrift</label>
             {data.senderInfo.signatureUrl && <button onClick={() => updateSenderInfo('signatureUrl', undefined)} className="text-xs text-red-500 hover:underline">Unterschrift entfernen</button>}
          </div>
          
          {data.senderInfo.signatureUrl ? (
              <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg flex justify-center">
                  <img src={data.senderInfo.signatureUrl} alt="Signature" className="h-16 object-contain mix-blend-multiply" />
              </div>
          ) : (
             <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:bg-gray-50 transition cursor-pointer relative">
                 <input type="file" accept="image/*" onChange={handleSignatureUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
                 <Upload className="mx-auto text-gray-400 mb-2" size={24}/>
                 <p className="text-sm text-gray-500 font-medium">Bild der Unterschrift hochladen</p>
                 <p className="text-xs text-gray-400 mt-1">Transparenter Hintergrund empfohlen (PNG)</p>
             </div>
          )}
      </div>
    </div>
  );
};

const Input: React.FC<{ label: string; value: string; onChange: (val: string) => void; type?: string; placeholder?: string; disabled?: boolean; }> = ({ label, value, onChange, type = "text", placeholder, disabled }) => (
  <div className="w-full"><label className="block text-xs font-medium text-gray-500 mb-1 uppercase tracking-wide">{label}</label><input type={type} value={value} onChange={(e) => onChange(e.target.value)} className="w-full p-2 text-sm border border-gray-300 rounded focus:outline-none focus:border-brand-500 disabled:bg-gray-100" placeholder={placeholder} disabled={disabled} /></div>
);
