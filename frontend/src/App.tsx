import React, { useState, useEffect } from 'react';
import { eventService, droneService, briefingService } from './services/api';
import SiteMap from './components/SiteMap';
import { 
  Shield, 
  AlertTriangle, 
  Navigation, 
  CheckCircle2, 
  Cpu, 
  ChevronRight, 
  Clock,
  LayoutDashboard,
  FileText,
  UserCheck,
  Search,
  ExternalLink,
  Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const App: React.FC = () => {
  const [events, setEvents] = useState<any[]>([]);
  const [dronePatrols, setDronePatrols] = useState<any[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [investigating, setInvestigating] = useState(false);
  const [view, setView] = useState<'dashboard' | 'briefing'>('dashboard');
  const [briefing, setBriefing] = useState<any | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [eventsRes, droneRes] = await Promise.all([
        eventService.getAll(),
        droneService.getAll()
      ]);
      setEvents(eventsRes.data);
      setDronePatrols(droneRes.data);
      if (eventsRes.data.length > 0 && !selectedEvent) {
        setSelectedEvent(eventsRes.data[0]);
      }
    } catch (err) {
      console.error("Failed to fetch data", err);
    } finally {
      setLoading(false);
    }
  };

  const handleInvestigate = async (id: string) => {
    setInvestigating(true);
    try {
      await eventService.investigate(id);
      await fetchData(); // Refresh data
    } catch (err) {
      console.error("Agent failed to investigate", err);
    } finally {
      setInvestigating(false);
    }
  };

  const handleReview = async (id: string, status: string) => {
    try {
      await eventService.review(id, { 
        status, 
        note: `Approved via Rapid Review panel.`,
        overrideSeverity: selectedEvent?.severity
      });
      await fetchData();
    } catch (err) {
      console.error("Failed to update status", err);
    }
  };

  const handleGenerateBriefing = async () => {
    try {
      const res = await briefingService.generate();
      setBriefing(res.data);
      setView('briefing');
    } catch (err) {
      console.error("Failed to generate briefing", err);
    }
  };

  if (loading) return (
    <div className="h-screen w-screen flex items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="w-12 h-12 text-accent-blue animate-spin" />
        <div className="text-zinc-500 font-mono text-sm tracking-widest uppercase">Initializing Site Intel...</div>
      </div>
    </div>
  );

  return (
    <div className="h-screen w-screen flex flex-col bg-background text-zinc-300 font-sans overflow-hidden">
      {/* Top Navbar */}
      <header className="h-16 border-b border-border bg-card/50 backdrop-blur-md px-6 flex items-center justify-between z-20">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-accent-blue/20 rounded flex items-center justify-center border border-accent-blue/50">
            <Shield className="w-5 h-5 text-accent-blue" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white tracking-tight">VANTAGE 6:10 <span className="text-zinc-500 font-light font-mono ml-2 text-sm tracking-widest">/ 06:10 AM</span></h1>
          </div>
        </div>

        <nav className="flex items-center gap-1 bg-zinc-900/50 p-1 rounded-lg border border-border">
          <button 
            onClick={() => setView('dashboard')}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${view === 'dashboard' ? 'bg-zinc-800 text-white border border-zinc-700' : 'text-zinc-500 hover:text-zinc-300'}`}
          >
            <LayoutDashboard className="w-4 h-4" /> Operations
          </button>
          <button 
            onClick={() => {
                if (briefing) setView('briefing');
                else handleGenerateBriefing();
            }}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${view === 'briefing' ? 'bg-zinc-800 text-white border border-zinc-700' : 'text-zinc-500 hover:text-zinc-300'}`}
          >
            <FileText className="w-4 h-4" /> Briefing
          </button>
        </nav>

        <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1 bg-accent-emerald/10 border border-accent-emerald/30 rounded-full">
                <div className="w-2 h-2 bg-accent-emerald rounded-full animate-pulse" />
                <span className="text-[10px] font-bold text-accent-emerald uppercase tracking-wider">Site: Controlled</span>
            </div>
            <div className="w-10 h-10 rounded-full border border-border bg-zinc-900 flex items-center justify-center overflow-hidden">
                <UserCheck className="w-5 h-5 text-zinc-500" />
            </div>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden">
        {view === 'dashboard' ? (
          <>
            {/* Sidebar: Event List */}
            <aside className="w-80 border-r border-border bg-card/10 flex flex-col">
              <div className="p-4 border-b border-border bg-zinc-900/40">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-500">Overnight Signals</h2>
                  <span className="text-[10px] bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-400">{events.length} Events</span>
                </div>
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-2.5 text-zinc-600" />
                  <input 
                    type="text" 
                    placeholder="Filter logs..." 
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg py-2 pl-10 pr-4 text-xs focus:outline-none focus:border-accent-blue transition-colors"
                  />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto custom-scrollbar">
                {events.map((event) => (
                  <button
                    key={event.eventId}
                    onClick={() => setSelectedEvent(event)}
                    className={`w-full p-4 border-b border-border/50 text-left transition-all hover:bg-zinc-900/50 group relative ${selectedEvent?.eventId === event.eventId ? 'bg-zinc-900/80 border-l-4 border-l-accent-blue' : 'border-l-4 border-l-transparent'}`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <div className={`status-badge ${event.severity === 'HIGH' ? 'bg-accent-rose/20 text-accent-rose' : event.severity === 'MEDIUM' ? 'bg-accent-amber/20 text-accent-amber' : 'bg-zinc-800 text-zinc-500'}`}>
                        {event.severity}
                      </div>
                      <div className="text-[10px] font-mono text-zinc-600 group-hover:text-zinc-400 transition-colors">
                        {new Date(event.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                    <div className="font-semibold text-sm text-zinc-100 mb-1 line-clamp-1">{event.type.replace(/_/g, ' ')}</div>
                    <div className="text-[10px] text-zinc-500 flex items-center gap-1">
                        <Navigation className="w-3 h-3" /> {event.zone}
                    </div>
                    {event.status === 'CLEARED' && (
                        <CheckCircle2 className="w-3 h-3 text-accent-emerald absolute right-4 bottom-4" />
                    )}
                  </button>
                ))}
              </div>
            </aside>

            {/* Main Content Area */}
            <section className="flex-1 flex flex-col bg-zinc-900/20">
              <div className="flex-1 p-6 flex gap-6 overflow-hidden">
                {/* Visual View (Map) */}
                <div className="flex-[3] flex flex-col gap-4 overflow-hidden">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Cpu className="w-5 h-5 text-accent-blue" />
                        <h2 className="text-sm font-semibold text-white tracking-wide uppercase">Tactical Surface Analysis</h2>
                    </div>
                    <div className="flex items-center gap-4 text-[10px] font-mono">
                        <div className="flex items-center gap-1.5">
                            <div className="w-2 h-2 bg-accent-rose rounded-full" /> HIGH RISK
                        </div>
                        <div className="flex items-center gap-1.5">
                            <div className="w-2 h-2 bg-accent-amber rounded-full" /> MEDIUM RISK
                        </div>
                        <div className="flex items-center gap-1.5 border-l border-zinc-800 pl-4 ml-2">
                            <div className="w-2 h-1 bg-accent-emerald rounded-full" style={{ width: '12px' }} /> DRONE PATH
                        </div>
                    </div>
                  </div>
                  <SiteMap 
                    events={events} 
                    dronePatrols={dronePatrols} 
                    selectedEvent={selectedEvent}
                    onSelectEvent={setSelectedEvent}
                  />
                </div>

                {/* Agent Investigation Panel */}
                <div className="flex-[2] flex flex-col gap-4 overflow-hidden">
                    <div className="flex items-center gap-2">
                        <Search className="w-4 h-4 text-accent-blue" />
                        <h2 className="text-sm font-semibold text-white tracking-wide uppercase">AI Investigation Intelligence</h2>
                    </div>

                    <div className="flex-1 glass-panel rounded-xl flex flex-col overflow-hidden">
                        <AnimatePresence mode="wait">
                            {selectedEvent ? (
                                <motion.div 
                                    key={selectedEvent.eventId}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    className="flex-1 flex flex-col p-5 overflow-y-auto custom-scrollbar"
                                >
                                    <div className="flex items-start justify-between mb-4">
                                        <div>
                                            <h3 className="text-xl font-bold text-white">{selectedEvent.type.replace(/_/g, ' ')}</h3>
                                            <div className="text-xs text-zinc-500 font-mono mt-1">{selectedEvent.eventId} • {selectedEvent.zone}</div>
                                        </div>
                                        <div className={`status-badge px-3 py-1 text-xs ${selectedEvent.status === 'CLEARED' ? 'bg-accent-emerald/20 text-accent-emerald' : 'bg-accent-amber/10 text-accent-amber border border-accent-amber/20'}`}>
                                            {selectedEvent.status}
                                        </div>
                                    </div>

                                    {/* Data Visualizer for specific event types */}
                                    <div className="bg-zinc-950/50 rounded-lg p-4 mb-6 border border-zinc-800/50 font-mono text-[11px]">
                                        <div className="text-zinc-600 mb-2 font-bold uppercase tracking-widest text-[9px]">Raw Metadata</div>
                                        <div className="grid grid-cols-2 gap-y-2">
                                            {Object.entries(selectedEvent.metadata || {}).map(([k, v]: [string, any]) => (
                                                <div key={k} className="flex flex-col">
                                                    <span className="text-zinc-600 text-[9px] uppercase">{k}</span>
                                                    <span className="text-zinc-300">{v}</span>
                                                </div>
                                            ))}
                                            <div className="flex flex-col">
                                                <span className="text-zinc-600 text-[9px] uppercase">Timestamp</span>
                                                <span className="text-zinc-300">{new Date(selectedEvent.timestamp).toLocaleTimeString()}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* AI Insights Section */}
                                    <div className="mb-6">
                                        <div className="flex items-center justify-between mb-3">
                                            <div className="flex items-center gap-2">
                                                <Cpu className="w-4 h-4 text-accent-blue" />
                                                <span className="text-xs font-bold uppercase tracking-widest text-zinc-500">Autonomous Conclusion</span>
                                            </div>
                                            {selectedEvent.aiAssessment && (
                                                <div className="flex items-center gap-1.5 px-2 py-0.5 bg-zinc-800 rounded text-[9px] font-bold text-zinc-400">
                                                    <Clock className="w-3 h-3" /> VERIFIED 06:12
                                                </div>
                                            )}
                                        </div>
                                        
                                        {investigating ? (
                                            <div className="space-y-4 py-4">
                                                <div className="flex items-center gap-3">
                                                    <Loader2 className="w-4 h-4 text-accent-blue animate-spin" />
                                                    <span className="text-xs text-zinc-400 font-mono animate-pulse">Agent is investigating...</span>
                                                </div>
                                                <div className="space-y-2">
                                                    <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
                                                        <motion.div 
                                                            className="h-full bg-accent-blue shadow-[0_0_10px_#3b82f6]"
                                                            initial={{ width: "0%" }}
                                                            animate={{ width: "100%" }}
                                                            transition={{ duration: 15 }}
                                                        />
                                                    </div>
                                                    <div className="flex justify-between text-[8px] font-mono text-zinc-600 uppercase tracking-widest">
                                                        <span>Consulting MCP</span>
                                                        <span>Cross-referencing Telemetry</span>
                                                    </div>
                                                </div>
                                            </div>
                                        ) : selectedEvent.aiAssessment ? (
                                            <div className="flex flex-col gap-4">
                                                <div className="bg-accent-blue/5 border border-accent-blue/20 rounded-lg p-4">
                                                    <p className="text-sm text-zinc-100 leading-relaxed italic">
                                                        "{selectedEvent.aiAssessment.conclusion}"
                                                    </p>
                                                    <div className="mt-3 pt-3 border-t border-accent-blue/10 flex items-center justify-between">
                                                        <span className="text-[10px] text-accent-blue/70 font-bold uppercase tracking-widest">Certainty Score: {selectedEvent.aiAssessment.confidence * 100}%</span>
                                                        <div className="flex items-center gap-1">
                                                            <div className="w-1 h-1 bg-accent-blue rounded-full" />
                                                            <div className="w-1 h-1 bg-accent-blue rounded-full" />
                                                            <div className="w-1 h-1 bg-accent-blue rounded-full opacity-30" />
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Tool Usage Logs */}
                                                <div className="space-y-2">
                                                    <span className="text-[9px] font-bold text-zinc-600 uppercase tracking-widest">Investigation Path</span>
                                                    <div className="space-y-1.5">
                                                        {(selectedEvent.aiAssessment.investigationSteps || [
                                                            { tool: 'get_security_events', input: { zone: selectedEvent.zone } },
                                                            { tool: 'get_drone_telemetry', input: { zone: selectedEvent.zone } }
                                                        ]).map((log: any, i: number) => (
                                                            <div key={i} className="flex items-center gap-2 text-[10px] bg-zinc-900/50 border border-border/30 px-2 py-1.5 rounded-md">
                                                                <div className="w-1 h-1 bg-zinc-700 rounded-full" />
                                                                <span className="text-zinc-500 font-mono">STEP {i+1}:</span>
                                                                <span className="text-zinc-300 font-semibold">{log.tool.toUpperCase()}</span>
                                                                <span className="text-zinc-600 ml-auto">SUCCESS</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>

                                                <button 
                                                    onClick={() => {
                                                        droneService.startMission(selectedEvent.zone, selectedEvent.eventId);
                                                        alert("Mission Dispatched: Drone VIGIL-9 launching for reactive sweep.");
                                                        fetchData();
                                                    }}
                                                    className="w-full flex items-center justify-center gap-2 py-2 bg-accent-emerald/10 border border-accent-emerald/30 hover:bg-accent-emerald/20 text-accent-emerald text-[10px] font-bold uppercase tracking-widest rounded-lg transition-all"
                                                >
                                                    <Navigation className="w-3 h-3" /> LAUNCH FOLLOW-UP DRONE SWEEP
                                                </button>
                                            </div>
                                        ) : (
                                            <button 
                                                onClick={() => handleInvestigate(selectedEvent.eventId)}
                                                className="w-full py-8 border-2 border-dashed border-zinc-800 rounded-xl hover:border-accent-blue/40 hover:bg-accent-blue/5 transition-all flex flex-col items-center gap-3 group"
                                            >
                                                <div className="w-10 h-10 rounded-full bg-zinc-900 flex items-center justify-center group-hover:scale-110 transition-transform">
                                                    <Cpu className="w-5 h-5 text-zinc-600 group-hover:text-accent-blue transition-colors" />
                                                </div>
                                                <div className="text-center">
                                                    <span className="block text-[10px] font-bold text-zinc-500 group-hover:text-accent-blue transition-colors">START AUTONOMOUS INQUIRY</span>
                                                    <span className="block text-[8px] text-zinc-600 uppercase tracking-widest mt-1">Cross-reference logs & drone telemetry</span>
                                                </div>
                                            </button>
                                        )}
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="mt-auto pt-6 border-t border-border flex items-center gap-3">
                                        <button 
                                            onClick={() => handleReview(selectedEvent.eventId, 'CLEARED')}
                                            className="flex-1 bg-zinc-900 hover:bg-accent-emerald/20 hover:text-accent-emerald border border-border hover:border-accent-emerald/50 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all"
                                        >
                                            Clear Signal
                                        </button>
                                        <button 
                                            onClick={() => handleReview(selectedEvent.eventId, 'ESCALATED')}
                                            className="flex-1 bg-accent-rose/5 hover:bg-accent-rose/10 text-zinc-500 hover:text-accent-rose border border-accent-rose/20 hover:border-accent-rose/50 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all"
                                        >
                                            Escalate
                                        </button>
                                    </div>
                                </motion.div>
                            ) : (
                                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-zinc-600">
                                    <Clock className="w-12 h-12 mb-4 opacity-20" />
                                    <p className="text-sm">Select a signal from the sidebar to begin investigation.</p>
                                </div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
              </div>
            </section>
          </>
        ) : (
          /* Briefing View */
          <div className="flex-1 overflow-y-auto p-12 bg-white">
            <div className="max-w-4xl mx-auto flex flex-col gap-10">
                <div className="flex items-center justify-between border-b-2 border-zinc-900 pb-8">
                    <div>
                        <div className="text-[10px] font-bold text-accent-blue uppercase tracking-[0.3em] mb-2">Internal Confidential / Morning Briefing</div>
                        <h2 className="text-4xl font-extrabold text-zinc-900 tracking-tight italic">VANTAGE 6:10 REPORT</h2>
                        <div className="flex items-center gap-6 mt-4 text-sm font-mono text-zinc-500">
                            <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" /> 06:10 AM REVIEW</span>
                            <span className="flex items-center gap-1.5"><UserCheck className="w-4 h-4" /> PREPARED BY: MAYA (AI ASSISTED)</span>
                        </div>
                    </div>
                    <div className="w-24 h-24 bg-zinc-900 rounded-lg flex items-center justify-center">
                        <Shield className="w-12 h-12 text-white" />
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-8">
                    <div className="col-span-2 space-y-10">
                        <section>
                            <h3 className="text-xs font-black uppercase tracking-widest text-accent-blue mb-4 flex items-center gap-2">
                                <span className="w-4 h-px bg-accent-blue" /> EXECUTIVE SUMMARY
                            </h3>
                            <p className="text-zinc-700 text-lg leading-relaxed font-light">
                                The site experienced 3 notable triggers during the night shift. Detailed AI cross-referencing against drone telemetry suggests 2 were routine activity. One attempt at Block C remains unverified but follows a known contractor maintenance window. The site perimeter remains secure.
                            </p>
                        </section>

                        <section>
                            <h3 className="text-xs font-black uppercase tracking-widest text-accent-blue mb-6 flex items-center gap-2">
                                <span className="w-4 h-px bg-accent-blue" /> KEY FINDINGS
                            </h3>
                            <div className="space-y-6">
                                {briefing?.findings.map((finding: any) => (
                                    <div key={finding.eventId} className="flex gap-4 p-4 border border-zinc-200 rounded-xl hover:border-accent-blue transition-colors group">
                                        <div className="w-10 h-10 bg-zinc-100 rounded flex items-center justify-center shrink-0">
                                            {finding.priority === 'HIGH' ? <AlertTriangle className="text-accent-rose" /> : <Shield className="text-accent-blue" />}
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-3 mb-1">
                                                <h4 className="font-bold text-zinc-900">{finding.title.replace(/_/g, ' ')}</h4>
                                                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${finding.priority === 'HIGH' ? 'bg-accent-rose/10 text-accent-rose' : 'bg-zinc-100 text-zinc-500'}`}>{finding.priority}</span>
                                            </div>
                                            <p className="text-sm text-zinc-600 leading-relaxed italic">"{finding.conclusion}"</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    </div>

                    <div className="space-y-10 border-l border-zinc-100 pl-8">
                        <section>
                            <h3 className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-4">DRONE STATUS</h3>
                            <div className="bg-zinc-50 rounded-xl p-5 border border-zinc-100">
                                <div className="flex items-center justify-between mb-4">
                                    <span className="text-xs font-mono font-bold text-zinc-900">{briefing?.droneStatus.patrolId || 'N/A'}</span>
                                    <span className="text-[9px] font-bold bg-accent-emerald text-white px-2 py-0.5 rounded uppercase">Verified</span>
                                </div>
                                <p className="text-xs text-zinc-600 mb-4 leading-relaxed italic">"{briefing?.droneStatus.summary || 'No drone data available for this window.'}"</p>
                                <div className="space-y-2">
                                    <div className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider">Coverage Map</div>
                                    <div className="flex flex-wrap gap-1">
                                        {briefing?.droneStatus.coverage?.map((c: string) => (
                                            <span key={c} className="text-[8px] bg-white border border-zinc-200 px-1.5 py-0.5 rounded text-zinc-600">{c}</span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </section>

                        <section>
                            <h3 className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-4">SITUATION STATUS</h3>
                            <div className="flex items-center gap-3 p-3 bg-zinc-900 rounded-lg">
                                <div className="w-8 h-8 rounded-full border-2 border-white/20 flex items-center justify-center">
                                    <CheckCircle2 className="w-4 h-4 text-white" />
                                </div>
                                <div>
                                    <div className="text-[10px] font-bold text-white uppercase tracking-widest">Normal Ops</div>
                                    <div className="text-[9px] text-zinc-500">No active threats detected.</div>
                                </div>
                            </div>
                        </section>

                        <button 
                            onClick={() => window.print()}
                            className="w-full py-4 bg-zinc-900 text-white rounded-xl text-xs font-bold uppercase tracking-[0.2em] shadow-xl hover:shadow-accent-blue/20 transition-all flex items-center justify-center gap-2 group"
                        >
                            <ExternalLink className="w-4 h-4 group-hover:scale-110 transition-transform" /> Print / Share Report
                        </button>
                    </div>
                </div>
            </div>
          </div>
        )}
      </main>
      
      {/* Visual Status Bar */}
      <footer className="h-8 border-t border-border bg-card px-6 flex items-center justify-between z-20">
        <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-accent-emerald rounded-full animate-pulse" />
                <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest">Server: SYNCED</span>
            </div>
            <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-accent-blue rounded-full" />
                <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest">AI Agent: STANDBY</span>
            </div>
        </div>
        <div className="text-[9px] font-mono text-zinc-600">
            SYSTEM LATENCY: 24MS | V: 1.0.4-BETA
        </div>
      </footer>
    </div>
  );
};

export default App;
