
import React from 'react';
import { ResumeData, CoverLetterData, TemplateType } from '../types';
import { Mail, Phone, MapPin, Globe } from 'lucide-react';

interface Props {
  type: 'resume' | 'cover-letter';
  resumeData?: ResumeData;
  coverLetterData?: CoverLetterData;
  template: TemplateType;
}

const DocumentPreview: React.FC<Props> = ({ type, resumeData, coverLetterData, template }) => {
  
  if (type === 'resume' && !resumeData) return null;
  if (type === 'cover-letter' && !coverLetterData) return null;

  // Safe access helpers
  const rData = resumeData as ResumeData;
  const clData = coverLetterData as CoverLetterData;

  // Helper to render section based on ID
  const renderSection = (sectionId: string, styles: { title: string, item: string, sub: string, date: string, desc: string }) => {
      if (sectionId === 'summary' && rData.summary) {
          return (
            <section key="summary" className="mb-6">
                <h3 className={styles.title}>Profil</h3>
                <p className={styles.desc}>{rData.summary}</p>
            </section>
          )
      }
      if (sectionId === 'experience' && rData.experience.length > 0) {
        return (
            <section key="experience" className="mb-6">
                <h3 className={styles.title}>Berufserfahrung</h3>
                <div className="space-y-4">
                    {rData.experience.map(exp => (
                        <div key={exp.id}>
                             <div className="flex justify-between items-baseline mb-1">
                                <h4 className={styles.item}>{exp.position}</h4>
                                <span className={styles.date}>{exp.startDate} - {exp.current ? 'Heute' : exp.endDate}</span>
                             </div>
                             <div className={styles.sub}>{exp.company}, {exp.location}</div>
                             <p className={styles.desc}>{exp.description}</p>
                        </div>
                    ))}
                </div>
            </section>
        )
      }
      if (sectionId === 'education' && rData.education.length > 0) {
          return (
             <section key="education" className="mb-6">
                <h3 className={styles.title}>Ausbildung</h3>
                <div className="space-y-4">
                  {rData.education.map(edu => (
                    <div key={edu.id}>
                        <div className="flex justify-between items-baseline mb-1">
                          <h4 className={styles.item}>{edu.degree}</h4>
                          <span className={styles.date}>{edu.startDate} - {edu.endDate}</span>
                        </div>
                        <div className={styles.sub}>{edu.institution}, {edu.location}</div>
                        {edu.description && <p className={styles.desc}>{edu.description}</p>}
                    </div>
                  ))}
                </div>
             </section>
          )
      }
      if (sectionId === 'skills' && rData.skills.length > 0) {
          return (
             <section key="skills" className="mb-6">
                <h3 className={styles.title}>Kenntnisse</h3>
                <div className="flex flex-wrap gap-2">
                    {rData.skills.map(skill => (
                    <span key={skill.id} className="bg-gray-100 text-gray-800 px-2 py-1 rounded text-xs border border-gray-200">{skill.name} ({skill.level}/5)</span>
                    ))}
                </div>
             </section>
          )
      }
      if (sectionId === 'languages' && rData.languages.length > 0) {
        return (
           <section key="languages" className="mb-6">
              <h3 className={styles.title}>Sprachen</h3>
              <div className="space-y-1">
                {rData.languages.map(lang => (
                    <div key={lang.id} className="text-sm">{lang.name} <span className="text-gray-500 italic">- {lang.level}</span></div>
                ))}
              </div>
           </section>
        )
      }
      
      const customSection = rData.customSections.find(s => s.id === sectionId);
      if (customSection) {
          return (
            <section key={sectionId} className="mb-6">
                <h3 className={styles.title}>{customSection.title}</h3>
                <div className="space-y-4">
                    {customSection.items.map(item => (
                        <div key={item.id}>
                           {(item.title || item.dateStr) ? (
                                <div className="flex justify-between items-baseline mb-1">
                                    <h4 className={styles.item}>{item.title}</h4>
                                    <span className={styles.date}>{item.dateStr}</span>
                                </div>
                           ) : null}
                           {item.subtitle && <div className={styles.sub}>{item.subtitle}</div>}
                           {item.description && <p className={styles.desc}>{item.description}</p>}
                        </div>
                    ))}
                </div>
            </section>
          )
      }
      return null;
  };


  // --- Modern Template ---
  const ModernResume = () => (
    <div className="flex h-full text-sm">
      {/* Sidebar - Fixed Content in Modern */}
      <div className="w-1/3 bg-slate-800 text-white p-8 flex flex-col gap-6">
        <div className="text-center">
          {rData.personalInfo.photoUrl ? (
             <img src={rData.personalInfo.photoUrl} alt="Profile" className="w-32 h-32 rounded-full mx-auto object-cover border-4 border-slate-600 mb-4"/>
          ) : (
            <div className="w-32 h-32 rounded-full mx-auto bg-slate-600 flex items-center justify-center text-4xl font-bold mb-4">
              {rData.personalInfo.fullName.charAt(0)}
            </div>
          )}
          <h2 className="text-xl font-bold uppercase tracking-wider">Kontaktdaten</h2>
        </div>

        <div className="space-y-3 text-slate-300">
          <div className="flex items-center gap-2">
            <Mail size={16} /> <span className="break-all">{rData.personalInfo.email}</span>
          </div>
          <div className="flex items-center gap-2">
            <Phone size={16} /> <span>{rData.personalInfo.phone}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin size={16} /> <span>{rData.personalInfo.address}</span>
          </div>
          {rData.personalInfo.website && (
            <div className="flex items-center gap-2">
              <Globe size={16} /> <span>{rData.personalInfo.website}</span>
            </div>
          )}
        </div>

        {/* Fixed Skills/Languages in Sidebar for Modern Look */}
        <div>
          <h2 className="text-xl font-bold uppercase tracking-wider border-b border-slate-600 pb-2 mb-4">Kenntnisse</h2>
          <div className="flex flex-wrap gap-2">
            {rData.skills.map(skill => (
              <span key={skill.id} className="bg-slate-700 px-2 py-1 rounded text-xs">{skill.name}</span>
            ))}
          </div>
        </div>
        <div>
          <h2 className="text-xl font-bold uppercase tracking-wider border-b border-slate-600 pb-2 mb-4">Sprachen</h2>
          <div className="space-y-2">
            {rData.languages.map(lang => (
              <div key={lang.id} className="flex justify-between">
                <span>{lang.name}</span>
                <span className="text-slate-400 text-xs">{lang.level}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content - Dynamic Order */}
      <div className="w-2/3 p-8 bg-white text-slate-800">
        <header className="mb-8 border-b-2 border-slate-800 pb-6">
          <h1 className="text-4xl font-bold uppercase text-slate-900 mb-2">{rData.personalInfo.fullName}</h1>
          <p className="text-xl text-slate-600 uppercase tracking-widest">{rData.personalInfo.jobTitle}</p>
        </header>

        {/* Dynamic Section Renderer for Modern */}
        {rData.sectionOrder.map(secId => {
             // Skip sections already in sidebar
            if (secId === 'skills' || secId === 'languages') return null;
            
            // Custom styles for Modern
            const styles = {
                title: "text-xl font-bold text-slate-800 uppercase mb-6 flex items-center gap-2",
                item: "font-bold text-lg",
                sub: "text-slate-700 font-medium mb-2",
                date: "text-sm font-medium text-slate-500",
                desc: "text-slate-600 whitespace-pre-line text-sm"
            };

            // Modern specific overrides for timeline look
            if (secId === 'experience' || secId === 'education' || rData.customSections.some(s => s.id === secId)) {
                // We use local logic to get data to replicate the timeline look
                if (secId === 'experience' && rData.experience.length > 0) {
                     return (
                        <section key={secId} className="mb-8">
                            <h3 className={styles.title}>Berufserfahrung</h3>
                            <div className="space-y-6">
                                {rData.experience.map(exp => (
                                <div key={exp.id} className="relative pl-6 border-l-2 border-slate-200">
                                    <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-slate-800"></div>
                                    <div className="flex justify-between items-baseline mb-1">
                                    <h4 className="font-bold text-lg">{exp.position}</h4>
                                    <span className="text-sm font-medium text-slate-500">{exp.startDate} - {exp.current ? 'Heute' : exp.endDate}</span>
                                    </div>
                                    <div className="text-slate-700 font-medium mb-2">{exp.company}, {exp.location}</div>
                                    <p className="text-slate-600 whitespace-pre-line text-sm">{exp.description}</p>
                                </div>
                                ))}
                            </div>
                        </section>
                     )
                }
                 if (secId === 'education' && rData.education.length > 0) {
                     return (
                        <section key={secId} className="mb-8">
                            <h3 className={styles.title}>Ausbildung</h3>
                            <div className="space-y-6">
                                {rData.education.map(edu => (
                                <div key={edu.id} className="relative pl-6 border-l-2 border-slate-200">
                                    <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-slate-300"></div>
                                    <div className="flex justify-between items-baseline mb-1">
                                    <h4 className="font-bold text-lg">{edu.degree}</h4>
                                    <span className="text-sm font-medium text-slate-500">{edu.startDate} - {edu.endDate}</span>
                                    </div>
                                    <div className="text-slate-700 font-medium mb-1">{edu.institution}, {edu.location}</div>
                                    {edu.description && <p className="text-slate-600 text-sm">{edu.description}</p>}
                                </div>
                                ))}
                            </div>
                        </section>
                     )
                }
                const custom = rData.customSections.find(s => s.id === secId);
                if (custom) {
                    return (
                        <section key={secId} className="mb-8">
                            <h3 className={styles.title}>{custom.title}</h3>
                            <div className="space-y-6">
                                {custom.items.map(item => (
                                <div key={item.id} className="relative pl-6 border-l-2 border-slate-200">
                                    <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-slate-400"></div>
                                    {(item.title || item.dateStr) && (
                                        <div className="flex justify-between items-baseline mb-1">
                                            <h4 className="font-bold text-lg">{item.title}</h4>
                                            <span className="text-sm font-medium text-slate-500">{item.dateStr}</span>
                                        </div>
                                    )}
                                    <div className="text-slate-700 font-medium mb-1">{item.subtitle}</div>
                                    {item.description && <p className="text-slate-600 text-sm">{item.description}</p>}
                                </div>
                                ))}
                            </div>
                        </section>
                    )
                }
            }

            return renderSection(secId, styles);
        })}

      </div>
    </div>
  );

  const ClassicResume = () => (
    <div className="p-12 h-full bg-white font-serif text-gray-900">
      <header className="border-b-2 border-gray-900 pb-6 mb-8 flex justify-between items-start">
        <div className="flex-1">
          <h1 className="text-4xl font-bold mb-2">{rData.personalInfo.fullName}</h1>
          <p className="text-xl italic text-gray-700 mb-4">{rData.personalInfo.jobTitle}</p>
          <div className="text-sm leading-relaxed text-gray-600">
             <p>{rData.personalInfo.address}</p>
             <p>{rData.personalInfo.phone} | {rData.personalInfo.email}</p>
             {rData.personalInfo.birthDate && <p>Geboren am {rData.personalInfo.birthDate} in {rData.personalInfo.birthPlace}</p>}
          </div>
        </div>
        
        {/* Photo for Classic Template */}
        {rData.personalInfo.photoUrl && (
            <div className="ml-6">
                <img 
                    src={rData.personalInfo.photoUrl} 
                    alt={rData.personalInfo.fullName} 
                    className="w-28 h-32 object-cover border border-gray-300 shadow-sm"
                />
            </div>
        )}
      </header>

      {/* Dynamic Sections */}
      {rData.sectionOrder.map(secId => {
          const styles = {
              title: "text-lg font-bold border-b border-gray-300 mb-4 uppercase tracking-wider",
              item: "font-bold text-lg",
              sub: "italic text-gray-700 mb-1",
              date: "text-sm font-bold text-gray-600 pt-1",
              desc: "text-sm text-gray-700 whitespace-pre-line leading-relaxed"
          };

          // Override for layout specific to Classic (Grid)
          if (secId === 'experience' || secId === 'education' || rData.customSections.some(s => s.id === secId)) {
             const custom = rData.customSections.find(s => s.id === secId);
             const title = secId === 'experience' ? 'Berufserfahrung' : secId === 'education' ? 'Ausbildung' : custom?.title;
             const items: any[] = secId === 'experience' ? rData.experience : secId === 'education' ? rData.education : custom?.items || [];
             
             if (items.length === 0) return null;

             return (
                <section key={secId} className="mb-6">
                    <h2 className={styles.title}>{title}</h2>
                    <div className="space-y-4">
                    {items.map((item: any) => (
                        <div key={item.id} className="grid grid-cols-[1fr_3fr] gap-4">
                        <div className={styles.date}>
                            {item.startDate ? `${item.startDate} – ${item.current ? 'Heute' : item.endDate}` : item.dateStr}
                        </div>
                        <div>
                            {(item.position || item.degree || item.title) && <h3 className={styles.item}>{item.position || item.degree || item.title}</h3>}
                            {(item.company || item.institution || item.subtitle) && <p className={styles.sub}>{item.company || item.institution || item.subtitle} {item.location ? `, ${item.location}` : ''}</p>}
                            {item.description && <p className={styles.desc}>{item.description}</p>}
                        </div>
                        </div>
                    ))}
                    </div>
                </section>
             )
          }

          if (secId === 'skills') {
              return (
                <section key="skills" className="mb-6">
                    <h2 className={styles.title}>Kenntnisse</h2>
                    <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
                        {rData.skills.map(skill => (
                        <li key={skill.id}>{skill.name} <span className="text-gray-400 text-xs ml-1">({skill.level}/5)</span></li>
                        ))}
                    </ul>
                </section>
              )
          }

          return renderSection(secId, styles);
      })}
    </div>
  );

  const MinimalistResume = () => (
    <div className="p-12 h-full bg-white font-sans text-gray-800 relative">
       {/* Photo for Minimalist (Top Right) */}
       {rData.personalInfo.photoUrl && (
            <div className="absolute top-12 right-12">
                <img 
                    src={rData.personalInfo.photoUrl} 
                    alt={rData.personalInfo.fullName} 
                    className="w-24 h-24 object-cover rounded-full grayscale hover:grayscale-0 transition-all duration-500"
                />
            </div>
        )}

       <div className="text-center mb-12">
         <h1 className="text-3xl font-light tracking-[0.2em] uppercase mb-2">{rData.personalInfo.fullName}</h1>
         <div className="h-1 w-20 bg-gray-800 mx-auto mb-4"></div>
         <p className="text-sm text-gray-500 tracking-widest uppercase">{rData.personalInfo.jobTitle}</p>
         <div className="flex justify-center gap-6 mt-4 text-xs text-gray-500 uppercase tracking-widest">
            <span>{rData.personalInfo.email}</span>
            <span>{rData.personalInfo.phone}</span>
            <span>{rData.personalInfo.address}</span>
         </div>
       </div>

       <div className="grid grid-cols-[1fr_2px_2fr] gap-8">
          {/* Left Column (usually Skills/Lang) */}
          <div className="space-y-8 text-right">
             {rData.sectionOrder.map(secId => {
                  if (secId !== 'skills' && secId !== 'languages' && secId !== 'education') return null;
                  
                  if (secId === 'skills') return (
                     <section key="skills">
                        <h3 className="font-bold uppercase text-xs tracking-widest mb-4 text-gray-400">Skills</h3>
                        <div className="flex flex-col gap-2 items-end">
                        {rData.skills.map(s => (
                            <span key={s.id} className="text-sm">{s.name}</span>
                        ))}
                        </div>
                    </section>
                  )
                  if (secId === 'languages') return (
                    <section key="languages">
                        <h3 className="font-bold uppercase text-xs tracking-widest mb-4 text-gray-400">Sprachen</h3>
                        <div className="flex flex-col gap-2 items-end">
                        {rData.languages.map(l => (
                            <span key={l.id} className="text-sm">{l.name} <span className="text-xs text-gray-400">{l.level}</span></span>
                        ))}
                        </div>
                    </section>
                  )
                  // Education works well in left col for minimalist
                  if (secId === 'education') return (
                    <section key="education">
                        <h3 className="font-bold uppercase text-xs tracking-widest mb-4 text-gray-400">Ausbildung</h3>
                        <div className="space-y-4">
                        {rData.education.map(edu => (
                            <div key={edu.id}>
                            <div className="font-bold text-sm">{edu.degree}</div>
                            <div className="text-xs text-gray-500">{edu.institution}</div>
                            <div className="text-xs text-gray-400">{edu.endDate}</div>
                            </div>
                        ))}
                        </div>
                    </section>
                  )
                  return null;
             })}
          </div>

          <div className="bg-gray-100 h-full w-full"></div>

          {/* Right Column (Main) */}
          <div className="space-y-10">
            {rData.sectionOrder.map(secId => {
                 // Skip items handled in left col
                 if (secId === 'skills' || secId === 'languages' || secId === 'education') return null;

                 const styles = {
                     title: "font-bold uppercase text-xs tracking-widest mb-4 text-gray-400",
                     item: "font-bold text-gray-800",
                     sub: "text-xs uppercase tracking-wider text-gray-500 mb-3",
                     date: "text-xs text-gray-400",
                     desc: "text-sm text-gray-600 leading-7"
                 };

                 if (secId === 'experience') {
                     return (
                        <section key="experience">
                            <h3 className={styles.title}>Berufserfahrung</h3>
                            <div className="space-y-8">
                                {rData.experience.map(exp => (
                                <div key={exp.id}>
                                    <div className="flex justify-between items-baseline mb-2">
                                    <h4 className={styles.item}>{exp.position}</h4>
                                    <span className={styles.date}>{exp.startDate} - {exp.current ? 'Present' : exp.endDate}</span>
                                    </div>
                                    <div className={styles.sub}>{exp.company} | {exp.location}</div>
                                    <p className={styles.desc}>{exp.description}</p>
                                </div>
                                ))}
                            </div>
                        </section>
                     )
                 }
                 
                 return renderSection(secId, styles);
            })}
          </div>
       </div>
    </div>
  );

  const ProfessionalResume = () => (
    <div className="h-full bg-white font-roboto text-gray-800 flex flex-col">
        {/* Header Bar */}
        <div className="bg-slate-900 text-white p-8 flex items-center justify-between">
            <div>
                <h1 className="text-3xl font-bold uppercase tracking-wide mb-2">{rData.personalInfo.fullName}</h1>
                <p className="text-lg text-slate-300 font-light">{rData.personalInfo.jobTitle}</p>
            </div>
            {rData.personalInfo.photoUrl && (
                <img 
                    src={rData.personalInfo.photoUrl} 
                    alt="Profile" 
                    className="w-24 h-24 object-cover rounded border-2 border-white shadow-lg"
                />
            )}
        </div>

        <div className="flex flex-1 p-8 gap-8">
            {/* Left Column (Contact & Skills) */}
            <div className="w-1/3 space-y-8 border-r border-gray-100 pr-6">
                <section>
                    <h3 className="text-sm font-bold uppercase text-slate-900 border-b-2 border-slate-900 pb-1 mb-4">Kontakt</h3>
                    <div className="text-sm space-y-2 text-gray-600">
                        <div className="flex items-center gap-2"><Mail size={14}/> {rData.personalInfo.email}</div>
                        <div className="flex items-center gap-2"><Phone size={14}/> {rData.personalInfo.phone}</div>
                        <div className="flex items-center gap-2"><MapPin size={14}/> {rData.personalInfo.address}</div>
                        {rData.personalInfo.website && <div className="flex items-center gap-2"><Globe size={14}/> {rData.personalInfo.website}</div>}
                    </div>
                </section>

                <section>
                    <h3 className="text-sm font-bold uppercase text-slate-900 border-b-2 border-slate-900 pb-1 mb-4">Skills</h3>
                    <div className="space-y-3">
                        {rData.skills.map(skill => (
                            <div key={skill.id}>
                                <div className="flex justify-between text-sm mb-1">
                                    <span className="font-medium">{skill.name}</span>
                                </div>
                                <div className="h-1.5 w-full bg-gray-200 rounded-full">
                                    <div className="h-full bg-slate-900 rounded-full" style={{width: `${(skill.level / 5) * 100}%`}}></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
                
                 <section>
                    <h3 className="text-sm font-bold uppercase text-slate-900 border-b-2 border-slate-900 pb-1 mb-4">Sprachen</h3>
                    <div className="space-y-1 text-sm">
                        {rData.languages.map(l => (
                             <div key={l.id} className="flex justify-between">
                                <span>{l.name}</span>
                                <span className="text-gray-500 italic">{l.level}</span>
                            </div>
                        ))}
                    </div>
                </section>
            </div>

            {/* Right Column (Main Content) */}
            <div className="w-2/3 space-y-6">
                {rData.sectionOrder.map(secId => {
                     if (secId === 'skills' || secId === 'languages') return null; // Handled in left col

                     const styles = {
                        title: "text-lg font-bold text-slate-900 uppercase mb-4 flex items-center gap-2",
                        item: "font-bold text-gray-900",
                        sub: "text-slate-600 font-medium text-sm mb-2",
                        date: "text-sm text-slate-500 font-medium",
                        desc: "text-sm text-gray-700 leading-relaxed"
                     };

                     // Professional Layout Overrides
                     if (secId === 'experience' || secId === 'education' || rData.customSections.some(s => s.id === secId)) {
                        const custom = rData.customSections.find(s => s.id === secId);
                        const title = secId === 'experience' ? 'Berufserfahrung' : secId === 'education' ? 'Ausbildung' : custom?.title;
                        const items: any[] = secId === 'experience' ? rData.experience : secId === 'education' ? rData.education : custom?.items || [];
                        
                        if (items.length === 0) return null;

                        return (
                           <section key={secId}>
                               <h2 className={styles.title}>{title}</h2>
                               <div className="space-y-5">
                                   {items.map((item: any) => (
                                       <div key={item.id} className="group">
                                           <div className="flex justify-between items-baseline mb-1">
                                               <h3 className={styles.item}>{item.position || item.degree || item.title}</h3>
                                               <span className={styles.date}>{item.startDate ? `${item.startDate} – ${item.current ? 'Heute' : item.endDate}` : item.dateStr}</span>
                                           </div>
                                           <div className={styles.sub}>{item.company || item.institution || item.subtitle}, {item.location}</div>
                                           {item.description && <p className={styles.desc}>{item.description}</p>}
                                       </div>
                                   ))}
                               </div>
                           </section>
                        )
                     }

                     return renderSection(secId, styles);
                })}
            </div>
        </div>
    </div>
  );

  const CreativeResume = () => (
     <div className="h-full bg-white font-sans text-gray-800 p-8">
        <div className="border-4 border-indigo-600 h-full p-8 flex flex-col gap-8">
            <header className="flex items-center gap-8 border-b-4 border-indigo-600 pb-8">
                 {rData.personalInfo.photoUrl ? (
                    <div className="relative">
                        <div className="absolute top-2 left-2 w-full h-full bg-yellow-400 -z-10 rounded-full"></div>
                        <img src={rData.personalInfo.photoUrl} className="w-32 h-32 object-cover rounded-full border-4 border-white z-10"/>
                    </div>
                 ) : (
                    <div className="w-32 h-32 rounded-full bg-indigo-100 flex items-center justify-center text-4xl font-bold text-indigo-600 border-4 border-white shadow-lg">
                        {rData.personalInfo.fullName.charAt(0)}
                    </div>
                 )}
                 <div>
                     <h1 className="text-5xl font-black text-indigo-900 mb-2">{rData.personalInfo.fullName}</h1>
                     <div className="inline-block bg-yellow-400 px-3 py-1 text-sm font-bold uppercase tracking-widest text-indigo-900 transform -skew-x-12">
                         {rData.personalInfo.jobTitle}
                     </div>
                 </div>
            </header>
            
            <div className="grid grid-cols-2 gap-12">
                <div className="space-y-8">
                    {rData.sectionOrder.map(secId => {
                         // Split logic: Put Experience & Summary in Left Col
                         if (secId !== 'experience' && secId !== 'summary' && !rData.customSections.some(s => s.id === secId)) return null;
                         
                         const styles = {
                            title: "text-2xl font-black text-indigo-900 mb-4 flex items-center gap-2",
                            item: "font-bold text-lg text-gray-900",
                            sub: "text-indigo-600 font-bold mb-1",
                            date: "text-sm font-bold text-gray-400 bg-gray-100 px-2 py-0.5 rounded inline-block mb-2",
                            desc: "text-gray-700 leading-relaxed"
                         };

                        if (secId === 'experience') {
                            return (
                                <section key="experience">
                                    <h2 className={styles.title}>Experience</h2>
                                    <div className="space-y-6">
                                        {rData.experience.map(exp => (
                                            <div key={exp.id} className="relative pl-6 border-l-4 border-yellow-400">
                                                <div className="flex justify-between items-center mb-1">
                                                     <h3 className={styles.item}>{exp.position}</h3>
                                                </div>
                                                <div className={styles.sub}>{exp.company}</div>
                                                <span className={styles.date}>{exp.startDate} - {exp.current ? 'Now' : exp.endDate}</span>
                                                <p className={styles.desc}>{exp.description}</p>
                                            </div>
                                        ))}
                                    </div>
                                </section>
                            )
                        }

                        // Custom Sections in Left Col
                        const custom = rData.customSections.find(s => s.id === secId);
                        if(custom) {
                             return (
                                <section key={secId}>
                                    <h2 className={styles.title}>{custom.title}</h2>
                                    <div className="space-y-4">
                                        {custom.items.map(item => (
                                            <div key={item.id} className="bg-gray-50 p-4 rounded-lg border-l-4 border-indigo-400">
                                                <h3 className={styles.item}>{item.title}</h3>
                                                <div className="text-indigo-500 font-bold text-sm">{item.subtitle}</div>
                                                <p className="text-sm mt-2">{item.description}</p>
                                            </div>
                                        ))}
                                    </div>
                                </section>
                            )
                        }

                         return renderSection(secId, styles);
                    })}
                </div>

                <div className="space-y-8">
                     {/* Contact Info (Always Right) */}
                    <section className="bg-indigo-900 text-white p-6 rounded-xl shadow-lg transform rotate-1">
                        <h3 className="font-bold text-yellow-400 uppercase tracking-widest mb-4 border-b border-indigo-700 pb-2">Contact</h3>
                        <div className="space-y-2 text-sm">
                            <div className="flex items-center gap-3"><Mail className="text-yellow-400" size={16}/> {rData.personalInfo.email}</div>
                            <div className="flex items-center gap-3"><Phone className="text-yellow-400" size={16}/> {rData.personalInfo.phone}</div>
                            <div className="flex items-center gap-3"><MapPin className="text-yellow-400" size={16}/> {rData.personalInfo.address}</div>
                        </div>
                    </section>

                    {rData.sectionOrder.map(secId => {
                         // Education, Skills, Languages in Right Col
                         if (secId !== 'education' && secId !== 'skills' && secId !== 'languages') return null;

                         const styles = {
                            title: "text-2xl font-black text-indigo-900 mb-4",
                            item: "font-bold text-lg",
                            sub: "text-indigo-600 font-medium",
                            date: "text-sm text-gray-400",
                            desc: "text-sm"
                         };

                         if (secId === 'education') {
                            return (
                                <section key="education">
                                    <h2 className={styles.title}>Education</h2>
                                    <div className="space-y-4">
                                        {rData.education.map(edu => (
                                            <div key={edu.id} className="bg-white p-4 rounded-xl shadow border border-gray-100">
                                                <div className="font-bold text-lg text-indigo-900">{edu.degree}</div>
                                                <div className="text-gray-500 text-sm">{edu.institution}</div>
                                                <div className="text-xs font-bold text-yellow-500 mt-1">{edu.startDate} - {edu.endDate}</div>
                                            </div>
                                        ))}
                                    </div>
                                </section>
                            )
                         }
                         
                         if (secId === 'skills') {
                             return (
                                <section key="skills">
                                     <h2 className={styles.title}>Skills</h2>
                                     <div className="flex flex-wrap gap-2">
                                         {rData.skills.map(s => (
                                             <span key={s.id} className="bg-indigo-100 text-indigo-800 font-bold px-3 py-1 rounded-full text-sm border-2 border-indigo-200">{s.name}</span>
                                         ))}
                                     </div>
                                </section>
                             )
                         }

                         return renderSection(secId, styles);
                    })}
                </div>
            </div>
        </div>
     </div>
  );

  const Anschreiben = () => {
    return (
      <div className="p-16 bg-white h-full font-serif text-gray-800 leading-relaxed text-sm">
        {/* Header Sender */}
        <div className="mb-12 border-b pb-4">
          <h1 className="font-bold text-xl mb-1">{clData.senderInfo.fullName}</h1>
          <div className="text-sm text-gray-600">
            <p>{clData.senderInfo.address}</p>
            <p>{clData.senderInfo.email} • {clData.senderInfo.phone}</p>
          </div>
        </div>

        {/* Recipient */}
        <div className="mb-12 text-sm">
          <p>{clData.recipientCompany}</p>
          <p>{clData.recipientName}</p>
          <p>{clData.recipientAddress}</p>
        </div>

        {/* Date & Location - Static for now or dynamic */}
        <div className="text-right mb-8">
          <p>{clData.senderInfo.birthPlace || 'Berlin'}, {new Date().toLocaleDateString('de-DE')}</p>
        </div>

        {/* Subject */}
        <div className="font-bold text-lg mb-6">
          {clData.subject}
        </div>

        {/* Salutation */}
        <div className="mb-4">
          {clData.salutation}
        </div>

        {/* Content */}
        <div className="whitespace-pre-line mb-8 text-justify">
          {clData.content}
        </div>

        {/* Closing */}
        <div className="mb-12">
          <p>Mit freundlichen Grüßen,</p>
          <br/>
          <br/>
          <p>{clData.senderInfo.fullName}</p>
        </div>

        <div className="text-xs text-gray-400 border-t pt-4 mt-auto">
          Anlagen: Lebenslauf, Zeugnisse
        </div>
      </div>
    );
  };

  return (
    <div className="A4 bg-white shadow-2xl mx-auto overflow-hidden print-container text-left relative">
      {type === 'resume' && (
        <>
          {template === 'modern' && <ModernResume />}
          {template === 'classic' && <ClassicResume />}
          {template === 'minimalist' && <MinimalistResume />}
          {template === 'professional' && <ProfessionalResume />}
          {template === 'creative' && <CreativeResume />}
        </>
      )}
      {type === 'cover-letter' && <Anschreiben />}
    </div>
  );
};

export default DocumentPreview;
