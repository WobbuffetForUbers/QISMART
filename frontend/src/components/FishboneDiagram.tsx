interface Cause {
  category: string;
  causes: string[];
}

interface FishboneProps {
  data: Cause[];
  onEdit?: (index: number, field: 'category' | 'causes', value: string | string[]) => void;
}

export default function FishboneDiagram({ data, onEdit }: FishboneProps) {
  const upperCategories = data.slice(0, 2);
  const lowerCategories = data.slice(2, 4);

  const renderEditableText = (index: number, field: 'category' | 'causes', value: string | string[]) => {
    if (!onEdit) return <span className="font-bold">{Array.isArray(value) ? value.join(', ') : value}</span>;

    if (field === 'category') {
      return (
        <input
          className="bg-transparent border-none font-bold uppercase text-center w-full focus:ring-0 outline-none hover:bg-slate-100/50"
          value={value as string}
          onChange={(e) => onEdit(index, 'category', e.target.value)}
        />
      );
    }

    return (
      <textarea
        className="bg-transparent border-none text-[9px] w-full resize-none focus:ring-0 outline-none hover:bg-slate-100/50 leading-tight"
        value={(value as string[]).join('\n')}
        onChange={(e) => onEdit(index, 'causes', e.target.value.split('\n'))}
        rows={3}
      />
    );
  };

  return (
    <div className="relative w-full h-[320px] flex items-center justify-center font-sans">
      {/* Central Spine */}
      <div className="absolute w-[85%] h-1.5 bg-slate-900 right-4 rounded-full"></div>
      <div className="absolute right-0 w-0 h-0 border-y-[12px] border-y-transparent border-l-[24px] border-l-slate-900"></div>

      {/* Top Bones */}
      <div className="absolute top-0 w-[85%] h-1/2 flex justify-around items-end pb-1">
        {upperCategories.map((cat, idx) => (
          <div key={idx} className="relative h-full w-1/3 flex flex-col items-center">
             <div className="absolute h-full w-[2px] bg-slate-400 -rotate-[35deg] origin-bottom -z-0"></div>
             <div className="z-10 bg-white border border-slate-300 px-1 py-0.5 shadow-sm mb-auto mt-2 w-28">
                {renderEditableText(idx, 'category', cat.category)}
             </div>
             <div className="z-10 bg-white/80 p-1 w-full mt-4 text-left border-l-2 border-slate-400 ml-4">
                {renderEditableText(idx, 'causes', cat.causes)}
             </div>
          </div>
        ))}
      </div>

      {/* Bottom Bones */}
      <div className="absolute bottom-0 w-[85%] h-1/2 flex justify-around items-start pt-1">
        {lowerCategories.map((cat, idx) => {
          const actualIdx = idx + 2;
          return (
            <div key={actualIdx} className="relative h-full w-1/3 flex flex-col items-center">
               <div className="z-10 bg-white/80 p-1 w-full mb-4 text-left border-l-2 border-slate-400 ml-4">
                  {renderEditableText(actualIdx, 'causes', cat.causes)}
               </div>
               <div className="absolute h-full w-[2px] bg-slate-400 rotate-[35deg] origin-top -z-0"></div>
               <div className="z-10 bg-white border border-slate-300 px-1 py-0.5 shadow-sm mt-auto mb-2 w-28">
                  {renderEditableText(actualIdx, 'category', cat.category)}
               </div>
            </div>
          );
        })}
      </div>

      {/* Problem Head */}
      <div className="absolute -right-2 top-1/2 -translate-y-1/2 bg-slate-900 text-white px-3 py-2 font-black text-[10px] text-center max-w-[100px] shadow-lg rounded-sm rotate-1">
        CORE<br/>PROBLEM
      </div>
    </div>
  );
}
