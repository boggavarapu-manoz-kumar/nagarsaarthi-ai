import React, { useEffect, useRef, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  ChevronRight,
  Gauge,
  Info,
  Loader2,
  MapPin,
  Mic,
  Play,
  RotateCcw,
  ScanEye,
  ShieldCheck,
  Tags,
  X,
} from 'lucide-react';
import { MobileShell, NotificationBellButton } from '../components/MobileShell';
import { SimulationBadge } from '../components/StatusBadges';
import { AGENT_CATALOG } from '../data/seedData';
import { AgentCatalogItem, AgentId } from '../types/civic';

type AgentRunState = 'waiting' | 'processing' | 'completed';

const AGENT_ICONS: Record<AgentId, React.ComponentType<{ className?: string }>> = {
  perception: ScanEye,
  voice: Mic,
  classification: Tags,
  verification: ShieldCheck,
  priority: Gauge,
  geo: MapPin,
  routing: Building2,
  resolution: CheckCircle2,
};

const SAMPLE_WORKFLOW_OUTPUTS: Record<AgentId, string> = {
  perception: 'Detected ~1.1m water-filled asphalt crater near turning lane (simulated).',
  voice: 'Parsed citizen note: "two-wheelers swerving during evening peak traffic" (simulated).',
  classification: 'Mapped to category: Road Potholes · simulated fit 94%.',
  verification: 'Evidence complete; 0 active duplicates found within 250m (simulated).',
  priority: 'Estimated High severity · Priority Index 84/100 · Target 24h SLA (simulated).',
  geo: 'Resolved to Ward 80 — Hoysala Nagar, East Zone · 180m from CMH Metro (simulated).',
  routing: 'Recommended queue: Road Infrastructure & Maintenance Wing (simulated).',
  resolution: 'Initialized 7-stage lifecycle ledger & citizen notification trigger (simulated).',
};

export const AIIntelligenceScreen: React.FC = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [hasRunOnce, setHasRunOnce] = useState(false);
  const [agentStates, setAgentStates] = useState<Record<AgentId, AgentRunState>>({
    perception: 'waiting',
    voice: 'waiting',
    classification: 'waiting',
    verification: 'waiting',
    priority: 'waiting',
    geo: 'waiting',
    routing: 'waiting',
    resolution: 'waiting',
  });
  const [detailAgent, setDetailAgent] = useState<AgentCatalogItem | null>(null);

  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const handleRunSampleWorkflow = () => {
    clearTimers();
    setIsRunning(true);
    setHasRunOnce(true);

    // Reset all 8 agents to Waiting
    const initial: Record<AgentId, AgentRunState> = {
      perception: 'waiting',
      voice: 'waiting',
      classification: 'waiting',
      verification: 'waiting',
      priority: 'waiting',
      geo: 'waiting',
      routing: 'waiting',
      resolution: 'waiting',
    };
    setAgentStates(initial);

    const stepDuration = 480;

    AGENT_CATALOG.forEach((agent, index) => {
      const startAt = index * stepDuration;
      const finishAt = startAt + stepDuration - 80;

      timersRef.current.push(
        window.setTimeout(() => {
          setAgentStates((prev) => ({ ...prev, [agent.id]: 'processing' }));
        }, startAt)
      );

      timersRef.current.push(
        window.setTimeout(() => {
          setAgentStates((prev) => ({ ...prev, [agent.id]: 'completed' }));
          if (index === AGENT_CATALOG.length - 1) {
            setIsRunning(false);
          }
        }, finishAt)
      );
    });
  };

  const handleResetWorkflow = () => {
    clearTimers();
    setIsRunning(false);
    setHasRunOnce(false);
    setAgentStates({
      perception: 'waiting',
      voice: 'waiting',
      classification: 'waiting',
      verification: 'waiting',
      priority: 'waiting',
      geo: 'waiting',
      routing: 'waiting',
      resolution: 'waiting',
    });
  };

  const completedCount = Object.values(agentStates).filter((s) => s === 'completed').length;

  const getStatusBadge = (state: AgentRunState) => {
    if (state === 'completed') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#E9F3EE] border border-[#CBE2D6] text-[10px] font-semibold text-[#176B45]">
          <CheckCircle2 className="w-3 h-3" />
          Completed
        </span>
      );
    }
    if (state === 'processing') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#142A3B] text-[10px] font-semibold text-white">
          <Loader2 className="w-3 h-3 animate-spin" />
          Processing
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F7F9F7] border border-[#E7ECE8] text-[10px] font-semibold text-[#758078]">
        Waiting
      </span>
    );
  };

  const header = (
    <div className="bg-white border-b border-[#E7ECE8] px-4 py-3 flex items-center justify-between gap-2">
      <div className="min-w-0">
        <h1 className="text-base font-bold text-[#142A3B]">AI Intelligence</h1>
        <p className="text-[11px] text-[#758078] truncate">
          Specialized agents working together to understand civic issues.
        </p>
      </div>
      <NotificationBellButton />
    </div>
  );

  return (
    <MobileShell header={header} showBottomNav showReportFab={false}>
      <div className="px-4 py-4 pb-10 space-y-4">
        {/* Architecture Control & Simulated Execution Card */}
        <section className="rounded-2xl bg-[#142A3B] text-white p-4 space-y-3 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 text-[10.5px] font-semibold text-[#86D9AD]">
              Simulated Architecture Demo
            </span>
            <span className="text-[11px] font-semibold text-white/75 tabular-nums">
              {completedCount} / 8 completed
            </span>
          </div>

          <p className="text-xs text-white/80 leading-relaxed">
            Watch how a citizen report flows sequentially from photo &amp; voice intake through
            spatial verification to resolution tracking.
          </p>

          <div className="flex items-center gap-2 pt-0.5">
            <button
              type="button"
              disabled={isRunning}
              onClick={handleRunSampleWorkflow}
              className="flex-1 h-11 rounded-xl bg-[#176B45] hover:bg-[#115335] disabled:opacity-60 text-white text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
            >
              {isRunning ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Running Sample Workflow...</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Run Sample Workflow</span>
                </>
              )}
            </button>

            {hasRunOnce && !isRunning && (
              <button
                type="button"
                onClick={handleResetWorkflow}
                aria-label="Reset workflow"
                className="h-11 px-3.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </section>

        {/* Connected Vertical 8-Agent Workflow */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between px-0.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#758078]">
              Citizen Input → Resolution Tracking
            </h2>
            <SimulationBadge label="Simulated" />
          </div>

          <div className="space-y-3">
            {AGENT_CATALOG.map((agent, idx) => {
              const Icon = AGENT_ICONS[agent.id];
              const state = agentStates[agent.id];

              return (
                <div key={agent.id} className="relative flex gap-3">
                  {/* Vertical workflow connector */}
                  {idx < AGENT_CATALOG.length - 1 && (
                    <span
                      className={`absolute left-[19px] top-11 bottom-[-16px] w-[2px] transition-colors ${
                        state === 'completed' ? 'bg-[#176B45]' : 'bg-[#DCE4DE]'
                      }`}
                    />
                  )}

                  {/* Left Icon Rail */}
                  <div
                    className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 transition ${
                      state === 'completed'
                        ? 'bg-[#176B45] border-[#176B45] text-white'
                        : state === 'processing'
                        ? 'bg-[#142A3B] border-[#142A3B] text-white'
                        : 'bg-white border-[#E7ECE8] text-[#176B45]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>

                  {/* Agent Card */}
                  <div
                    className={`flex-1 min-w-0 rounded-2xl border p-3.5 space-y-2 transition ${
                      state === 'processing'
                        ? 'bg-white border-[#142A3B] shadow-sm'
                        : state === 'completed'
                        ? 'bg-white border-[#CBE2D6] shadow-xs'
                        : 'bg-white border-[#E7ECE8]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-[#758078] tabular-nums">
                          Agent 0{agent.order}
                        </div>
                        <h3 className="text-xs font-bold text-[#142A3B] leading-snug">
                          {agent.name}
                        </h3>
                      </div>
                      {getStatusBadge(state)}
                    </div>

                    <p className="text-[11.5px] text-[#758078] leading-relaxed">
                      {agent.shortRole}
                    </p>

                    {/* Sample Output shown once completed */}
                    {state === 'completed' && (
                      <div className="rounded-xl bg-[#F4FAF7] border border-[#D4E7DD] px-2.5 py-2 text-[11px] text-[#17231D] leading-snug animate-fade-up">
                        <span className="font-semibold text-[#176B45]">Sample Output: </span>
                        {SAMPLE_WORKFLOW_OUTPUTS[agent.id]}
                      </div>
                    )}

                    <div className="pt-1 flex items-center justify-between border-t border-[#F0F3F1]">
                      <span className="text-[10px] font-medium text-[#8C9890]">{agent.stage}</span>
                      <button
                        type="button"
                        onClick={() => setDetailAgent(agent)}
                        className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#176B45] hover:underline cursor-pointer"
                      >
                        <span>View Details</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Explicit Architecture Simulation Disclosure */}
        <div className="rounded-xl border border-[#D8E2EA] bg-[#F2F6F9] px-3.5 py-3 flex items-start gap-2.5 text-[11px] text-[#4B5B66] leading-relaxed">
          <Info className="w-4 h-4 text-[#142A3B] shrink-0 mt-0.5" />
          <span>
            This screen demonstrates the proposed multi-agent architecture using simulated local
            execution. Live independent AI agents are not connected in this prototype.
          </span>
        </div>
      </div>

      {/* AGENT DETAILS BOTTOM SHEET */}
      {detailAgent && (
        <div className="fixed inset-0 z-50 bg-[#142A3B]/45 flex items-end sm:items-center justify-center p-4">
          <div className="w-full max-w-[358px] bg-white border border-[#E7ECE8] rounded-2xl p-4 space-y-3.5 shadow-xl animate-fade-up">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#E9F3EE] border border-[#CBE2D6] text-[#176B45] flex items-center justify-center shrink-0">
                  {React.createElement(AGENT_ICONS[detailAgent.id], { className: 'w-5 h-5' })}
                </div>
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[#176B45]">
                    Agent 0{detailAgent.order} · {detailAgent.stage}
                  </div>
                  <h2 className="text-sm font-bold text-[#142A3B]">{detailAgent.name}</h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDetailAgent(null)}
                aria-label="Close details"
                className="w-8 h-8 rounded-lg hover:bg-[#F7F9F7] flex items-center justify-center text-[#758078] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="rounded-xl bg-[#F7F9F7] border border-[#E7ECE8] p-3">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#758078]">
                  Purpose
                </div>
                <p className="text-[#17231D] mt-1 leading-relaxed">{detailAgent.description}</p>
              </div>

              <div className="rounded-xl bg-[#F7F9F7] border border-[#E7ECE8] p-3">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#758078]">
                  Input
                </div>
                <p className="text-[#17231D] mt-1">{detailAgent.inputSpec}</p>
              </div>

              <div className="rounded-xl bg-[#F7F9F7] border border-[#E7ECE8] p-3">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#758078]">
                  Output
                </div>
                <p className="text-[#17231D] mt-1">{detailAgent.outputSpec}</p>
              </div>

              <div className="rounded-xl bg-[#E9F3EE] border border-[#CBE2D6] p-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#176B45]">
                    Sample Simulated Output
                  </span>
                  <SimulationBadge label="Simulated" />
                </div>
                <p className="text-[#142A3B] mt-1 leading-snug">
                  {SAMPLE_WORKFLOW_OUTPUTS[detailAgent.id]}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setDetailAgent(null)}
              className="w-full h-10 rounded-xl bg-[#142A3B] hover:bg-[#1C384E] text-white text-xs font-semibold transition cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </MobileShell>
  );
};
