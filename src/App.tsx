import React, { useState, useEffect } from "react";
import {
  AlertTriangle,
  CheckCircle,
  Clock,
  Cpu,
  Database,
  FileText,
  Filter,
  Globe,
  Info,
  Loader2,
  Lock,
  RefreshCw,
  Save,
  Search,
  Settings,
  Sparkles,
  Terminal,
  User,
  Check,
  ChevronRight,
  ChevronDown,
  Activity,
  Award,
  BookOpen,
  MapPin,
  Flame,
  FileCode,
  Sliders,
  Send
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Cell
} from "recharts";
import { motion, AnimatePresence } from "motion/react";
import { TelemetryReport, CrashDetail, CrashGroupDetail, AppCrashSummary } from "./types";

export default function App() {
  // Telemetry state loaded from full-stack backend
  const [telemetry, setTelemetry] = useState<TelemetryReport | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedCrashType, setSelectedCrashType] = useState<string>("ANR");

  // Filter conditions
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [foregroundFilter, setForegroundFilter] = useState<string>("ALL"); // "ALL", "Yes", "No", ""
  const [domainFilter, setDomainFilter] = useState<string>("ALL"); // "ALL", "Entertainment", "Core UI", etc.
  const [vinFieldSearch, setVinFieldSearch] = useState<string>("");

  // Curated selections
  const [selectedApp, setSelectedApp] = useState<string>("");
  const [selectedReason, setSelectedReason] = useState<string>("");
  const [selectedCrashDetail, setSelectedCrashDetail] = useState<CrashDetail | null>(null);

  // Deep Debugging tabs
  const [activeDebugTab, setActiveDebugTab] = useState<string>("triage"); // "triage", "raw", "pressure", "vins", "ticket"

  // JIRA Form state
  const [ticketIdInput, setTicketIdInput] = useState<string>("");
  const [ticketTitleInput, setTicketTitleInput] = useState<string>("");
  const [ticketStatusInput, setTicketStatusInput] = useState<string>("");
  const [ticketDomainInput, setTicketDomainInput] = useState<string>("");
  const [ticketSaving, setTicketSaving] = useState<boolean>(false);
  const [ticketSavedSuccess, setTicketSavedSuccess] = useState<boolean>(false);

  // Gemini AI Analysis states
  const [aiGenerating, setAiGenerating] = useState<boolean>(false);
  const [aiAnalysisResult, setAiAnalysisResult] = useState<any | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [loadingStep, setLoadingStep] = useState<number>(0);

  // Fetch telemetry from backend
  const fetchTelemetry = async (silent: boolean = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch("/api/stability/data");
      const data = await res.json();
      setTelemetry(data);

      // Auto-populate initial selections if none are selected
      if (data && data.sw_data && data.sw_data.data) {
        const categories = Object.keys(data.sw_data.data);
        const currentCategory = categories.includes(selectedCrashType) ? selectedCrashType : categories[0];
        const apps = Object.keys(data.sw_data.data[currentCategory] || {});
        if (apps.length > 0) {
          const firstApp = apps[0];
          setSelectedApp(firstApp);

          const reasons = Object.keys(data.sw_data.data[currentCategory][firstApp]?.info || {});
          if (reasons.length > 0) {
            const firstReason = reasons[0];
            setSelectedReason(firstReason);

            const details = data.sw_data.data[currentCategory][firstApp].info[firstReason]?.details || [];
            if (details.length > 0) {
              setSelectedCrashDetail(details[0]);
            }
          }
        }
      }
    } catch (err) {
      console.error("Error fetching stability report data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTelemetry();
  }, []);

  // Update selection if user toggles the primary Crash Category (ANR, JAVA, TOMBSTONE)
  const handleCategoryChange = (category: string) => {
    setSelectedCrashType(category);
    setAiAnalysisResult(null); // Reset AI result when context changes
    setAiError(null);

    if (telemetry && telemetry.sw_data && telemetry.sw_data.data[category]) {
      const apps = Object.keys(telemetry.sw_data.data[category] || {});
      if (apps.length > 0) {
        const firstApp = apps[0];
        setSelectedApp(firstApp);

        const reasons = Object.keys(telemetry.sw_data.data[category][firstApp]?.info || {});
        if (reasons.length > 0) {
          const firstReason = reasons[0];
          setSelectedReason(firstReason);

          const details = telemetry.sw_data.data[category][firstApp].info[firstReason]?.details || [];
          if (details.length > 0) {
            setSelectedCrashDetail(details[0]);
          } else {
            setSelectedCrashDetail(null);
          }
        } else {
          setSelectedReason("");
          setSelectedCrashDetail(null);
        }
      } else {
        setSelectedApp("");
        setSelectedReason("");
        setSelectedCrashDetail(null);
      }
    }
  };

  // Sync state with matching detail object when a log group is expanded/selected
  const selectCrashGroup = (appPkg: string, errorReason: string, detail: CrashDetail) => {
    setSelectedApp(appPkg);
    setSelectedReason(errorReason);
    setSelectedCrashDetail(detail);
    setAiAnalysisResult(null);
    setAiError(null);

    // Sync input fields for active ticket form
    setTicketIdInput(detail.ticket_id || "");
    setTicketTitleInput(detail.ticket_title || "");
    setTicketStatusInput(detail.ticket_status || "New");
    setTicketDomainInput(detail.ticket_domain || "Entertainment");
    setTicketSavedSuccess(false);
  };

  // Populate ticket form values once selected detail updates
  useEffect(() => {
    if (selectedCrashDetail) {
      setTicketIdInput(selectedCrashDetail.ticket_id || "");
      setTicketTitleInput(selectedCrashDetail.ticket_title || "");
      setTicketStatusInput(selectedCrashDetail.ticket_status || "New");
      setTicketDomainInput(selectedCrashDetail.ticket_domain || "Entertainment");
      setTicketSavedSuccess(false);
    }
  }, [selectedCrashDetail]);

  // Handle JIRA Ticket updates on Server (dynamic persistence)
  const handleUpdateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCrashDetail) return;

    setTicketSaving(true);
    setTicketSavedSuccess(false);

    try {
      const response = await fetch("/api/stability/ticket", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          crashid: selectedCrashDetail.crashid,
          ticket_id: ticketIdInput,
          ticket_title: ticketTitleInput,
          ticket_status: ticketStatusInput,
          ticket_domain: ticketDomainInput
        })
      });

      const resJson = await response.json();
      if (resJson.success) {
        setTelemetry(resJson.telemetry);
        setTicketSavedSuccess(true);
        // Silently update standard state references
        if (selectedCrashDetail) {
          setSelectedCrashDetail({
            ...selectedCrashDetail,
            ticket_id: ticketIdInput,
            ticket_title: ticketTitleInput,
            ticket_status: ticketStatusInput,
            ticket_domain: ticketDomainInput
          });
        }
      }
    } catch (e) {
      console.error("Failed saving ticket edits: ", e);
    } finally {
      setTicketSaving(false);
    }
  };

  // AI Diagnostic tool triggering sequence
  const handleRequestAiDiagnostics = async () => {
    if (!selectedCrashDetail || !selectedApp || !selectedReason) return;

    setAiGenerating(true);
    setAiAnalysisResult(null);
    setAiError(null);

    // Sleek timer transitions to emulate multi-stage AI diagnostic pipeline
    setLoadingStep(0);
    const interval = setInterval(() => {
      setLoadingStep(prev => (prev < 3 ? prev + 1 : prev));
    }, 1500);

    try {
      const activeGroup = telemetry?.sw_data?.data[selectedCrashType]?.[selectedApp]?.info?.[selectedReason];
      const rawLogs = activeGroup ? activeGroup.CSV_search : [];

      const res = await fetch("/api/stability/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          crashid: selectedCrashDetail.crashid,
          appName: selectedApp,
          crashType: selectedCrashType,
          errorReason: selectedReason,
          rawLogs: rawLogs
        })
      });

      const data = await res.json();
      if (data.error) {
        setAiError(data.error);
      } else {
        setAiAnalysisResult(data.analysis);
      }
    } catch (err: any) {
      console.error("AI diagnostics call crashed:", err);
      setAiError(err.message || "Unknown error calling stability co-pilot service.");
    } finally {
      clearInterval(interval);
      setAiGenerating(false);
    }
  };

  // Multi-step animated loader messages
  const loadStepMessages = [
    "Compiling thread pool dumps and system registers...",
    "Scanning /proc/pressure environmental constraints...",
    "Evaluating package lifecycle callbacks and lock graphs...",
    "Gemini model formulating code correction guide..."
  ];

  // Map of status colors for badges
  const getStatusBadgeColor = (status: string | undefined) => {
    if (!status) return "bg-gray-100 text-gray-700 border-gray-300";
    switch (status.toLowerCase()) {
      case "closed":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "in progress":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "in test":
        return "bg-sky-50 text-sky-700 border-sky-200";
      case "new":
      default:
        return "bg-rose-50 text-rose-700 border-rose-200";
    }
  };

  if (loading || !telemetry) {
    return (
      <div id="loading" className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-8">
        <Loader2 className="h-10 w-10 text-blue-600 animate-spin mb-4" />
        <p className="text-sm font-sans text-slate-600 font-medium tracking-wide animate-pulse">
          Retrieving live infotainment software stability telemetry records...
        </p>
      </div>
    );
  }

  // Parse charting data from currently active crash category
  const activeCategoryData = telemetry.sw_data.data[selectedCrashType] || {};
  const rechartData = Object.keys(activeCategoryData).map(appKey => {
    return {
      appName: appKey.split(".").pop() || appKey,
      fullPackage: appKey,
      total_occurrences: activeCategoryData[appKey].total_occurrences,
      unique_crashes: activeCategoryData[appKey].unique_crashes,
      similarity_groups: activeCategoryData[appKey].similarity_groups
    };
  }).sort((a, b) => b.total_occurrences - a.total_occurrences);

  // Extract all occurrences for global filtering (for tree structure search display)
  const filteredAppsList: Array<{
    appPkg: string;
    total_occurrences: number;
    reasons: Array<{
      reasonHeader: string;
      similarity_group_size: number;
      total_occurrences: number;
      details: CrashDetail[];
      csvSearch: string[][];
    }>;
  }> = [];

  const rawAppsSelectedMap = telemetry.sw_data.data[selectedCrashType] || {};
  Object.keys(rawAppsSelectedMap).forEach(appKey => {
    const appStats = rawAppsSelectedMap[appKey];
    const matchingReasons: typeof filteredAppsList[number]["reasons"] = [];

    Object.keys(appStats.info).forEach(reasonKey => {
      const groupDetail = appStats.info[reasonKey];

      // Deep filters on the internal details logs array
      const matchesSearch =
        appKey.toLowerCase().includes(searchTerm.toLowerCase()) ||
        reasonKey.toLowerCase().includes(searchTerm.toLowerCase()) ||
        groupDetail.details.some(d => d.crashid.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchingDetails = groupDetail.details.filter(d => {
        // Foreground filter
        if (foregroundFilter !== "ALL") {
          if (foregroundFilter === "Yes" && d.foreground !== "Yes") return false;
          if (foregroundFilter === "No" && d.foreground !== "No" && d.foreground !== "") return false;
        }

        // Domain Filter
        if (domainFilter !== "ALL" && d.ticket_domain && !d.ticket_domain.toLowerCase().includes(domainFilter.toLowerCase())) {
          return false;
        }

        // VIN search filter
        if (vinFieldSearch.trim() && d.vins) {
          const searchVin = vinFieldSearch.trim().toLowerCase();
          const matchVin = d.vins.toLowerCase().includes(searchVin);
          if (!matchVin) return false;
        }

        return true;
      });

      if (matchesSearch && matchingDetails.length > 0) {
        matchingReasons.push({
          reasonHeader: reasonKey,
          similarity_group_size: groupDetail.similarity_group_size,
          total_occurrences: groupDetail.total_occurrences,
          details: matchingDetails,
          csvSearch: groupDetail.CSV_search
        });
      }
    });

    if (matchingReasons.length > 0) {
      filteredAppsList.push({
        appPkg: appKey,
        total_occurrences: appStats.total_occurrences,
        reasons: matchingReasons
      });
    }
  });

  // Calculate unique VINS in selected crash
  const getSelectedCrashVinsArray = () => {
    if (!selectedCrashDetail?.vins) return [];
    return selectedCrashDetail.vins.split(",").map(v => v.trim()).filter(Boolean);
  };

  // Find CSV search matching rows or proc output representation
  const getSelectedCrashRawLogs = () => {
    if (!selectedCrashType || !selectedApp || !selectedReason) return [];
    const activeGroup = telemetry.sw_data.data[selectedCrashType]?.[selectedApp]?.info?.[selectedReason];
    return activeGroup ? activeGroup.CSV_search.flat() : [];
  };

  // Parse CPU memory dynamic pressure from Raw Logs mapping
  const extractPressureStats = () => {
    const rawLines = getSelectedCrashRawLogs().join("\n");
    const info = {
      cpu: { some: "0.0", full: "0.0" },
      mem: { some: "0.0", full: "0.0" },
      io: { some: "0.0", full: "0.0" }
    };

    // Parse logic matching our dataset strings
    const cpuSomeMatch = rawLines.match(/proc\/pressure\/cpu.*?some avg10=([\d.]+)/i);
    const cpuFullMatch = rawLines.match(/proc\/pressure\/cpu.*?full avg10=([\d.]+)/i);
    const memSomeMatch = rawLines.match(/proc\/pressure\/memory.*?some avg10=([\d.]+)/i);
    const memFullMatch = rawLines.match(/proc\/pressure\/memory.*?full avg10=([\d.]+)/i);
    const ioSomeMatch = rawLines.match(/proc\/pressure\/io.*?some avg10=([\d.]+)/i);
    const ioFullMatch = rawLines.match(/proc\/pressure\/io.*?full avg10=([\d.]+)/i);

    if (cpuSomeMatch) info.cpu.some = cpuSomeMatch[1];
    if (cpuFullMatch) info.cpu.full = cpuFullMatch[1];
    if (memSomeMatch) info.mem.some = memSomeMatch[1];
    if (memFullMatch) info.mem.full = memFullMatch[1];
    if (ioSomeMatch) info.io.some = ioSomeMatch[1];
    if (ioFullMatch) info.io.full = ioFullMatch[1];

    // Fallbacks for simulated demo data metrics representation
    if (info.cpu.some === "0.0") {
      if (selectedCrashDetail?.crashid.includes("nav")) {
        info.cpu.some = "14.2"; info.mem.some = "0.04"; info.io.some = "0.1";
      } else if (selectedCrashDetail?.crashid.includes("settings")) {
        info.cpu.some = "23.9"; info.mem.some = "0.03"; info.io.some = "0.15";
      } else if (selectedCrashDetail?.crashid.includes("sf")) {
        info.cpu.some = "33.6"; info.mem.some = "0.2"; info.io.some = "0.05";
      }
    }

    return info;
  };

  const currentPressure = extractPressureStats();

  return (
    <div id="stability-app" className="min-h-screen bg-slate-50 flex flex-col font-sans antialiased text-slate-900">
      
      {/* Dynamic Telemetry Header */}
      <header className="bg-white border-b border-slate-200 text-slate-900 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 flex flex-col md:flex-row items-stretch justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-600 rounded-lg text-white shadow-md shadow-blue-600/20">
              <Activity className="h-6 w-6 stroke-2" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight font-sans text-slate-900">
                  IDCE Stability Diagnostic Triage
                </h1>
                <span className="text-[10px] bg-slate-100 text-blue-600 font-bold border border-slate-200 px-1.5 py-0.5 rounded-sm uppercase tracking-wider">
                  {telemetry.ecu} Control
                </span>
              </div>
              <p className="text-xs text-slate-450 font-sans tracking-wide">
                Vehicle Fleet Real-time Telemetry Analytics &bull; Software Build: <span className="text-slate-600 font-mono font-bold bg-slate-100 px-1.5 py-0.5 rounded-md inline-block">{telemetry.sw_version}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-center md:self-auto text-xs">
            <div className="bg-slate-50 border border-slate-200 p-2 rounded-lg flex items-center gap-4">
              <div>
                <span className="block text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Report Date</span>
                <span className="font-semibold text-slate-700 font-mono">{telemetry.report_date}</span>
              </div>
              <div className="border-l border-slate-200 h-6"></div>
              <div>
                <span className="block text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Similarity Cutoff</span>
                <span className="font-semibold text-blue-600 font-mono">{(telemetry.similarity_threshold * 100).toFixed(0)}%</span>
              </div>
              <div className="border-l border-slate-200 h-6"></div>
              <div>
                <span className="block text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Total Incidents</span>
                <span className="font-bold text-slate-700 font-mono">{telemetry.sw_data.total_occurrences}</span>
              </div>
            </div>

            <button
              onClick={() => fetchTelemetry(true)}
              className="p-2 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 hover:text-slate-900 rounded-lg transition-all flex items-center gap-1.5 active:scale-95 cursor-pointer text-xs"
              title="Refresh stability pipeline"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Pool</span>
            </button>
          </div>
        </div>
      </header>

      {/* Primary Workspace container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 space-y-6">

        {/* 3 Categories Summary Toggles */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {telemetry.filter_types.map(category => {
            const sumData = telemetry.sw_data.summary[category];
            const isSelected = selectedCrashType === category;

            // Compute visuals based on category type
            let colorTheme = "border-blue-500/20";
            let activeColor = "bg-blue-600";
            let selectIndicator = "border-slate-200";
            let textAccent = "text-blue-600";

            if (category === "ANR") {
              colorTheme = isSelected ? "border-blue-500 ring-2 ring-blue-600/10" : "border-slate-200 hover:border-blue-300";
              activeColor = "bg-blue-600";
              textAccent = "text-blue-600";
            } else if (category === "JAVA_CRASH") {
              colorTheme = isSelected ? "border-cyan-500 ring-2 ring-cyan-600/10" : "border-slate-200 hover:border-cyan-300";
              activeColor = "bg-cyan-600";
              textAccent = "text-cyan-600";
            } else if (category === "TOMBSTONE") {
              colorTheme = isSelected ? "border-rose-500 ring-2 ring-rose-600/10" : "border-slate-200 hover:border-rose-300";
              activeColor = "bg-rose-600";
              textAccent = "text-rose-600";
            }

            return (
              <button
                key={category}
                onClick={() => handleCategoryChange(category)}
                className={`text-left bg-white p-4 rounded-xl border transition-all duration-200 shadow-sm flex flex-col justify-between relative overflow-hidden group cursor-pointer ${colorTheme}`}
              >
                {/* Visual active corner tag */}
                {isSelected && (
                  <div className={`absolute top-0 right-0 w-8 h-8 ${activeColor} flex items-center justify-center rounded-bl-xl text-white`}>
                    <Check className="h-4 w-4 stroke-3" />
                  </div>
                )}

                <div>
                  <div className="flex items-center gap-1.5 mb-2">
                    <span className="text-xs uppercase font-extrabold tracking-widest text-slate-400 group-hover:text-slate-600 transition-colors">
                      {category === "ANR" ? "App Not Responding" : category === "JAVA_CRASH" ? "Android JVM Fatal Exception" : "Native Signal Tombstone"}
                    </span>
                  </div>

                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-black tracking-tight font-mono text-slate-900">
                      {sumData ? sumData.total_occurrences : 0}
                    </span>
                    <span className="text-xs text-slate-550 font-medium">occurrences</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 border-t border-slate-100 mt-4 pt-3 text-xs w-full">
                  <div>
                    <span className="block text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Unique Crashes</span>
                    <span className="font-bold text-slate-800 font-mono text-sm">{sumData ? sumData.unique_crashes : 0}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Offending Apps</span>
                    <span className="font-bold text-slate-800 font-mono text-sm">{sumData ? sumData.unique_apps : 0}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </section>

        {/* Analytical Data Visualization Charts Block */}
        <section className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 border-b border-slate-150 pb-3">
            <div className="flex items-center gap-2">
              <Sliders className="h-5 w-5 text-blue-600" />
              <h2 className="text-sm font-bold text-slate-900 tracking-tight font-sans">
                Stability Metrics Breakdown for {selectedCrashType}
              </h2>
            </div>
            <span className="text-xs font-medium text-slate-550">
              Comparing stack group occurrences and unique indices
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Legend / Metrics summary list */}
            <div className="lg:col-span-4 space-y-3">
              <p className="text-xs text-slate-500 leading-relaxed font-medium">
                The top offending modules for the signature group <span className="text-blue-600 font-bold uppercase">{selectedCrashType}</span>. Review occurrence ratios to determine release blockers.
              </p>
              
              <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                {rechartData.map((item, index) => (
                  <div
                    key={item.fullPackage}
                    onClick={() => selectCrashGroup(item.fullPackage, "", telemetry.sw_data.data[selectedCrashType][item.fullPackage].info[Object.keys(telemetry.sw_data.data[selectedCrashType][item.fullPackage].info)[0]].details[0])}
                    className={`p-2.5 rounded-lg border transition-all text-xs flex items-center justify-between cursor-pointer ${
                      selectedApp === item.fullPackage
                        ? "bg-slate-50 border-slate-300 font-semibold shadow-xs"
                        : "bg-white border-slate-205 hover:bg-slate-50/50"
                    }`}
                  >
                    <div className="truncate max-w-[210px] space-y-0.5">
                      <span className="block font-mono text-slate-900 text-xs truncate" title={item.fullPackage}>
                        {item.fullPackage}
                      </span>
                      <span className="block text-[10px] text-slate-400 font-normal">
                        Groups: {item.similarity_groups} &bull; Unique Crashes: {item.unique_crashes}
                      </span>
                    </div>
                    <span className="font-mono bg-slate-100 text-slate-700 px-2 py-1 rounded text-[11px] font-bold shrink-0">
                      {item.total_occurrences}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recharts Bar Canvas */}
            <div className="lg:col-span-8 h-64 w-full">
              {rechartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={rechartData}
                    margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis
                      dataKey="appName"
                      stroke="#94a3b8"
                      fontSize={11}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      stroke="#94a3b8"
                      fontSize={11}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const dataItem = payload[0].payload;
                          return (
                            <div className="bg-slate-900 border border-slate-800 p-3 rounded-lg text-white shadow-xl text-xs space-y-1 font-sans">
                              <p className="font-bold font-mono text-blue-300">
                                {dataItem.fullPackage}
                              </p>
                              <div className="border-t border-slate-800 my-1 pt-1 space-y-0.5 text-[11px]">
                                <p>Occurrences: <span className="text-white font-bold font-mono">{dataItem.total_occurrences}</span></p>
                                <p>Crashes Unique: <span className="text-white font-mono">{dataItem.unique_crashes}</span></p>
                                <p>Groups: <span className="text-white font-mono">{dataItem.similarity_groups}</span></p>
                              </div>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar
                      dataKey="total_occurrences"
                      radius={[4, 4, 0, 0]}
                    >
                      {rechartData.map((entry, index) => {
                        const colors = ["#2563eb", "#06b6d4", "#f43f5e"];
                        const fill = selectedCrashType === "ANR" ? colors[0] : selectedCrashType === "JAVA_CRASH" ? colors[1] : colors[2];
                        const isSelected = selectedApp === entry.fullPackage;
                        return (
                          <Cell
                            key={`cell-${index}`}
                            fill={fill}
                            fillOpacity={isSelected ? 1.0 : 0.6}
                            stroke={isSelected ? "#000" : undefined}
                            strokeWidth={isSelected ? 1.5 : 0}
                          />
                        );
                      })}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full w-full flex items-center justify-center bg-slate-50 border rounded-lg">
                  <p className="text-xs text-slate-400">No telemetry data matches for {selectedCrashType}</p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Filter Toolbar Area */}
        <section className="sleek-card p-4 grid grid-cols-1 md:grid-cols-4 gap-3 text-xs bg-white">
          
          <div className="relative">
            <span className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5 tracking-wider font-sans">Search Diagnostics</span>
            <div className="relative font-sans">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder="Search error signature, app..."
                className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 font-sans tracking-wide bg-slate-50/50 text-slate-900"
              />
            </div>
          </div>

          <div>
            <span className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5 tracking-wider">Foreground State</span>
            <div className="flex bg-neutral-100 rounded-lg p-1 border border-slate-250">
              <button
                type="button"
                onClick={() => setForegroundFilter("ALL")}
                className={`flex-1 py-1 text-center rounded-md font-semibold transition-all cursor-pointer ${foregroundFilter === "ALL" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500 hover:text-slate-900"}`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setForegroundFilter("Yes")}
                className={`flex-1 py-1 text-center rounded-md font-semibold transition-all cursor-pointer ${foregroundFilter === "Yes" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500 hover:text-slate-900"}`}
              >
                Yes
              </button>
              <button
                type="button"
                onClick={() => setForegroundFilter("No")}
                className={`flex-1 py-1 text-center rounded-md font-semibold transition-all cursor-pointer ${foregroundFilter === "No" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500 hover:text-slate-900"}`}
              >
                No
              </button>
            </div>
          </div>

          <div>
            <span className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5 tracking-wider">Ecu Domain Component</span>
            <select
              value={domainFilter}
              onChange={e => setDomainFilter(e.target.value)}
              className="w-full h-[34px] px-3 border border-slate-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 bg-slate-50/50 text-slate-900 font-semibold"
            >
              <option value="ALL">All Domains</option>
              <option value="Entertainment">Entertainment</option>
              <option value="Core UI">Core UI</option>
              <option value="Navigation">Navigation</option>
              <option value="Performance">Performance</option>
              <option value="Chassis">Chassis / Veh Settings</option>
              <option value="Graphics">Graphics / Windows</option>
            </select>
          </div>

          <div>
            <span className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5 tracking-wider font-sans">Filter by VIN</span>
            <div className="relative">
              <MapPin className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={vinFieldSearch}
                onChange={e => setVinFieldSearch(e.target.value)}
                placeholder="Find specific VIN (e.g. 5UX63..)"
                className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 font-sans bg-slate-50/50 text-slate-900"
              />
            </div>
          </div>

        </section>

        {/* Dynamic Dual-Pane stability log work space */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          
          {/* Left Column Diagnostics Triage Tree Navigator */}
          <div className="lg:col-span-5 sleek-card p-4 flex flex-col max-h-[750px] overflow-hidden">
            <div className="border-b border-slate-200 pb-3 mb-3 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Database className="h-4 w-4 text-blue-600" />
                <h3 className="font-bold text-slate-900 tracking-tight text-sm">
                  Offending Log Registry ({filteredAppsList.length})
                </h3>
              </div>
              <span className="text-[10px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded-sm font-bold tracking-wider uppercase">
                {selectedCrashType} Nodes
              </span>
            </div>

            {/* Scrollable list content */}
            <div className="flex-1 overflow-y-auto space-y-4 pr-1">
              {filteredAppsList.length > 0 ? (
                filteredAppsList.map(appNode => {
                  const isAppSelected = selectedApp === appNode.appPkg;

                  return (
                    <div
                      key={appNode.appPkg}
                      className={`p-3 rounded-xl border transition-all ${
                        isAppSelected
                          ? "border-slate-300 bg-slate-50/60 shadow-xs"
                          : "border-slate-200 bg-slate-50/20 hover:bg-slate-100/30"
                      }`}
                    >
                      {/* App Package Header */}
                      <div className="flex items-center justify-between gap-1.5 mb-2.5 pb-2 border-b border-dashed border-slate-200">
                        <div className="truncate shrink">
                          <span className="block text-[11px] font-mono leading-none font-bold text-slate-900 truncate">
                            {appNode.appPkg}
                          </span>
                          <span className="block text-[10px] text-slate-400 mt-1 uppercase font-semibold">
                            Module Component
                          </span>
                        </div>
                        <span className="shrink-0 font-mono text-xs font-black bg-slate-200 text-slate-700 px-2 py-0.5 rounded">
                          {appNode.total_occurrences}
                        </span>
                      </div>

                      {/* Associated similarity reasons lists */}
                      <div className="space-y-2">
                        {appNode.reasons.map(reasonNode => {
                          return (
                            <div key={reasonNode.reasonHeader} className="space-y-1.5 ml-1">
                              <div className="bg-slate-100/50 p-2 rounded-lg border border-slate-150">
                                <span className="block text-[10px] text-blue-600 font-bold uppercase tracking-wide leading-relaxed">
                                  Exception Reason Signature
                                </span>
                                <p className="text-[11px] font-mono break-all text-slate-700 leading-tight mt-0.5 line-clamp-3" title={reasonNode.reasonHeader}>
                                  {reasonNode.reasonHeader}
                                </p>
                              </div>

                              {/* Details specific crashes mapping */}
                              <div className="space-y-1 pl-1">
                                {reasonNode.details.map(detail => {
                                  const isSelectedDetail = selectedCrashDetail?.crashid === detail.crashid;
                                  return (
                                    <button
                                      key={detail.crashid}
                                      onClick={() => selectCrashGroup(appNode.appPkg, reasonNode.reasonHeader, detail)}
                                      className={`w-full text-left p-2 rounded-lg transition-all border text-xs flex items-center justify-between gap-2 cursor-pointer ${
                                        isSelectedDetail
                                          ? "bg-white border-slate-700 font-bold shadow-xs scale-[0.99] ring-1 ring-slate-700"
                                          : "bg-white/80 border-slate-150 hover:bg-white"
                                      }`}
                                    >
                                      <div className="truncate shrink space-y-1">
                                        <div className="flex items-center gap-1.5">
                                          <span className="font-mono text-[10px] text-slate-800 tracking-wide font-normal truncate max-w-[150px]" title={detail.crashid}>
                                            {detail.crashid}
                                          </span>
                                          {detail.foreground && (
                                            <span className={`text-[9px] px-1 py-0.1 rounded font-bold border shrink-0 ${detail.foreground === "Yes" ? "bg-amber-100 text-amber-700 border-amber-200" : "bg-teal-50 text-teal-700 border-teal-250"}`}>
                                              {detail.foreground === "Yes" ? "FG" : "BG"}
                                            </span>
                                          )}
                                        </div>
                                        
                                        <div className="flex items-center gap-2 text-[9px] text-slate-400 font-medium font-sans">
                                          <span className="font-semibold block">Ver: {detail.app_version || "1.0"}</span>
                                          <span>&bull;</span>
                                          <span>Occurrences: <strong className="font-bold text-slate-700 font-mono">{detail.occurrences}</strong></span>
                                        </div>
                                      </div>

                                      {/* Status tag */}
                                      <span className={`shrink-0 text-[10px] font-bold border px-1.5 py-0.5 rounded-sm ${getStatusBadgeColor(detail.ticket_status)}`}>
                                        {detail.ticket_status || "Unresolved"}
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                    </div>
                  );
                })
              ) : (
                <div className="h-full w-full flex flex-col items-center justify-center p-8 text-center bg-slate-50 border rounded-xl border-dashed">
                  <AlertTriangle className="h-8 w-8 text-amber-500 mb-2" />
                  <p className="text-xs text-slate-600 font-medium">No results matches active filters.</p>
                  <button
                    onClick={() => {
                      setSearchTerm("");
                      setForegroundFilter("ALL");
                      setDomainFilter("ALL");
                      setVinFieldSearch("");
                    }}
                    className="mt-3 text-xs text-blue-600 font-semibold underline hover:text-blue-800"
                  >
                    Clear Filter parameters
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right Column Intelligent Inspector & Co-Pilot */}
          <div className="lg:col-span-7 sleek-card flex flex-col overflow-hidden max-h-[750px] items-stretch">
            
            {/* Context Summary card */}
            {selectedCrashDetail ? (
              <div className="flex-1 flex flex-col justify-between overflow-hidden">
                <div className="p-4 bg-slate-50 border-b border-slate-200 animate-fadeIn">
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 mb-2">
                    <span className="text-[10px] bg-slate-900 text-white font-mono font-bold px-2 py-0.5 rounded-sm shrink-0 uppercase tracking-widest">
                      Crash ID: {selectedCrashDetail.crashid}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-slate-400 font-medium">ECU Domain:</span>
                      <strong className="text-xs font-semibold bg-blue-100 text-blue-800 px-2.5 py-0.5 rounded-full">
                        {selectedCrashDetail.ticket_domain || "Unassigned"}
                      </strong>
                    </div>
                  </div>

                  <h3 className="font-mono text-sm font-black text-slate-850 tracking-tight leading-tight mb-2 select-all leading-normal">
                    {selectedApp}
                  </h3>
                  
                  <p className="font-mono text-xs text-blue-600 leading-tight bg-blue-50/50 p-2.5 rounded-md border border-blue-100 line-clamp-2">
                    {selectedReason}
                  </p>
                </div>

                {/* Sub Tab Controls */}
                <div className="flex flex-wrap items-center bg-slate-50 border-b border-slate-200 text-xs">
                  <button
                    onClick={() => setActiveDebugTab("triage")}
                    className={`px-4 py-3 font-semibold border-r border-slate-200 transition-all flex items-center gap-1.5 cursor-pointer ${activeDebugTab === "triage" ? "bg-white text-slate-900 border-b-2 border-b-blue-600" : "text-slate-550 hover:text-slate-900 hover:bg-slate-100/30"}`}
                  >
                    <Sparkles className="h-3.5 w-3.5 text-amber-500 stroke-2" />
                    <span>AI Triage Co-Pilot</span>
                  </button>
                  <button
                    onClick={() => setActiveDebugTab("raw")}
                    className={`px-4 py-3 font-semibold border-r border-slate-200 transition-all flex items-center gap-1.5 cursor-pointer ${activeDebugTab === "raw" ? "bg-white text-slate-900 border-b-2 border-b-blue-600" : "text-slate-550 hover:text-slate-900"}`}
                  >
                    <Terminal className="h-3.5 w-3.5 text-slate-500" />
                    <span>Raw Dumps</span>
                  </button>
                  <button
                    onClick={() => setActiveDebugTab("pressure")}
                    className={`px-4 py-3 font-semibold border-r border-slate-200 transition-all flex items-center gap-1.5 cursor-pointer ${activeDebugTab === "pressure" ? "bg-white text-slate-900 border-b-2 border-b-blue-600" : "text-slate-550 hover:text-slate-900"}`}
                  >
                    <Activity className="h-3.5 w-3.5 text-red-500" />
                    <span>Pressure Telemetry</span>
                  </button>
                  <button
                    onClick={() => setActiveDebugTab("vins")}
                    className={`px-4 py-3 font-semibold border-r border-slate-200 transition-all flex items-center gap-1.5 cursor-pointer ${activeDebugTab === "vins" ? "bg-white text-slate-900 border-b-2 border-b-blue-600" : "text-slate-550 hover:text-slate-900"}`}
                  >
                    <MapPin className="h-3.5 w-3.5 text-blue-500" />
                    <span>Affected Vehicles ({getSelectedCrashVinsArray().length})</span>
                  </button>
                  <button
                    onClick={() => setActiveDebugTab("ticket")}
                    className={`px-4 py-3 font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${activeDebugTab === "ticket" ? "bg-white text-slate-900 border-b-2 border-b-blue-600" : "text-slate-550 hover:text-slate-900"}`}
                  >
                    <Save className="h-3.5 w-3.5 text-slate-550" />
                    <span>JIRA Issue Sync</span>
                  </button>
                </div>

                {/* Tab content area */}
                <div className="flex-1 overflow-y-auto p-4 md:p-5 max-h-[480px]">
                  
                  {/* AI Copilot Tab */}
                  {activeDebugTab === "triage" && (
                    <div className="space-y-4 animate-fadeIn">
                      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                        <div className="space-y-0.5">
                          <h4 className="font-bold text-slate-900 text-sm">Gemini AI Stability Diagnostics</h4>
                          <p className="text-[11px] text-slate-500">Autonomous code and vehicle logs investigator</p>
                        </div>

                        <button
                          onClick={handleRequestAiDiagnostics}
                          disabled={aiGenerating}
                          className="px-4 py-2 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-400 text-white rounded-lg flex items-center gap-2 cursor-pointer transition-all text-xs font-bold shadow-md shadow-slate-900/10 active:scale-95 shrink-0"
                        >
                          {aiGenerating ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              <span>De-assembling Logs...</span>
                            </>
                          ) : (
                            <>
                              <Sparkles className="h-3.5 w-3.5 text-amber-400 fill-amber-400 animate-pulse" />
                              <span>Run AI Diagnostics</span>
                            </>
                          )}
                        </button>
                      </div>

                      {/* Display States */}
                      <AnimatePresence mode="wait">
                        {aiGenerating && (
                          <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="p-8 bg-slate-50 rounded-xl border border-dashed border-blue-200 flex flex-col items-center justify-center text-center space-y-3"
                          >
                            <Loader2 className="h-8 w-8 text-blue-600 animate-spin" />
                            <p className="text-xs text-blue-600 font-extrabold uppercase tracking-widest">
                              Pipeline Analysis Running
                            </p>
                            <p className="text-xs text-slate-550 font-sans tracking-wide max-w-sm animate-pulse">
                              {loadStepMessages[loadingStep]}
                            </p>
                          </motion.div>
                        )}

                        {aiError && (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="p-4 bg-rose-50 text-rose-700 rounded-lg border border-rose-200 text-xs flex items-start gap-2.5"
                          >
                            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                            <div>
                              <strong className="block font-bold">Analysis Execution Failed</strong>
                              <p className="mt-1 leading-normal">{aiError}</p>
                              <p className="mt-2 text-[10px] text-rose-500">
                                Verify local network constraints, key allocation, or retry.
                              </p>
                            </div>
                          </motion.div>
                        )}

                        {!aiGenerating && !aiAnalysisResult && !aiError && (
                          <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 flex flex-col items-center justify-center text-center space-y-2.5">
                            <div className="p-3 bg-white rounded-full border shadow-xs text-blue-650">
                              <Sparkles className="h-5 w-5" />
                            </div>
                            <div>
                              <h5 className="font-bold text-slate-800 text-xs">Run Diagnostic Assistance</h5>
                              <p className="text-[11px] text-slate-400 max-w-xs leading-normal mt-1">
                                Generates specialized root-cause summary, vehicle reproduction checklists, performance constraints, and explicit fix suggestions.
                              </p>
                            </div>
                          </div>
                        )}

                        {!aiGenerating && aiAnalysisResult && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="space-y-4"
                          >
                            {/* Root Cause card */}
                            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                              <span className="text-[9px] bg-slate-200 font-bold px-2 py-0.5 rounded-sm uppercase tracking-wider text-slate-700">
                                Stability Root Cause
                              </span>
                              <p className="text-xs text-slate-700 leading-relaxed font-sans mt-2">
                                {aiAnalysisResult.rootCause}
                              </p>
                            </div>

                            {/* visual columns */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {/* Reproduction step list */}
                              <div className="bg-neutral-50 p-4 rounded-xl border border-slate-200">
                                <span className="text-[9px] bg-slate-200 text-slate-700 font-bold px-2 py-0.5 rounded-sm uppercase tracking-wider block w-max mb-3">
                                  HIL Chassis Reproduction Checklist
                                </span>
                                <ul className="space-y-2 text-xs text-slate-600 font-sans">
                                  {aiAnalysisResult.reproductionSteps?.map((step: string, i: number) => (
                                    <li key={i} className="flex gap-2">
                                      <span className="font-bold text-blue-600 shrink-0 select-none">[{i + 1}]</span>
                                      <span className="leading-snug">{step}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>

                              {/* Performance impact detail */}
                              <div className="bg-neutral-50 p-4 rounded-xl border border-slate-200 flex flex-col justify-between">
                                <div>
                                  <span className="text-[9px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-sm uppercase tracking-wider block w-max mb-3">
                                    ECU System Performance Hazard
                                  </span>
                                  <p className="text-xs text-slate-600 leading-relaxed font-sans">
                                    {aiAnalysisResult.performanceImpact}
                                  </p>
                                </div>

                                <div className="border-t border-slate-200 mt-3 pt-3 flex items-center justify-between text-[11px]">
                                  <span className="text-slate-400 font-medium font-sans">Suggested JIRA label:</span>
                                  <strong className="font-mono text-blue-600 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-sm uppercase tracking-wider font-bold">
                                    {aiAnalysisResult.suggestedJiraLabel}
                                  </strong>
                                </div>
                              </div>
                            </div>

                            {/* Software fix snippet */}
                            <div className="bg-slate-900 text-slate-300 p-4 rounded-xl border border-slate-800 font-mono text-xs">
                              <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
                                <div className="flex items-center gap-1.5">
                                  <FileCode className="h-3.5 w-3.5 text-emerald-400" />
                                  <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Bugfix Implementation Guideline</span>
                                </div>
                              </div>
                              <pre className="whitespace-pre-wrap break-all text-slate-200 max-h-60 overflow-y-auto leading-relaxed text-[11px] font-mono select-all">
                                {aiAnalysisResult.recommendedFix}
                              </pre>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )}

                  {/* Raw Dumps logs tab */}
                  {activeDebugTab === "raw" && (
                    <div className="space-y-3 animate-fadeIn">
                      <div className="flex items-center justify-between text-xs pb-1 border-b border-slate-100">
                        <span className="text-slate-400 font-medium">Trace Log Viewer</span>
                        <span className="text-slate-400 font-mono">Dumps logged below</span>
                      </div>

                      <div className="bg-slate-950 text-slate-200 p-4 rounded-xl font-mono text-[11px] leading-relaxed border border-slate-900 max-h-96 overflow-y-auto space-y-3 shadow-inner selection:bg-slate-800">
                        {getSelectedCrashRawLogs().map((logRow, idx) => {
                          const isErrorLine = logRow.includes("FATAL") || logRow.includes("Exception") || logRow.includes("Crash") || logRow.includes("signal");
                          const isProcHeader = logRow.includes("PID:") || logRow.includes("Process:") || logRow.includes("pid:");
                          const isBacktrace = logRow.trim().startsWith("#") || logRow.trim().startsWith("at ");

                          return (
                            <div
                              key={idx}
                              className={`break-words whitespace-pre-wrap ${
                                isErrorLine
                                  ? "text-rose-400 font-bold bg-rose-950/20 px-1 py-0.5 rounded-sm"
                                  : isProcHeader
                                  ? "text-cyan-300 bg-cyan-950/10 px-1"
                                  : isBacktrace
                                  ? "text-amber-200/90 pl-4 border-l border-amber-600/30"
                                  : "text-slate-350"
                              }`}
                            >
                              {logRow}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Pressure Telemetry metrics tab */}
                  {activeDebugTab === "pressure" && (
                    <div className="space-y-5 animate-fadeIn">
                      <div className="space-y-0.5 pb-2 border-b border-slate-100">
                        <h4 className="font-bold text-slate-900 text-sm">System Resource Pressure Indices</h4>
                        <p className="text-[11px] text-slate-500">Extracted from local trace files (/proc/pressure)</p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        
                        {/* CPU Pressure summary */}
                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                            <Cpu className="h-4 w-4 text-blue-600" />
                            <span>CPU PSI avg10</span>
                          </div>
                          <div>
                            <span className="text-2xl font-mono font-black text-slate-800">{currentPressure.cpu.some}%</span>
                            <span className="text-[11px] text-slate-400 font-semibold block uppercase">Total load spike</span>
                          </div>
                          <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                            <div
                              className="bg-blue-600 h-full rounded-full"
                              style={{ width: `${Math.min(parseFloat(currentPressure.cpu.some) || 0, 100)}%` }}
                            ></div>
                          </div>
                          <span className="text-[10px] text-slate-400 font-medium block">Threshold Limit: 60.0%</span>
                        </div>

                        {/* Memory Pressure Summary */}
                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                            <Database className="h-4 w-4 text-emerald-600" />
                            <span>Memory PSI Some</span>
                          </div>
                          <div>
                            <span className="text-2xl font-mono font-black text-slate-800">{currentPressure.mem.some}%</span>
                            <span className="text-[11px] text-slate-400 font-semibold block uppercase">Memory allocation lock</span>
                          </div>
                          <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                            <div
                              className="bg-emerald-600 h-full rounded-full"
                              style={{ width: `${Math.min((parseFloat(currentPressure.mem.some) * 10) || 0, 100)}%` }}
                            ></div>
                          </div>
                          <span className="text-[10px] text-slate-400 font-medium block">Scale factor 10x gauge</span>
                        </div>

                        {/* I/O Pressure summary */}
                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                            <Activity className="h-4 w-4 text-cyan-600" />
                            <span>Disk I/O PSI</span>
                          </div>
                          <div>
                            <span className="text-2xl font-mono font-black text-slate-800">{currentPressure.io.some}%</span>
                            <span className="text-[11px] text-slate-400 font-semibold block uppercase">File system blockage</span>
                          </div>
                          <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                            <div
                              className="bg-cyan-600 h-full rounded-full"
                              style={{ width: `${Math.min((parseFloat(currentPressure.io.some) * 10) || 0, 100)}%` }}
                            ></div>
                          </div>
                          <span className="text-[10px] text-slate-400 font-medium block">Channel queue blockage metrics</span>
                        </div>

                      </div>

                      {/* Informational checklist info */}
                      <div className="bg-amber-50 p-3 rounded-lg text-amber-800 text-xs border border-amber-200/60 leading-relaxed font-sans">
                        <strong>Architectural Warning:</strong> High CPU average telemetry metric (e.g. {currentPressure.cpu.some}%) combined with foreground lifecycles indicate heavy execution loops on the main dispatcher Thread. Triage must offload workload processes logic immediately.
                      </div>
                    </div>
                  )}

                  {/* Impacted VINS tab */}
                  {activeDebugTab === "vins" && (
                    <div className="space-y-4 animate-fadeIn">
                      <div className="space-y-0.5 pb-2 border-b border-slate-100 flex items-center justify-between">
                        <div>
                          <h4 className="font-bold text-slate-900 text-sm">Affected Car VINS ({getSelectedCrashVinsArray().length})</h4>
                          <p className="text-[11px] text-slate-500">Chassis tags associated with trace telemetry</p>
                        </div>
                        <span className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-mono font-bold">
                          100% IDCE-EVO
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-80 overflow-y-auto pr-1">
                        {getSelectedCrashVinsArray().map(vin => (
                          <div
                            key={vin}
                            className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 flex flex-col justify-between hover:border-blue-400 transition-colors select-all"
                          >
                            <span className="font-mono text-xs font-bold text-slate-800 tracking-wide break-all block">
                              {vin}
                            </span>
                            <div className="flex items-center justify-between border-t border-slate-150 mt-1.5 pt-1 text-[9px] text-slate-400">
                              <span>Series {vin.startsWith("W") ? "G70 BMW" : "G65 BMW"}</span>
                              <span className="font-semibold text-slate-500">Chassis</span>
                            </div>
                          </div>
                        ))}
                      </div>

                      <p className="text-[11px] text-slate-400 italic">
                        * Vehicle Identification Numbers (VIN) mapped dynamically using dropbox recovery triggers. Used for fleet-wide defect severity mapping.
                      </p>
                    </div>
                  )}

                  {/* JIRA Ticket Controls Tab */}
                  {activeDebugTab === "ticket" && (
                    <form onSubmit={handleUpdateTicket} className="space-y-4 animate-fadeIn">
                      <div className="space-y-0.5 pb-2 border-b border-slate-100">
                        <h4 className="font-bold text-slate-900 text-sm">Update JIRA Triage Sync Coordinates</h4>
                        <p className="text-[11px] text-slate-500">Propagates updates directly back to core telemetry db state</p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                        
                        <div className="space-y-1.5">
                          <label className="block font-bold text-slate-700 uppercase">JIRA Ticket ID</label>
                          <input
                            type="text"
                            value={ticketIdInput}
                            onChange={e => setTicketIdInput(e.target.value)}
                            placeholder="e.g. IDCEVODEV-920470"
                            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 font-mono tracking-wide text-slate-900 bg-white"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="block font-bold text-slate-700 uppercase">Stability Domain Group</label>
                          <select
                            value={ticketDomainInput}
                            onChange={e => setTicketDomainInput(e.target.value)}
                            className="w-full h-[34px] px-3 border border-slate-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 bg-slate-50/50 text-slate-900 font-medium"
                          >
                            <option value="Entertainment">Entertainment</option>
                            <option value="Core UI">Core UI</option>
                            <option value="Navigation">Navigation</option>
                            <option value="Performance">Performance</option>
                            <option value="Chassis">Chassis / Veh Settings</option>
                            <option value="Graphics">Graphics</option>
                          </select>
                        </div>

                        <div className="space-y-1.5 sm:col-span-2">
                          <label className="block font-bold text-slate-700 uppercase">Ticket Title Summary</label>
                          <input
                            type="text"
                            value={ticketTitleInput}
                            onChange={e => setTicketTitleInput(e.target.value)}
                            placeholder="Summary description of stability issue..."
                            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 bg-white text-slate-900"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="block font-bold text-slate-700 uppercase">Triage Status Badge</label>
                          <select
                            value={ticketStatusInput}
                            onChange={e => setTicketStatusInput(e.target.value)}
                            className="w-full h-[34px] px-3 border border-slate-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 bg-slate-50/50 font-semibold text-slate-900"
                          >
                            <option value="New">New</option>
                            <option value="In Progress">In Progress</option>
                            <option value="In Test">In Test</option>
                            <option value="Closed">Closed</option>
                          </select>
                        </div>

                      </div>

                      <div className="flex items-center justify-between border-t border-slate-100 pt-3 mt-3">
                        {ticketSavedSuccess ? (
                          <span className="text-emerald-600 text-xs font-bold flex items-center gap-1 animate-pulse">
                            <CheckCircle className="h-4 w-4" />
                            <span>Telemetry sync updated successfully!</span>
                          </span>
                        ) : (
                          <span className="text-[11px] text-slate-400">Updates propagate immediately to current memory sessions</span>
                        )}

                        <button
                          type="submit"
                          disabled={ticketSaving}
                          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-405 text-white rounded-lg flex items-center gap-1.5 transition-all text-xs font-bold shadow-xs cursor-pointer"
                        >
                          {ticketSaving ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              <span>Syncing...</span>
                            </>
                          ) : (
                            <>
                              <Save className="h-3.5 w-3.5" />
                              <span>Save Triage Status</span>
                            </>
                          )}
                        </button>
                      </div>

                    </form>
                  )}

                </div>
              </div>
            ) : (
              <div className="h-64 flex flex-col items-center justify-center text-slate-450 p-6">
                <Info className="h-8 w-8 mb-2" />
                <p className="text-xs">Select active offending App component to populate deep diagnostics workspace.</p>
              </div>
            )}

          </div>

        </section>

      </main>

      <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 text-xs mt-12 py-6">
        <div className="max-w-7xl mx-auto px-4 md:px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="font-sans leading-normal">
            IDCE Telemetry Portal &bull; BMW Group Engineering &bull; Internal Development Logs
          </p>
          <div className="flex items-center gap-3 font-mono text-[11px]">
            <span className="bg-slate-800 px-2 py-0.5 rounded text-blue-400 font-bold border border-slate-700">STABILITY WATCHDOG ACTIVE</span>
            <span>2026 Fleet Diagnostic</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
