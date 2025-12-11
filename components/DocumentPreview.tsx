import React from 'react';
import { ResumeData, CoverLetterData, TemplateType, DesignSettings } from '../types';
import { Mail, Phone, MapPin, Globe } from 'lucide-react';

interface Props {
  type: 'resume' | 'cover-letter';
  resumeData?: ResumeData;
  coverLetterData?: CoverLetterData;
  template: TemplateType;
  design: DesignSettings;
}

const DocumentPreview: React.FC<Props> = ({ type, resumeData, coverLetterData, template, design }) => {
  
  if (type === 'resume' && !resumeData) return null;
  if (type === 'cover-letter' && !coverLetterData) return null;

  const rData = resumeData as ResumeData;
  const clData = coverLetterData as CoverLetterData;

  // Font Classes
  const fontClass = 
    design.font === 'serif' ? 'font-serif' : 
    design.font === 'mono' ? 'font-mono' : 'font-sans';

  // Sizing mappings
  const baseTextSize = design.size === 'small' ? 'text-xs' : design.size === 'medium' ? 'text-sm' : 'text-base';
  const headingSize = design.size === 'small' ? 'text-lg' : design.size === 'medium' ? 'text-xl' : 'text-2xl';
  const smallTextSize = design.size === 'small' ? 'text-[10px]' : design.size === 'medium' ? 'text-xs' : 'text-sm';
  
  // Dynamic Theme Color Style
  const themeStyle = { '--theme-color': design.color } as React.CSSProperties;

  // Standard Margin Class (Used inside the container)
  const contentPadding = "p-[20mm] pt-[20mm]"; 

  // --- TEMPLATES ---

  const ModernResume = () => (
    <div className={`flex flex-col h-full text-gray-800`}>
        {/* Header - Not breaking */}
        <header className={`bg-gray-100 ${contentPadding} pb-6 border-b-4`} style={{ borderColor: 'var(--theme-color)' }}>
            <div className="flex justify-between items-start">
                <div>
                    <h1 className={`${headingSize} font-bold uppercase mb-2`} style={{ color: 'var(--theme-color)' }}>{rData.personalInfo.fullName}</h1>
                    <p className={`${design.size === 'small' ? 'text-sm' : 'text-lg'} text-gray-600 uppercase tracking-widest font-medium`}>{rData.personalInfo.jobTitle}</p>
                </div>
                {rData.personalInfo.photoUrl && (
                    <img src={rData.personalInfo.photoUrl} alt="Profile" className="w-24 h-24 object-cover rounded-md shadow-sm border-2 border-white"/>
                )}
            </div>
            
            <div className={`flex flex-wrap gap-4 mt-6 ${smallTextSize} text-gray-600`}>
                <div className="flex items-center gap-2"><Mail size={14} className="text-[var(--theme-color)]"/> {rData.personalInfo.email}</div>
                <div className="flex items-center gap-2"><Phone size={14} className="text-[var(--theme-color)]"/> {rData.personalInfo.phone}</div>
                <div className="flex items-center gap-2"><MapPin size={14} className="text-[var(--theme-color)]"/> {rData.personalInfo.address}</div>
                {rData.personalInfo.website && <div className="flex items-center gap-2"><Globe size={14} className="text-[var(--theme-color)]"/> {rData.personalInfo.website}</div>}
            </div>
        </header>

        <div className={`${contentPadding} pt-8 flex-1`}>
             {rData.sectionOrder.map(secId => {
                  const styles = {
                      title: "text-md font-bold uppercase mb-3 flex items-center gap-2 border-b pb-1 break-after-avoid",
                      item: "font-bold text-gray-800",
                      sub: "text-gray-600 font-medium text-[0.9em] mb-1",
                      date: "text-[0.9em] text-gray-500 font-medium whitespace-nowrap",
                      desc: "text-gray-700 leading-relaxed text-justify",
                      // Critical: break-inside-avoid prevents this section from being split awkwardly
                      container: "mb-8 break-inside-avoid"
                  };
                  const titleStyle = { color: 'var(--theme-color)', borderColor: 'var(--theme-color)' };

                  if (secId === 'summary' && rData.summary) {
                      return (
                        <section key="summary" className={styles.container}>
                             <h3 className={styles.title} style={titleStyle}>Profil</h3>
                             <p className={styles.desc}>{rData.summary}</p>
                        </section>
                      )
                  }

                  if (secId === 'skills' && rData.skills.length > 0) {
                      return (
                        <section key="skills" className={styles.container}>
                             <h3 className={styles.title} style={titleStyle}>Kenntnisse</h3>
                             <div className="flex flex-wrap gap-2">
                                {rData.skills.map(skill => (
                                    <span key={skill.id} className="bg-gray-100 text-gray-800 px-3 py-1 rounded text-sm font-medium">{skill.name}</span>
                                ))}
                             </div>
                        </section>
                      )
                  }

                   if (secId === 'languages' && rData.languages.length > 0) {
                      return (
                        <section key="languages" className={styles.container}>
                             <h3 className={styles.title} style={titleStyle}>Sprachen</h3>
                             <div className="flex flex-wrap gap-x-6 gap-y-2">
                                {rData.languages.map(l => (
                                    <span key={l.id} className="text-gray-800">{l.name} <span className="text-gray-500 italic">({l.level})</span></span>
                                ))}
                             </div>
                        </section>
                      )
                  }

                  if (secId === 'experience' || secId === 'education' || rData.customSections.some(s => s.id === secId)) {
                        const custom = rData.customSections.find(s => s.id === secId);
                        const title = secId === 'experience' ? 'Berufserfahrung' : secId === 'education' ? 'Ausbildung' : custom?.title;
                        const items: any[] = secId === 'experience' ? rData.experience : secId === 'education' ? rData.education : custom?.items || [];
                        
                        if (items.length === 0) return null;

                        return (
                           <section key={secId} className="mb-8">
                               <h2 className={styles.title} style={titleStyle}>{title}</h2>
                               <div className="space-y-5">
                                   {items.map((item: any) => (
                                       /* 
                                         break-inside-avoid: 
                                         This is the logic that pushes content to Page 2 if it doesn't fit on Page 1. 
                                       */
                                       <div key={item.id} className="break-inside-avoid">
                                           <div className="flex justify-between items-baseline mb-1">
                                               <h3 className={styles.item}>{item.position || item.degree || item.title}</h3>
                                               <span className={styles.date}>{item.startDate ? `${item.startDate} – ${item.current ? 'Heute' : item.endDate}` : item.dateStr}</span>
                                           </div>
                                           <div className={styles.sub}>{item.company || item.institution || item.subtitle} {item.location ? `| ${item.location}` : ''}</div>
                                           {item.description && <p className={styles.desc}>{item.description}</p>}
                                       </div>
                                   ))}
                               </div>
                           </section>
                        )
                 }
                 return null;
             })}
        </div>
    </div>
  );

  const ClassicResume = () => (
    <div className={`h-full text-gray-900 ${contentPadding}`}>
        {/* Centered Header */}
        <header className="text-center border-b border-gray-300 pb-6 mb-8">
             <h1 className={`${headingSize} font-bold uppercase tracking-wider mb-2`} style={{ color: 'var(--theme-color)' }}>{rData.personalInfo.fullName}</h1>
             <p className="text-lg text-gray-600 mb-4">{rData.personalInfo.jobTitle}</p>
             <div className={`flex justify-center flex-wrap gap-4 text-gray-600 ${smallTextSize}`}>
                <span>{rData.personalInfo.address}</span>
                <span>•</span>
                <span>{rData.personalInfo.email}</span>
                <span>•</span>
                <span>{rData.personalInfo.phone}</span>
             </div>
        </header>

         {rData.sectionOrder.map(secId => {
                  const styles = {
                      title: "text-sm font-bold uppercase mb-4 tracking-widest text-gray-500 break-after-avoid",
                      item: "font-bold text-gray-900 text-lg",
                      sub: "text-gray-700 font-serif italic mb-1",
                      date: "text-gray-500 text-sm font-medium text-right min-w-[100px]",
                      desc: "text-gray-700 leading-relaxed text-justify",
                      container: "mb-8 break-inside-avoid"
                  };

                  if (secId === 'summary' && rData.summary) {
                      return (
                        <section key="summary" className={styles.container}>
                             <h3 className={styles.title}>Profil</h3>
                             <p className="italic text-gray-700 border-l-2 pl-4" style={{borderColor: 'var(--theme-color)'}}>{rData.summary}</p>
                        </section>
                      )
                  }
                  
                   if (secId === 'skills' && rData.skills.length > 0) {
                      return (
                        <section key="skills" className={styles.container}>
                             <h3 className={styles.title}>Kompetenzen</h3>
                             <div className="grid grid-cols-2 gap-2">
                                {rData.skills.map(skill => (
                                    <div key={skill.id} className="flex justify-between border-b border-dotted border-gray-300 pb-1 break-inside-avoid">
                                        <span className="font-medium">{skill.name}</span>
                                        <span className="text-gray-500 text-xs">{'★'.repeat(skill.level)}{'☆'.repeat(5-skill.level)}</span>
                                    </div>
                                ))}
                             </div>
                        </section>
                      )
                  }

                   if (secId === 'languages' && rData.languages.length > 0) {
                      return (
                        <section key="languages" className={styles.container}>
                             <h3 className={styles.title}>Sprachen</h3>
                             <div className="flex gap-6 flex-wrap">
                                {rData.languages.map(l => (
                                    <span key={l.id} className="font-medium break-inside-avoid">{l.name}: <span className="font-normal text-gray-600">{l.level}</span></span>
                                ))}
                             </div>
                        </section>
                      )
                  }

                  if (secId === 'experience' || secId === 'education' || rData.customSections.some(s => s.id === secId)) {
                        const custom = rData.customSections.find(s => s.id === secId);
                        const title = secId === 'experience' ? 'Beruflicher Werdegang' : secId === 'education' ? 'Ausbildung' : custom?.title;
                        const items: any[] = secId === 'experience' ? rData.experience : secId === 'education' ? rData.education : custom?.items || [];
                        
                        if (items.length === 0) return null;

                        return (
                           <section key={secId} className="mb-8">
                               <h2 className={styles.title}>{title}</h2>
                               <div className="space-y-6">
                                   {items.map((item: any) => (
                                       <div key={item.id} className="break-inside-avoid">
                                           <div className="flex justify-between items-baseline mb-1">
                                               <div>
                                                    <h3 className={styles.item} style={{color: 'var(--theme-color)'}}>{item.position || item.degree || item.title}</h3>
                                                    <div className={styles.sub}>{item.company || item.institution || item.subtitle}</div>
                                               </div>
                                               <span className={styles.date}>{item.startDate ? `${item.startDate} – ${item.current ? 'Heute' : item.endDate}` : item.dateStr}</span>
                                           </div>
                                           {item.description && <p className={styles.desc}>{item.description}</p>}
                                       </div>
                                   ))}
                               </div>
                           </section>
                        )
                 }
                 return null;
         })}
    </div>
  );

  const MinimalistResume = () => (
     <div className={`h-full text-gray-800 ${contentPadding}`}>
        <div className="flex justify-between items-end border-b border-gray-900 pb-6 mb-10">
            <div>
                 <h1 className={`${headingSize} font-light uppercase tracking-[0.15em] mb-2`}>{rData.personalInfo.fullName}</h1>
                 <p className="text-gray-500 uppercase tracking-widest text-sm">{rData.personalInfo.jobTitle}</p>
            </div>
            <div className="text-right text-xs text-gray-400 uppercase tracking-wider leading-relaxed">
                <div>{rData.personalInfo.email}</div>
                <div>{rData.personalInfo.phone}</div>
                <div>{rData.personalInfo.address}</div>
            </div>
        </div>

        <div className="grid grid-cols-[1fr_3fr] gap-10">
             {/* Sidebar (Left) */}
             <div className="space-y-8">
                 {rData.skills.length > 0 && (
                    <section className="break-inside-avoid">
                        <h3 className="font-bold uppercase text-xs tracking-widest mb-4">Skills</h3>
                        <ul className="space-y-2 text-sm">
                            {rData.skills.map(s => <li key={s.id} className="text-gray-600">{s.name}</li>)}
                        </ul>
                    </section>
                 )}
                 {rData.languages.length > 0 && (
                    <section className="break-inside-avoid">
                        <h3 className="font-bold uppercase text-xs tracking-widest mb-4">Sprachen</h3>
                        <ul className="space-y-2 text-sm">
                            {rData.languages.map(l => <li key={l.id} className="text-gray-600">{l.name} <span className="text-xs text-gray-400 block">{l.level}</span></li>)}
                        </ul>
                    </section>
                 )}
             </div>

             {/* Main (Right) */}
             <div className="space-y-10">
                  {rData.sectionOrder.map(secId => {
                        if (secId === 'skills' || secId === 'languages') return null;

                        const styles = {
                            title: "font-bold uppercase text-xs tracking-widest mb-6 break-after-avoid",
                            item: "font-bold text-gray-900",
                            sub: "text-sm text-gray-500 uppercase tracking-wide mb-2 block",
                            desc: "text-gray-600 text-sm leading-relaxed",
                            container: "mb-10 break-inside-avoid"
                        };

                        if (secId === 'summary' && rData.summary) {
                            return (
                                <section key="summary" className={styles.container}>
                                    <h3 className={styles.title}>Profil</h3>
                                    <p className={styles.desc}>{rData.summary}</p>
                                </section>
                            )
                        }

                        if (secId === 'experience' || secId === 'education' || rData.customSections.some(s => s.id === secId)) {
                                const custom = rData.customSections.find(s => s.id === secId);
                                const title = secId === 'experience' ? 'Erfahrung' : secId === 'education' ? 'Ausbildung' : custom?.title;
                                const items: any[] = secId === 'experience' ? rData.experience : secId === 'education' ? rData.education : custom?.items || [];
                                
                                if (items.length === 0) return null;

                                return (
                                <section key={secId} className="mb-10">
                                    <h3 className={styles.title}>{title}</h3>
                                    <div className="space-y-8">
                                        {items.map((item: any) => (
                                            <div key={item.id} className="break-inside-avoid">
                                                <div className="flex justify-between items-baseline">
                                                    <h4 className={styles.item}>{item.position || item.degree || item.title}</h4>
                                                    <span className="text-xs text-gray-400 font-mono">{item.startDate ? `${item.startDate} – ${item.current ? 'Heute' : item.endDate}` : item.dateStr}</span>
                                                </div>
                                                <span className={styles.sub}>{item.company || item.institution || item.subtitle}</span>
                                                {item.description && <p className={styles.desc}>{item.description}</p>}
                                            </div>
                                        ))}
                                    </div>
                                </section>
                                )
                        }
                        return null;
                  })}
             </div>
        </div>
     </div>
  );

  // --- ANCHREIBEN TEMPLATE ---
  const CoverLetterTemplate = () => (
      <div className={`h-full text-gray-900 ${contentPadding} flex flex-col`}>
         {/* Sender Header */}
         <header className="border-b border-gray-200 pb-6 mb-12 flex justify-between items-start break-inside-avoid">
             <div>
                <h1 className="font-bold text-xl uppercase tracking-wide" style={{ color: 'var(--theme-color)' }}>{clData.senderInfo.fullName}</h1>
                <p className="text-sm text-gray-500 mt-1">{clData.senderInfo.jobTitle}</p>
             </div>
             <div className="text-right text-xs text-gray-500 leading-relaxed">
                <p>{clData.senderInfo.address}</p>
                <p>{clData.senderInfo.phone}</p>
                <p>{clData.senderInfo.email}</p>
             </div>
         </header>

         {/* Recipient */}
         <section className="mb-12 text-sm leading-relaxed ml-2 break-inside-avoid">
             <p className="font-bold">{clData.recipientCompany}</p>
             <p>{clData.recipientName}</p>
             <p className="whitespace-pre-line">{clData.recipientAddress}</p>
         </section>

         {/* Date */}
         <div className="text-right mb-8 text-sm">
            {clData.senderInfo.birthPlace || 'Berlin'}, den {new Date().toLocaleDateString('de-DE', { year: 'numeric', month: 'long', day: 'numeric' })}
         </div>

         {/* Subject */}
         <div className="font-bold mb-6 text-lg break-inside-avoid">
            {clData.subject}
         </div>

         {/* Content */}
         <div className="font-serif text-gray-700 leading-relaxed text-justify space-y-4 mb-8 whitespace-pre-line">
            {clData.salutation}
            {'\n\n'}
            {clData.content}
         </div>

         {/* Sign off */}
         <div className="mt-4 mb-12 break-inside-avoid">
            <p className="mb-8">Mit freundlichen Grüßen,</p>
            <p className="font-bold">{clData.senderInfo.fullName}</p>
         </div>

         {/* Footer / Attachments */}
         <div className="mt-auto pt-8 border-t border-gray-100 text-xs text-gray-400 break-inside-avoid">
             Anlagen
         </div>
      </div>
  );

  return (
    <div className="document-viewer" style={themeStyle}>
      {/* 
        A4 PAGE CONTAINER 
        We use a repeating background in CSS to simulate multiple pages.
      */}
      <div className={`A4-page ${fontClass} ${baseTextSize}`}>
         {type === 'resume' && template === 'modern' && <ModernResume />}
         {type === 'resume' && template === 'classic' && <ClassicResume />}
         {type === 'resume' && template === 'minimalist' && <MinimalistResume />}
         {type === 'resume' && template === 'professional' && <ModernResume />} 
         {type === 'resume' && template === 'creative' && <ModernResume />} 
         {type === 'resume' && template === 'executive' && <ClassicResume />}
         
         {type === 'cover-letter' && <CoverLetterTemplate />}
      </div>
    </div>
  );
};

export default DocumentPreview;