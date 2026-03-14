interface ParetoItem {
  category: string;
  frequency: number;
  percentage: number;
}

interface ParetoProps {
  data: ParetoItem[];
  onChange: (newData: ParetoItem[]) => void;
}

export default function ParetoChart({ data, onChange }: ParetoProps) {
  const total = data.reduce((acc, item) => acc + item.frequency, 0);
  let cumulative = 0;

  const sortedData = [...data].sort((a, b) => b.frequency - a.frequency);
  const maxFreq = sortedData.length > 0 ? sortedData[0].frequency : 1;

  const updateItem = (index: number, field: keyof ParetoItem, value: any) => {
    const newData = [...data];
    newData[index] = { ...newData[index], [field]: value };
    // Recalculate percentages
    const newTotal = newData.reduce((acc, item) => acc + item.frequency, 0);
    const updatedData = newData.map(item => ({
        ...item,
        percentage: newTotal > 0 ? (item.frequency / newTotal) * 100 : 0
    }));
    onChange(updatedData);
  };

  const addItem = () => {
    onChange([...data, { category: "New Category", frequency: 0, percentage: 0 }]);
  };

  const removeItem = (index: number) => {
    const newData = data.filter((_, i) => i !== index);
    onChange(newData);
  };

  return (
    <div className="flex flex-col gap-4 font-sans">
      <div className="flex h-48 items-end gap-1 border-b-2 border-l-2 border-slate-800 p-2 bg-slate-50 relative">
        {/* Frequency Labels */}
        <div className="absolute -left-6 h-full flex flex-col justify-between text-[8px] font-bold text-slate-500 py-2">
            <span>{maxFreq}</span>
            <span>{Math.round(maxFreq / 2)}</span>
            <span>0</span>
        </div>

        {sortedData.map((item, idx) => {
          const height = (item.frequency / maxFreq) * 100;
          cumulative += item.frequency;
          const cumPercentage = (cumulative / total) * 100;

          return (
            <div key={idx} className="flex-1 flex flex-col items-center group relative">
              <div 
                className="w-full bg-slate-800 border border-slate-900 shadow-sm transition-all hover:bg-slate-700" 
                style={{ height: `${height}%` }}
                title={`${item.category}: ${item.frequency}`}
              ></div>
              <span className="text-[7px] uppercase font-bold text-slate-600 truncate w-full text-center mt-1 rotate-[45deg] origin-top-left ml-2">
                {item.category}
              </span>
              
              {/* Cumulative Line Dot (Conceptual) */}
              <div 
                className="absolute w-1.5 h-1.5 bg-red-500 rounded-full z-10 border border-white"
                style={{ bottom: `${cumPercentage}%`, right: '50%', transform: 'translate(50%, 50%)' }}
              ></div>
            </div>
          );
        })}
        
        {/* 80% line */}
        <div className="absolute bottom-[80%] w-full border-t border-red-400 border-dashed z-0 opacity-50"></div>
        <span className="absolute bottom-[80%] right-[-20px] text-[7px] text-red-500 font-bold">80%</span>
      </div>

      <div className="mt-8 bg-white border border-slate-200 shadow-inner p-1">
        <table className="w-full text-[9px] border-collapse">
            <thead>
                <tr className="bg-slate-100 uppercase text-slate-500 border-b border-slate-800">
                    <th className="p-1 text-left">Category</th>
                    <th className="p-1 text-center w-16">Freq</th>
                    <th className="p-1 text-center w-16">%</th>
                    <th className="p-1 w-4 no-print"></th>
                </tr>
            </thead>
            <tbody>
                {data.map((item, idx) => (
                    <tr key={idx} className="border-b border-slate-100">
                        <td className="p-1">
                            <input className="w-full outline-none font-bold" value={item.category} onChange={(e) => updateItem(idx, 'category', e.target.value)} />
                        </td>
                        <td className="p-1 text-center">
                            <input type="number" className="w-full text-center outline-none bg-slate-50" value={item.frequency} onChange={(e) => updateItem(idx, 'frequency', parseInt(e.target.value) || 0)} />
                        </td>
                        <td className="p-1 text-center font-mono text-slate-500">
                            {item.percentage.toFixed(1)}%
                        </td>
                        <td className="p-1 no-print">
                            <button onClick={() => removeItem(idx)} className="text-red-400 hover:text-red-600 font-bold">×</button>
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
        <button onClick={addItem} className="text-[8px] uppercase font-black text-slate-400 p-1 no-print">+ Add Pareto Category</button>
      </div>
    </div>
  );
}
