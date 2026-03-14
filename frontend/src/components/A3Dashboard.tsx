import A3Section from "./A3Section";
import FishboneDiagram from "./FishboneDiagram";
import ParetoChart from "./ParetoChart";

export interface A3Data {
  problem_statement: string;
  background: string;
  target_state: string;
  current_state: {
    target: string;
    actual: string;
    gap: string;
  };
  analysis: {
    type: string;
    ishikawa: { category: string; causes: string[] }[];
    five_whys?: { whys: string[]; hows: string[]; how_much: string };
    fmea?: { process_step: string; failure_mode: string; potential_effects: string; severity: number; occurrence: number; detection: number; rpn: number }[];
    pareto?: { category: string; frequency: number; percentage: number }[];
    fta?: { label: string; children?: any[] };
  };
  countermeasures: { action: string; smart_metric: string; maturity: number }[];
  sustain_plan: { activity: string; owner: string; method_frequency: string; report_to: string }[];
}

interface Props {
  data: A3Data;
  onChange: (newData: A3Data) => void;
}

const MaturityBar = ({ level, onLevelChange }: { level: number; onLevelChange: (l: number) => void }) => {
  const bars = [0, 1, 2, 3, 4];
  const labels = ["Untested", "Early Test", "Multiple PDCA", "Implementation", "Operational"];
  return (
    <div className="flex flex-col gap-1 w-full max-w-[120px]">
      <div className="flex gap-1 h-3">
        {bars.map((b) => (
          <button key={b} onClick={() => onLevelChange(b)} className={`flex-1 border border-slate-400 transition-colors ${b <= level ? 'bg-slate-800' : 'bg-slate-100'}`} title={labels[b]} />
        ))}
      </div>
      <span className="text-[8px] uppercase font-bold text-slate-500 truncate">{labels[level]}</span>
    </div>
  );
};

export default function A3Dashboard({ data, onChange }: Props) {
  const updateField = (path: string, value: any) => {
    const newData = JSON.parse(JSON.stringify(data));
    const parts = path.split('.');
    let current = newData;
    for (let i = 0; i < parts.length - 1; i++) {
      current = current[parts[i]];
    }
    current[parts[parts.length - 1]] = value;
    onChange(newData);
  };

  const updateListItem = (listPath: string, index: number, fieldKey: string | null, value: any) => {
    const newData = JSON.parse(JSON.stringify(data));
    const parts = listPath.split('.');
    let list = newData;
    for (const part of parts) {
        list = list[part];
    }
    if (fieldKey) {
      list[index][fieldKey] = value;
    } else {
      list[index] = value;
    }
    onChange(newData);
  };

  const addListItem = (listPath: string, defaultValue: any) => {
    const newData = JSON.parse(JSON.stringify(data));
    const parts = listPath.split('.');
    let list = newData;
    for (const part of parts) {
        list = list[part];
    }
    list.push(defaultValue);
    onChange(newData);
  };

  const removeListItem = (listPath: string, index: number) => {
    const newData = JSON.parse(JSON.stringify(data));
    const parts = listPath.split('.');
    let list = newData;
    for (const part of parts) {
        list = list[part];
    }
    list.splice(index, 1);
    onChange(newData);
  };

  const renderAnalysis = () => {
    switch (data.analysis.type) {
      case "ishikawa":
        return (
          <div className="space-y-2">
            <FishboneDiagram 
                data={data.analysis.ishikawa} 
                onEdit={(idx, field, val) => updateListItem('analysis.ishikawa', idx, field, val)}
            />
            <div className="text-[8px] p-2 bg-slate-50 border-t border-slate-200 italic text-slate-400">
                Click labels or causes above to edit directly. Each line in cause editor becomes a bullet point.
            </div>
          </div>
        );
      case "five_whys":
        const fw = data.analysis.five_whys || { whys: ["", "", "", "", ""], hows: ["", ""], how_much: "" };
        return (
          <div className="text-[10px] space-y-2">
            <div className="bg-slate-50 p-2 border border-slate-200">
              <h4 className="font-black uppercase mb-2 underline">5 Whys Analysis</h4>
              {fw.whys.map((w, i) => (
                <div key={i} className="flex gap-2 mb-1">
                  <span className="font-bold w-12 text-slate-400">Why {i+1}:</span>
                  <input className="flex-grow bg-transparent border-b border-slate-200 outline-none" value={w} onChange={(e) => {
                    const newWhys = [...fw.whys]; newWhys[i] = e.target.value; updateField('analysis.five_whys.whys', newWhys);
                  }} />
                </div>
              ))}
            </div>
            <div className="bg-emerald-50 p-2 border border-emerald-200">
              <h4 className="font-black uppercase mb-2 underline text-emerald-800">2 How / How Much</h4>
              {fw.hows.map((h, i) => (
                <div key={i} className="flex gap-2 mb-1">
                  <span className="font-bold w-12 text-emerald-600">How {i+1}:</span>
                  <input className="flex-grow bg-transparent border-b border-emerald-200 outline-none" value={h} onChange={(e) => {
                    const newHows = [...fw.hows]; newHows[i] = e.target.value; updateField('analysis.five_whys.hows', newHows);
                  }} />
                </div>
              ))}
              <div className="flex gap-2 mt-2">
                <span className="font-bold w-12 text-emerald-600">Amt:</span>
                <input className="flex-grow bg-transparent border-b border-emerald-200 outline-none font-bold" value={fw.how_much} onChange={(e) => updateField('analysis.five_whys.how_much', e.target.value)} />
              </div>
            </div>
          </div>
        );
      case "fmea":
        return (
          <div className="overflow-x-auto">
            <table className="w-full text-[9px] border-collapse">
              <thead>
                <tr className="bg-slate-800 text-white uppercase">
                  <th className="border p-1">Step</th>
                  <th className="border p-1">Mode</th>
                  <th className="border p-1">Effect</th>
                  <th className="border p-1">S</th>
                  <th className="border p-1">O</th>
                  <th className="border p-1">D</th>
                  <th className="border p-1">RPN</th>
                </tr>
              </thead>
              <tbody>
                {(data.analysis.fmea || []).map((item, i) => (
                  <tr key={i}>
                    <td className="border p-1"><input className="w-full outline-none" value={item.process_step} onChange={(e) => updateListItem('analysis.fmea', i, 'process_step', e.target.value)} /></td>
                    <td className="border p-1"><input className="w-full outline-none" value={item.failure_mode} onChange={(e) => updateListItem('analysis.fmea', i, 'failure_mode', e.target.value)} /></td>
                    <td className="border p-1"><input className="w-full outline-none" value={item.potential_effects} onChange={(e) => updateListItem('analysis.fmea', i, 'potential_effects', e.target.value)} /></td>
                    <td className="border p-1 text-center"><input type="number" className="w-6 outline-none bg-transparent" value={item.severity} onChange={(e) => updateListItem('analysis.fmea', i, 'severity', parseInt(e.target.value))} /></td>
                    <td className="border p-1 text-center"><input type="number" className="w-6 outline-none bg-transparent" value={item.occurrence} onChange={(e) => updateListItem('analysis.fmea', i, 'occurrence', parseInt(e.target.value))} /></td>
                    <td className="border p-1 text-center"><input type="number" className="w-6 outline-none bg-transparent" value={item.detection} onChange={(e) => updateListItem('analysis.fmea', i, 'detection', parseInt(e.target.value))} /></td>
                    <td className="border p-1 font-bold text-center bg-slate-50">{item.severity * item.occurrence * item.detection}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <button onClick={() => addListItem('analysis.fmea', { process_step: "New Step", failure_mode: "TBD", potential_effects: "TBD", severity: 1, occurrence: 1, detection: 1, rpn: 1 })} className="text-[8px] uppercase font-bold text-slate-400 p-1 no-print">+ Add Item</button>
          </div>
        );
      case "pareto":
        return (
          <ParetoChart 
            data={data.analysis.pareto || []} 
            onChange={(newPareto) => updateField('analysis.pareto', newPareto)}
          />
        );
      default:
        return <div className="text-[10px] italic p-4 text-center text-slate-400">Analysis method {data.analysis.type} under development or not populated.</div>;
    }
  };

  return (
    <div className="bg-white min-h-[1100px] border-[6px] border-slate-900 shadow-2xl font-sans text-slate-900 leading-tight tracking-tight p-1 flex flex-col gap-1">
      {/* Header Bar */}
      <div className="bg-slate-900 text-white p-2 flex justify-between items-center no-print">
        <h1 className="text-xl font-black uppercase italic tracking-tighter">Clinical A3 Workspace</h1>
        <div className="flex gap-4 items-center">
            <select 
                className="bg-slate-700 text-[10px] font-bold uppercase p-1 outline-none border-none cursor-pointer"
                value={data.analysis.type}
                onChange={(e) => updateField('analysis.type', e.target.value)}
            >
                <option value="ishikawa">Ishikawa (Fishbone)</option>
                <option value="five_whys">5 Whys / 2 How</option>
                <option value="fmea">FMEA Table</option>
                <option value="pareto">Pareto Analysis</option>
                <option value="fta">Failure Tree</option>
            </select>
            <div className="text-[10px] font-mono uppercase text-emerald-400 animate-pulse">System Online</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-1 flex-grow">
        <div className="flex flex-col gap-1 border-r-2 border-slate-300">
          <A3Section title="1. Problem Statement"><textarea className="w-full text-sm font-bold bg-slate-50 p-2 border-l-4 border-slate-800 italic resize-none outline-none" value={data.problem_statement} onChange={(e) => updateField('problem_statement', e.target.value)} rows={2} /></A3Section>
          <A3Section title="2. Background"><textarea className="w-full text-xs leading-normal p-1 h-32 resize-none outline-none" value={data.background} onChange={(e) => updateField('background', e.target.value)} /></A3Section>
          <A3Section title="3. Current State (Gap Analysis)">
            <div className="grid grid-cols-3 gap-1 text-center h-full">
              <div className="border border-slate-800 p-1 flex flex-col bg-slate-50"><span className="text-[8px] uppercase font-black text-slate-500">Target</span><input className="text-xs font-bold w-full text-center bg-transparent outline-none" value={data.current_state.target} onChange={(e) => updateField('current_state.target', e.target.value)} /></div>
              <div className="border border-slate-800 p-1 flex flex-col bg-slate-50"><span className="text-[8px] uppercase font-black text-slate-500">Actual</span><input className="text-xs font-bold w-full text-center bg-transparent text-red-700 outline-none" value={data.current_state.actual} onChange={(e) => updateField('current_state.actual', e.target.value)} /></div>
              <div className="border border-slate-800 p-1 flex flex-col bg-slate-900 text-white"><span className="text-[8px] uppercase font-black text-slate-400">Gap</span><input className="text-xs font-bold w-full text-center bg-transparent underline outline-none" value={data.current_state.gap} onChange={(e) => updateField('current_state.gap', e.target.value)} /></div>
            </div>
          </A3Section>
          <A3Section title="4. Target State"><textarea className="w-full text-sm font-bold text-emerald-900 uppercase p-1 resize-none bg-emerald-50/30 outline-none" value={data.target_state} onChange={(e) => updateField('target_state', e.target.value)} rows={2} /></A3Section>
        </div>

        <div className="flex flex-col gap-1">
          <A3Section title={`5. Analysis: ${data.analysis.type.toUpperCase()}`}>
            {renderAnalysis()}
          </A3Section>
          <A3Section title="6. Countermeasures">
            <table className="w-full text-[9px] border-collapse">
              <thead><tr className="bg-slate-800 text-white uppercase italic"><th className="border p-1 text-left">Action</th><th className="border p-1 text-left">Metric</th><th className="border p-1 text-left w-24">Maturity</th><th className="no-print w-4"></th></tr></thead>
              <tbody>
                {data.countermeasures.map((cm, idx) => (
                  <tr key={idx}><td className="border p-1"><input className="w-full font-bold outline-none" value={cm.action} onChange={(e) => updateListItem('countermeasures', idx, 'action', e.target.value)} /></td><td className="border p-1"><input className="w-full font-mono outline-none" value={cm.smart_metric} onChange={(e) => updateListItem('countermeasures', idx, 'smart_metric', e.target.value)} /></td><td className="border p-1"><MaturityBar level={cm.maturity} onLevelChange={(l) => updateListItem('countermeasures', idx, 'maturity', l)} /></td><td className="no-print p-1"><button onClick={() => removeListItem('countermeasures', idx)} className="text-red-400 font-bold">×</button></td></tr>
                ))}
              </tbody>
            </table>
            <button onClick={() => addListItem('countermeasures', { action: "New Action", smart_metric: "TBD", maturity: 0 })} className="mt-1 text-[8px] uppercase font-black text-slate-400 no-print">+ Add Action</button>
          </A3Section>
          <A3Section title="7. Sustain Plan">
            <table className="w-full text-[8px] border-collapse">
              <thead><tr className="bg-slate-100 uppercase font-black border-b-2 border-slate-800"><th className="p-1 text-left">Activity</th><th className="p-1 text-left">Owner</th><th className="p-1 text-left">Method</th><th className="no-print w-4"></th></tr></thead>
              <tbody>
                {data.sustain_plan.map((sp, idx) => (
                  <tr key={idx} className="border-b"><td className="p-1"><input className="w-full outline-none" value={sp.activity} onChange={(e) => updateListItem('sustain_plan', idx, 'activity', e.target.value)} /></td><td className="p-1"><input className="w-full italic outline-none" value={sp.owner} onChange={(e) => updateListItem('sustain_plan', idx, 'owner', e.target.value)} /></td><td className="p-1"><input className="w-full outline-none text-[7px]" value={sp.method_frequency} onChange={(e) => updateListItem('sustain_plan', idx, 'method_frequency', e.target.value)} /></td><td className="no-print p-1"><button onClick={() => removeListItem('sustain_plan', idx)} className="text-red-400 font-bold">×</button></td></tr>
                ))}
              </tbody>
            </table>
            <button onClick={() => addListItem('sustain_plan', { activity: "Activity", owner: "TBD", method_frequency: "Weekly", report_to: "TBD" })} className="mt-1 text-[8px] uppercase font-black text-slate-400 no-print">+ Add Activity</button>
          </A3Section>
        </div>
      </div>
      <div className="border-t-2 border-slate-800 p-1 text-[8px] flex justify-between font-mono uppercase text-slate-500"><span>v3.4 Advanced Visualization Platform</span><span>Rapid Iteration Protocol</span><span>Page 1 of 1</span></div>
    </div>
  );
}
