import React, { useRef } from 'react';
import { motion } from 'motion/react';
import { 
  Target, AlertTriangle, Compass, Zap, Scale, Layers, 
  TrendingUp, AlertOctagon, UserCheck, Play, CalendarDays, 
  Download, Workflow, Link2, ShieldAlert, Cpu
} from 'lucide-react';
import type { IdeaAnalysis } from '../lib/gemini';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export const AnalysisDashboard = ({ idea, analysis, onReset, onForceReanalyze }: { idea: string, analysis: IdeaAnalysis, onReset: () => void, onForceReanalyze: () => void }) => {
  const reportRef = useRef<HTMLDivElement>(null);
  
  const handleDownloadPDF = async () => {
    if (!reportRef.current) return;
    try {
      const canvas = await html2canvas(reportRef.current, { scale: 2, useCORS: true, backgroundColor: '#000000' });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'px', format: [canvas.width, canvas.height] });
      pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
      pdf.save(`FIRSTREVENUE_${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (e) {
      console.error("PDF generation failed", e);
      alert("Failed to generate PDF. Please try again.");
    }
  };

  const isGo = analysis.verdict === 'GO';
  const isPivot = analysis.verdict === 'PIVOT';
  
  const accentColor = isGo ? 'text-emerald-400' : isPivot ? 'text-amber-400' : 'text-rose-400';
  const borderAccent = isGo ? 'border-emerald-500/30' : isPivot ? 'border-amber-500/30' : 'border-rose-500/30';
  const bgAccent = isGo ? 'bg-emerald-500/10' : isPivot ? 'bg-amber-500/10' : 'bg-rose-500/10';

  const { scores } = analysis;

  const MetricBlock = ({ title, score, explanation, invert = false }: { title: string, score: number | string, explanation: string, invert?: boolean }) => {
    const isNum = typeof score === 'number';
    const valColor = isNum ? (score >= 70 ? 'text-emerald-400' : score >= 40 ? 'text-amber-400' : 'text-rose-400') : 'text-white';
    
    return (
      <div className={`p-5 flex flex-col gap-3 justify-between ${invert ? 'bg-white/10 text-white' : 'bg-white/5 text-white'} rounded-[24px] border border-white/5 hover:bg-white/10 transition-colors`}>
        <div className="flex justify-between items-start gap-4">
          <h3 className={`text-[11px] uppercase tracking-wider text-white/50 font-semibold`}>{title}</h3>
          <span className={`text-lg font-bold ${valColor}`}>{score}</span>
        </div>
        <p className={`text-sm text-white/70 font-light leading-snug`}>{explanation}</p>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white p-4 md:p-8 font-sans selection:bg-emerald-500/30 selection:text-white">
      <div ref={reportRef} className="max-w-[1200px] mx-auto flex flex-col gap-10 bg-[#050505] pb-24">
        
        {/* NAV */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4" data-html2canvas-ignore="true">
          <div className="flex items-center gap-4">
            <button onClick={onReset} className="text-xs text-white/50 hover:text-white transition-colors flex items-center gap-2">
              <span className="w-4 h-[1px] bg-white/50 inline-block"></span> New Analysis
            </button>
            <button onClick={onForceReanalyze} className="text-xs text-white/50 hover:text-white transition-colors flex items-center gap-2">
              <Zap size={14}/> Re-Analyze
            </button>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={handleDownloadPDF} className="text-xs font-medium text-emerald-400 hover:text-emerald-300 transition-colors flex items-center gap-2 bg-emerald-500/10 px-4 py-2 rounded-lg border border-emerald-500/20">
              <Download size={14} /> Export Report
            </button>
          </div>
        </div>

        {/* HERO HEADER */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch pt-4">
          <div className="lg:col-span-8 flex flex-col justify-center gap-4 bg-white/5 p-8 border border-white/10 rounded-[32px]">
            <span className="inline-block px-3 py-1 bg-white/5 text-white/60 text-[11px] uppercase tracking-wider font-semibold rounded-full w-fit border border-white/10">Project Alpha Analysis</span>
            <h1 className="text-xl md:text-3xl font-bold tracking-tight leading-[1.3] text-white">
              {analysis.oneLineConclusion}
            </h1>
            <p className="text-base text-white/50 font-light mt-2 border-l-2 border-white/20 pl-4 py-1">
              "{idea}"
            </p>
          </div>

          <div className={`lg:col-span-4 p-8 rounded-[32px] border ${borderAccent} ${bgAccent} flex items-center justify-between lg:flex-col lg:justify-center gap-6`}>
            <div className="flex flex-col items-center">
              <span className="text-[11px] text-white/50 uppercase tracking-wider font-semibold mb-2">System Verdict</span>
              <span className={`text-3xl font-black ${accentColor}`}>{analysis.verdict}</span>
            </div>
            <div className="flex flex-col items-center lg:border-t lg:border-white/10 lg:pt-6 w-full">
              <span className="text-[11px] text-white/50 uppercase tracking-wider font-semibold mb-2">Viability Score</span>
              <span className="text-xl font-bold text-white">{analysis.overallScore}<span className="text-white/30 text-base">/100</span></span>
            </div>
          </div>
        </div>

        {/* UNFAIR ADVANTAGE (USER MUST USE) */}
        {analysis.unfairAdvantage && (
          <div className="rounded-[32px] border border-emerald-500/20 bg-emerald-500/5 p-6 md:p-8 md:px-10 relative overflow-hidden group">
            <div className="absolute top-1/2 -translate-y-1/2 right-4 p-4 opacity-5 pointer-events-none">
              <ShieldAlert className="w-32 h-32 text-emerald-400" />
            </div>
            <h2 className="text-[12px] uppercase tracking-wider font-bold text-emerald-400 mb-3 flex items-center gap-2">
              <Zap size={14}/> The Moat (Unfair Advantage)
            </h2>
            <p className="text-base md:text-lg font-medium leading-relaxed text-white/90 max-w-4xl relative z-10">
              {analysis.unfairAdvantage}
            </p>
          </div>
        )}

        {/* METRICS GRID */}
        <div>
          <h2 className="text-[12px] uppercase tracking-wider font-bold text-white/50 mb-4 px-2">Diagnostic Telemetry</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricBlock title="Market Demand" score={scores.marketDemand.score} explanation={scores.marketDemand.explanation} />
            <MetricBlock title="Feasibility" score={scores.executionFeasibility.score} explanation={scores.executionFeasibility.explanation} />
            <MetricBlock title="Differentiation" score={scores.differentiationPotential.score} explanation={scores.differentiationPotential.explanation} />
            <MetricBlock title="Retention" score={scores.retentionPotential.score} explanation={scores.retentionPotential.explanation} />
            <MetricBlock title="Scalability" score={scores.scalability.score} explanation={scores.scalability.explanation} />
            <MetricBlock title="1st Rev Goal" score={scores.firstRevenuePotential.level} explanation={scores.firstRevenuePotential.explanation} invert />
            <MetricBlock title="Op Risk" score={scores.operationalRisk.level} explanation={scores.operationalRisk.explanation} />
            <MetricBlock title="Competition" score={scores.competitionLevel.level} explanation={scores.competitionLevel.explanation} />
          </div>
        </div>

        {/* SPLIT COMBAT ZONE */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* LEFT: Failures & Hook */}
          <div className="flex flex-col gap-6">
            <div className="rounded-[32px] border border-rose-500/20 p-6 md:p-8 md:px-10 bg-rose-500/5">
              <h2 className="text-[12px] uppercase tracking-wider font-bold text-rose-400 mb-6 flex items-center gap-2">
                <AlertOctagon size={14}/> Critical Failure Horizons
              </h2>
              <ul className="flex flex-col gap-4">
                {analysis.failureReasons.map((r, i) => (
                  <li key={i} className="flex gap-4 items-start bg-black/20 p-4 rounded-[20px] border border-white/5">
                    <span className="flex items-center justify-center w-6 h-6 rounded-full bg-rose-500/20 text-rose-400 text-xs font-bold shrink-0">{i+1}</span>
                    <p className="text-white/80 text-[13px] leading-relaxed">{r}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[32px] border border-blue-500/20 p-6 md:p-8 md:px-10 bg-blue-500/5">
              <h2 className="text-[12px] uppercase tracking-wider font-bold text-blue-400 mb-6 flex items-center gap-2">
                <Workflow size={14}/> Psychological Hook Mechanics
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-black/20 p-4 rounded-[20px] border border-white/5">
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-white/40 block mb-1">Trigger</span>
                  <p className="text-[13px] text-white/80">{analysis.hookAnalysis?.trigger}</p>
                </div>
                <div className="bg-black/20 p-4 rounded-[20px] border border-white/5">
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-white/40 block mb-1">Action</span>
                  <p className="text-[13px] text-white/80">{analysis.hookAnalysis?.action}</p>
                </div>
                <div className="bg-black/20 p-4 rounded-[20px] border border-white/5">
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-white/40 block mb-1">Variable Reward</span>
                  <p className="text-[13px] text-white/80">{analysis.hookAnalysis?.variableReward}</p>
                </div>
                <div className="bg-black/20 p-4 rounded-[20px] border border-white/5">
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-white/40 block mb-1">Investment</span>
                  <p className="text-[13px] text-white/80">{analysis.hookAnalysis?.investment}</p>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Action & Timeline */}
          <div className="flex flex-col gap-6">
            {/* Action Steps */}
            <div className="rounded-[32px] border border-emerald-500/20 p-6 md:p-8 md:px-10 bg-emerald-500/5">
              <h2 className="text-[12px] uppercase tracking-wider font-bold text-emerald-400 mb-6 flex items-center gap-2">
                <Play size={14}/> Immediate Execution Protocol
              </h2>
              <div className="flex flex-col gap-3">
                {analysis.firstActionSteps.map((step, idx) => (
                  <div key={idx} className="flex gap-4 items-center bg-black/20 p-4 rounded-[20px] border border-white/5 hover:border-emerald-500/30 transition-colors">
                    <span className="text-base font-black text-emerald-500/30 shrink-0">{idx + 1}</span>
                    <p className="text-[13px] text-white/90 leading-relaxed">{step}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommended Tools */}
            {analysis.recommendedTools && analysis.recommendedTools.length > 0 && (
              <div className="rounded-[32px] border border-white/10 p-6 md:p-8 md:px-10 bg-white/5">
                <h2 className="text-[12px] uppercase tracking-wider font-bold text-white/50 mb-6 flex items-center gap-2">
                  <Link2 size={14}/> Recommended Tools
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {analysis.recommendedTools.map((tool, idx) => (
                    <a key={idx} href={tool.url} target="_blank" rel="noreferrer" className="flex flex-col gap-2 p-4 bg-black/20 rounded-[20px] border border-white/5 hover:bg-white/10 transition-colors group">
                      <div className="flex justify-between items-center">
                        <span className="font-semibold text-sm text-white group-hover:text-emerald-400 transition-colors">{tool.name}</span>
                        <span className="text-[10px] text-white/30 group-hover:text-white/50">↗</span>
                      </div>
                      <p className="text-[12px] text-white/60 line-clamp-2">{tool.description}</p>
                    </a>
                  ))}
                </div>
              </div>
            )}
            
            {/* Timeline */}
            {analysis.executionTimeline && (
              <div className="rounded-[32px] border border-white/10 p-6 md:p-8 md:px-10 bg-white/5">
                <h2 className="text-[12px] uppercase tracking-wider font-bold text-white/50 mb-6 flex items-center gap-2">
                  <CalendarDays size={14}/> 7-Day Revenue Timeline
                </h2>
                <div className="flex flex-col gap-6 relative before:absolute before:inset-0 before:ml-[15px] before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-white/20 before:via-white/10 before:to-transparent">
                  
                  <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full border-2 border-[#050505] bg-white/10 text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                      <div className="w-2 h-2 bg-white/50 rounded-full"></div>
                    </div>
                    <div className="w-[calc(100%-3rem)] md:w-[calc(50%-2rem)] p-5 rounded-[24px] border border-white/10 bg-black/20">
                      <span className="text-[11px] uppercase tracking-wider font-semibold text-white/50 block mb-2">Day 1</span>
                      <p className="text-[13px] font-light text-white/80">{analysis.executionTimeline.day1}</p>
                    </div>
                  </div>

                  <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full border-2 border-[#050505] bg-white/10 text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                      <div className="w-2 h-2 bg-white/50 rounded-full"></div>
                    </div>
                    <div className="w-[calc(100%-3rem)] md:w-[calc(50%-2rem)] p-5 rounded-[24px] border border-white/10 bg-black/20">
                      <span className="text-[11px] uppercase tracking-wider font-semibold text-white/50 block mb-2">Day 3</span>
                      <p className="text-[13px] font-light text-white/80">{analysis.executionTimeline.day3}</p>
                    </div>
                  </div>

                  <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full border-2 border-[#050505] bg-emerald-500/20 text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                      <div className="w-2 h-2 bg-emerald-400 rounded-full shadow-[0_0_10px_#34d399]"></div>
                    </div>
                    <div className="w-[calc(100%-3rem)] md:w-[calc(50%-2rem)] p-5 rounded-[24px] border border-emerald-500/30 bg-emerald-500/10">
                      <span className="text-[11px] uppercase tracking-wider font-semibold text-emerald-400 block mb-2">Day 7 (First Revenue)</span>
                      <p className="text-[13px] font-medium text-white/90">{analysis.executionTimeline.day7}</p>
                    </div>
                  </div>

                </div>
              </div>
            )}
          </div>
        </div>

        {/* PHASE 2 PREP CALL TO ACTION */}
        <div className="mt-4 rounded-[32px] border border-white/10 bg-gradient-to-br from-white/10 to-transparent p-8 md:p-12 text-center flex flex-col items-center justify-center gap-6 relative overflow-hidden" data-html2canvas-ignore="true">
          <Cpu className="w-12 h-12 text-white/20 z-10 mb-2" />
          <div className="z-10">
            <h2 className="text-xl md:text-2xl font-bold tracking-tight mb-3">Begin Execution</h2>
            <p className="text-white/50 text-[13px] max-w-lg mx-auto leading-relaxed">
              Your analysis is complete. The next step is taking your Day 1 action. Bookmark this page or export it. Do not start coding.
            </p>
          </div>
          <button 
            onClick={() => window.scrollTo({top:0, behavior:'smooth'})}
            className="z-10 mt-2 bg-white text-black px-8 py-3 rounded-full text-[13px] font-bold hover:bg-white/90 transition-all shadow-lg"
          >
            Review Analysis
          </button>
        </div>

      </div>
    </div>
  );
};

