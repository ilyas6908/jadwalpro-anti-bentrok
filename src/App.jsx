import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Calendar,
  Clock,
  Users,
  Settings,
  Trash2,
  Edit3,
  Copy,
  RotateCcw,
  Lock,
  Unlock,
  Sun,
  Moon,
  MessageCircle,
  Printer,
  Wand2,
  X,
  CheckCircle2,
  AlertTriangle,
  Download,
  Upload,
  Home,
  LayoutGrid,
  Sparkles,
  Share2,
  Search,
  Filter,
  Command,
  Undo2,
  QrCode,
  BarChart3,
  Maximize2,
  Minimize2,
  Send,
  History,
  Flag,
  Bell,
  Menu,
  BookOpen,
  HelpCircle,
  CheckCheck,
  ExternalLink,
  FileSpreadsheet,
  Link2,
  Eye,
  Shield,
  Building2,
  MonitorSmartphone,
  KeyRound,
  Volume2,
  VolumeX,
  BellRing,
  IdCard,
  UserCheck,
  ClipboardCheck,
  Cloud,
  CloudUpload,
  CloudDownload,
  CalendarRange,
  Palette,
  Compass,
  Image as ImageIcon,
  Wifi,
  WifiOff,
} from 'lucide-react';
import HoverTooltipEngine from './components/HoverTooltipEngine.jsx';
import CalendarAgendaCard from './components/CalendarAgendaCard.jsx';
import GuideSection from './components/GuideSection.jsx';
import LiveNowCard from './components/LiveNowCard.jsx';
import ExamSchedulePanel from './components/ExamSchedulePanel.jsx';
import PiketInvalPanel from './components/PiketInvalPanel.jsx';
import ScheduleAnalyticsPanel from './components/ScheduleAnalyticsPanel.jsx';
import EkskulAndShiftPanel from './components/EkskulPanel.jsx';
import VersionStatusAndModal from './components/VersionStatusAndModal.jsx';
import BentoStatCard from './components/BentoStatCard.jsx';
import SpotlightTour from './components/SpotlightTour.jsx';
import PeriodManagerModal from './components/PeriodManagerModal.jsx';
import {
  launchConfettiCelebration,
  downloadOrShareSummaryCard,
} from './utils/celebrationAndShareCard.js';
import { playSchoolBell, parseTimeRange } from './utils/bellAudio.js';
import { optimizeScheduleGaps } from './utils/scheduleOptimizer.js';
import { exportTeacherScheduleToIcs } from './utils/icsExport.js';
import { buildSmp24RombelPreset } from './utils/smpPreset.js';
import {
  SUPABASE_SQL_SNIPPET,
  pushStateToSupabase,
  pullStateFromSupabase,
} from './utils/cloudSync.js';
import {
  APP_VERSION,
  BUILD_NUMBER,
  APP_BUILD,
  SPECIAL_ROOMS,
  INITIAL_SCHOOL,
  DEFAULT_CLASSES,
  DEFAULT_TEACHERS,
  DAYS_ALL,
  PERIODS,
  DEFAULT_CUSTOM_SLOTS,
  ACCENTS,
  THEME_PRESETS,
  DEFAULT_SCHOOL_YEARS,
  TYPING_PHRASES,
  PARTNER_LINKS,
  DEFAULT_TIME_CONFIG,
  TIME_PRESETS,
  buildScheduleTimes,
  getSlotCode,
  loadLS,
  getInitials,
  normalizeWa,
  formatWaDisplay,
  safeUrl,
  isSpecialRoom,
  encodeShareSnapshot,
  decodeShareSnapshot,
} from './utils/scheduleHelpers.js';

const INITIAL_GENERATED = buildScheduleTimes(DEFAULT_TIME_CONFIG);

function parseInitialUrlContext() {
  if (typeof window === 'undefined') {
    return { mode: 'admin', kelas: '', guru: '', snapshot: null };
  }
  const params = new URLSearchParams(window.location.search);
  const hash = window.location.hash || '';
  let snapshot = null;
  if (hash.startsWith('#jp=')) {
    snapshot = decodeShareSnapshot(hash.slice(4));
  }
  const kelas = params.get('kelas') || '';
  const guru = params.get('guru') || '';
  const modeParam = params.get('mode') || '';
  const mode =
    modeParam === 'publik' || Boolean(snapshot) || Boolean(kelas) || Boolean(guru)
      ? 'publik'
      : loadLS('jp_role_mode', 'admin');
  return { mode, kelas, guru, snapshot };
}

export default function App() {
  const initialUrl = useMemo(() => parseInitialUrlContext(), []);
  const isSnapshotView = Boolean(initialUrl.snapshot);

  const [darkMode, setDarkMode] = useState(() =>
    loadLS(
      'jp_dark',
      typeof window !== 'undefined' && window.matchMedia
        ? window.matchMedia('(prefers-color-scheme: dark)').matches
        : true
    )
  );
  const [accentKey, setAccentKey] = useState(() => loadLS('jp_accent', 'teal'));
  const accent = ACCENTS[accentKey] || ACCENTS.teal;
  const [themePreset, setThemePreset] = useState(() => loadLS('jp_theme_preset', 'emerald_school'));
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine !== false : true
  );

  const [userRole, setUserRole] = useState(initialUrl.mode);
  const isPublicMode = userRole === 'publik';

  const [hoverTipsEnabled, setHoverTipsEnabled] = useState(() => loadLS('jp_hover_tips', true));
  const [showOnboarding, setShowOnboarding] = useState(
    () => !isSnapshotView && !loadLS('jp_onboarded', false)
  );
  const [showSpotlightTour, setShowSpotlightTour] = useState(false);
  const [showPeriodManager, setShowPeriodManager] = useState(false);
  const [showCmdPalette, setShowCmdPalette] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');
  const [showDrawer, setShowDrawer] = useState(false);
  const [showNotifPopover, setShowNotifPopover] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState(null);
  const [isStandalone, setIsStandalone] = useState(() =>
    typeof window !== 'undefined' &&
    (window.matchMedia?.('(display-mode: standalone)')?.matches || window.navigator?.standalone === true)
  );
  const [showInstallModal, setShowInstallModal] = useState(false);

  const [activeTab, setActiveTab] = useState(() =>
    initialUrl.kelas || initialUrl.guru ? 'jadwal' : 'beranda'
  );

  const [school, setSchool] = useState(() =>
    initialUrl.snapshot?.school
      ? { ...INITIAL_SCHOOL, ...initialUrl.snapshot.school }
      : loadLS('jp_school', INITIAL_SCHOOL)
  );

  const [schoolYear, setSchoolYear] = useState(
    () => initialUrl.snapshot?.schoolYear || loadLS('jp_year', '2026/2027')
  );
  const [semester, setSemester] = useState(
    () => initialUrl.snapshot?.semester || loadLS('jp_semester', 'Ganjil')
  );
  const periodKey = `${schoolYear}|${semester}`;

  const [schoolYears, setSchoolYears] = useState(() => {
    const saved = loadLS('jp_school_years', DEFAULT_SCHOOL_YEARS);
    const schedMap = loadLS('jp_schedules_by_period', {});
    const fromSched = Object.keys(schedMap).map((k) => k.split('|')[0]).filter(Boolean);
    return Array.from(new Set([...DEFAULT_SCHOOL_YEARS, ...(Array.isArray(saved) ? saved : []), schoolYear, ...fromSched])).sort();
  });

  const [classesByPeriod, setClassesByPeriod] = useState(() => {
    const initYr = initialUrl.snapshot?.schoolYear || loadLS('jp_year', '2026/2027');
    const initSem = initialUrl.snapshot?.semester || loadLS('jp_semester', 'Ganjil');
    const initKey = `${initYr}|${initSem}`;
    if (Array.isArray(initialUrl.snapshot?.classes)) {
      return { [initKey]: initialUrl.snapshot.classes };
    }
    const savedMap = loadLS('jp_classes_by_period', null);
    if (savedMap && typeof savedMap === 'object' && Object.keys(savedMap).length > 0) {
      return savedMap;
    }
    return { [initKey]: loadLS('jp_classes', DEFAULT_CLASSES) };
  });

  const [teachersByPeriod, setTeachersByPeriod] = useState(() => {
    const initYr = initialUrl.snapshot?.schoolYear || loadLS('jp_year', '2026/2027');
    const initSem = initialUrl.snapshot?.semester || loadLS('jp_semester', 'Ganjil');
    const initKey = `${initYr}|${initSem}`;
    if (Array.isArray(initialUrl.snapshot?.teachers)) {
      return { [initKey]: initialUrl.snapshot.teachers };
    }
    const savedMap = loadLS('jp_teachers_by_period', null);
    if (savedMap && typeof savedMap === 'object' && Object.keys(savedMap).length > 0) {
      return savedMap;
    }
    return { [initKey]: loadLS('jp_teachers', DEFAULT_TEACHERS) };
  });

  const classes = useMemo(() => {
    if (Array.isArray(classesByPeriod[periodKey])) return classesByPeriod[periodKey];
    const firstKey = Object.keys(classesByPeriod)[0];
    return (firstKey && Array.isArray(classesByPeriod[firstKey])) ? classesByPeriod[firstKey] : DEFAULT_CLASSES;
  }, [classesByPeriod, periodKey]);

  const teachers = useMemo(() => {
    if (Array.isArray(teachersByPeriod[periodKey])) return teachersByPeriod[periodKey];
    const firstKey = Object.keys(teachersByPeriod)[0];
    return (firstKey && Array.isArray(teachersByPeriod[firstKey])) ? teachersByPeriod[firstKey] : DEFAULT_TEACHERS;
  }, [teachersByPeriod, periodKey]);

  const setClasses = (updater) => {
    if (isPublicMode) return;
    setClassesByPeriod((prev) => {
      const current = Array.isArray(prev[periodKey]) ? prev[periodKey] : classes;
      const next = typeof updater === 'function' ? updater(current) : updater;
      return { ...prev, [periodKey]: next };
    });
  };

  const setTeachers = (updater) => {
    if (isPublicMode) return;
    setTeachersByPeriod((prev) => {
      const current = Array.isArray(prev[periodKey]) ? prev[periodKey] : teachers;
      const next = typeof updater === 'function' ? updater(current) : updater;
      return { ...prev, [periodKey]: next };
    });
  };
  const [daysCount, setDaysCount] = useState(
    () => initialUrl.snapshot?.daysCount || loadLS('jp_days_count', 6)
  );
  const [fridayMaxPeriod, setFridayMaxPeriod] = useState(
    () => initialUrl.snapshot?.fridayMaxPeriod || loadLS('jp_friday_max', 6)
  );
  const [lockUpacara, setLockUpacara] = useState(() => loadLS('jp_lock_upacara', true));
  const [lockPramuka, setLockPramuka] = useState(() => loadLS('jp_lock_pramuka', true));

  const [timeConfig, setTimeConfig] = useState(() => loadLS('jp_time_config', DEFAULT_TIME_CONFIG));
  const [periodTimes, setPeriodTimes] = useState(
    () => initialUrl.snapshot?.periodTimes || loadLS('jp_period_times', INITIAL_GENERATED.times)
  );
  const [breakAfter, setBreakAfter] = useState(
    () => initialUrl.snapshot?.breakAfter || loadLS('jp_break_after', INITIAL_GENERATED.breaks)
  );

  const [schedulesByPeriod, setSchedulesByPeriod] = useState(() => {
    if (initialUrl.snapshot?.schedules) {
      const k = `${initialUrl.snapshot.schoolYear || '2026/2027'}|${initialUrl.snapshot.semester || 'Ganjil'}`;
      return { [k]: initialUrl.snapshot.schedules };
    }
    return loadLS('jp_schedules_by_period', {});
  });
  const [scheduleHistory, setScheduleHistory] = useState([]);
  const [kioskMode, setKioskMode] = useState(false);
  const [customSlots, setCustomSlots] = useState(() =>
    loadLS('jp_custom_slots', DEFAULT_CUSTOM_SLOTS)
  );
  const [newCustomSlotInput, setNewCustomSlotInput] = useState('');

  const schedules = useMemo(
    () => (Array.isArray(schedulesByPeriod[periodKey]) ? schedulesByPeriod[periodKey] : []),
    [schedulesByPeriod, periodKey]
  );

  const setSchedules = (updater, saveHistory = true) => {
    if (isPublicMode) return;
    setSchedulesByPeriod((prev) => {
      const current = Array.isArray(prev[periodKey]) ? prev[periodKey] : [];
      const next = typeof updater === 'function' ? updater(current) : updater;
      if (saveHistory) {
        setScheduleHistory((h) => [current.map((x) => ({ ...x })), ...h].slice(0, 5));
      }
      return { ...prev, [periodKey]: next };
    });
  };

  const activeDays = useMemo(() => DAYS_ALL.slice(0, daysCount), [daysCount]);

  // UI & Filter States
  const [viewMode, setViewMode] = useState(() => (initialUrl.guru ? 'teacher' : 'class'));
  const [selectedClass, setSelectedClass] = useState(() => {
    if (initialUrl.kelas && classes.includes(initialUrl.kelas)) return initialUrl.kelas;
    return classes[0] || 'VII-A';
  });
  const [selectedTeacherId, setSelectedTeacherId] = useState(() => {
    if (initialUrl.guru) {
      const found = teachers.find(
        (t) =>
          t.id === initialUrl.guru ||
          String(t.code).toLowerCase() === String(initialUrl.guru).toLowerCase()
      );
      if (found) return found.id;
    }
    return teachers[0]?.id || '';
  });
  const [selectedMatrixDay, setSelectedMatrixDay] = useState('Senin');
  const [searchTeacher, setSearchTeacher] = useState('');
  const [filterUnderJp, setFilterUnderJp] = useState(false);
  const [filterSubject, setFilterSubject] = useState('ALL');
  const [newClassName, setNewClassName] = useState('');
  const [draggedSlot, setDraggedSlot] = useState(null);
  const [freeCheckDay, setFreeCheckDay] = useState('Senin');
  const [freeCheckPeriod, setFreeCheckPeriod] = useState(1);

  // Modal States
  const [slotModal, setSlotModal] = useState(null);
  const [showCopyPeriodModal, setShowCopyPeriodModal] = useState(false);
  const [showBroadcastWaModal, setShowBroadcastWaModal] = useState(false);
  const [sentWaIds, setSentWaIds] = useState([]);
  const [showWaBubble, setShowWaBubble] = useState(false);
  const [printAllMode, setPrintAllMode] = useState(false);
  const [printDoorSignMode, setPrintDoorSignMode] = useState('');
  const [printTeacherCardTarget, setPrintTeacherCardTarget] = useState('');
  const [bellEnabled, setBellEnabled] = useState(() => loadLS('jp_bell_enabled', false));
  const [ttsEnabled, setTtsEnabled] = useState(() => loadLS('jp_tts_enabled', true));
  const [bellConfig, setBellConfig] = useState(() =>
    loadLS('jp_bell_cfg', {
      lessonText: 'Perhatian, saatnya memasuki jam pelajaran ke {jam}. Bapak Ibu guru dipersilakan menuju ruang kelas.',
      breakText: 'Perhatian, {label} telah tiba. Selamat beristirahat.',
      customAudioUrl: '',
    })
  );
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [showShiftEkskul, setShowShiftEkskul] = useState(false);
  const [shiftConfig, setShiftConfig] = useState(() =>
    loadLS('jp_shift_cfg', {
      enabled: false,
      siangPrefixes: ['VIII'],
      siangStartTime: '12:30',
      siangJpDuration: 35,
    })
  );
  const [ekskulList, setEkskulList] = useState(() =>
    loadLS('jp_ekskul_list', [
      {
        id: 'eks_1',
        name: 'Pramuka & Paskibra',
        day: 'Sabtu',
        time: '15:00 - 16:30',
        coach: 'Pembina Ekskul',
        location: 'Lapangan Utama',
      },
    ])
  );
  const bellLastFiredRef = useRef('');
  const [adminPin, setAdminPin] = useState(() => loadLS('jp_admin_pin', ''));
  const [showPinModal, setShowPinModal] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [invalByPeriod, setInvalByPeriod] = useState(() => {
    const initYr = initialUrl.snapshot?.schoolYear || loadLS('jp_year', '2026/2027');
    const initSem = initialUrl.snapshot?.semester || loadLS('jp_semester', 'Ganjil');
    const initKey = `${initYr}|${initSem}`;
    const savedMap = loadLS('jp_inval_by_period', null);
    if (savedMap && typeof savedMap === 'object' && Object.keys(savedMap).length > 0) {
      return savedMap;
    }
    return { [initKey]: loadLS('jp_inval_logs', []) };
  });

  const DEFAULT_EXAM_CFG = {
    title: 'ASAS Ganjil 2026/2027',
    days: [
      {
        id: 'ex1',
        label: 'Senin, 7 Des 2026',
        sessions: [
          { num: 1, time: '07:30 - 09:00', subject: 'Bahasa Indonesia' },
          { num: 2, time: '09:30 - 11:00', subject: 'Pendidikan Agama' },
        ],
      },
      {
        id: 'ex2',
        label: 'Selasa, 8 Des 2026',
        sessions: [
          { num: 1, time: '07:30 - 09:00', subject: 'Matematika' },
          { num: 2, time: '09:30 - 11:00', subject: 'IPA' },
        ],
      },
    ],
  };

  const [examByPeriod, setExamByPeriod] = useState(() => {
    const initYr = initialUrl.snapshot?.schoolYear || loadLS('jp_year', '2026/2027');
    const initSem = initialUrl.snapshot?.semester || loadLS('jp_semester', 'Ganjil');
    const initKey = `${initYr}|${initSem}`;
    const savedMap = loadLS('jp_exam_by_period', null);
    if (savedMap && typeof savedMap === 'object' && Object.keys(savedMap).length > 0) {
      return savedMap;
    }
    return {
      [initKey]: {
        config: loadLS('jp_exam_config', DEFAULT_EXAM_CFG),
        assignments: loadLS('jp_exam_assignments', {}),
      },
    };
  });

  const invalLogs = useMemo(
    () => (Array.isArray(invalByPeriod[periodKey]) ? invalByPeriod[periodKey] : []),
    [invalByPeriod, periodKey]
  );
  const setInvalLogs = (updater) => {
    if (isPublicMode) return;
    setInvalByPeriod((prev) => {
      const current = Array.isArray(prev[periodKey]) ? prev[periodKey] : [];
      const next = typeof updater === 'function' ? updater(current) : updater;
      return { ...prev, [periodKey]: next };
    });
  };

  const examConfig = useMemo(
    () =>
      examByPeriod[periodKey]?.config || {
        ...DEFAULT_EXAM_CFG,
        title: `Penilaian ${semester} ${schoolYear}`,
      },
    [examByPeriod, periodKey, semester, schoolYear]
  );
  const setExamConfig = (updater) => {
    if (isPublicMode) return;
    setExamByPeriod((prev) => {
      const cur = prev[periodKey] || { config: examConfig, assignments: {} };
      const nextCfg = typeof updater === 'function' ? updater(cur.config) : updater;
      return { ...prev, [periodKey]: { ...cur, config: nextCfg } };
    });
  };

  const examAssignments = useMemo(
    () => examByPeriod[periodKey]?.assignments || {},
    [examByPeriod, periodKey]
  );
  const setExamAssignments = (updater) => {
    if (isPublicMode) return;
    setExamByPeriod((prev) => {
      const cur = prev[periodKey] || { config: examConfig, assignments: {} };
      const nextAss = typeof updater === 'function' ? updater(cur.assignments || {}) : updater;
      return { ...prev, [periodKey]: { ...cur, assignments: nextAss } };
    });
  };
  const [cloudCfg, setCloudCfg] = useState(() =>
    loadLS('jp_cloud_cfg', {
      supabaseUrl: '',
      anonKey: '',
      roomKey: 'smpn1-gondang',
      autoPull: false,
      lastSync: '',
    })
  );
  const [cloudBusy, setCloudBusy] = useState(false);

  // Teacher Form
  const [editingTeacherId, setEditingTeacherId] = useState(null);
  const [teacherForm, setTeacherForm] = useState({
    name: '',
    subject: '',
    code: '',
    wa: '',
    maxJp: 24,
    maxPerDay: 2,
    room: 'Reguler',
    assignedClasses: [],
    unavailableDays: [],
  });

  // Calendar & Agenda
  const [calDate, setCalDate] = useState(() => new Date());
  const [selectedDateStr, setSelectedDateStr] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [agendas, setAgendas] = useState(() =>
    Array.isArray(initialUrl.snapshot?.agendas)
      ? initialUrl.snapshot.agendas
      : loadLS('jp_agendas', [
          {
            id: 'a1',
            date: new Date().toISOString().slice(0, 10),
            title: 'Rapat Pembagian Tugas Mengajar',
            note: 'Koordinasi penyusunan jadwal semester berjalan di ruang guru.',
            category: 'Rapat',
          },
        ])
  );
  const [readAgendaIds, setReadAgendaIds] = useState(() => loadLS('jp_read_agendas', []));
  const unreadAgendas = useMemo(
    () => agendas.filter((a) => !readAgendaIds.includes(a.id)),
    [agendas, readAgendaIds]
  );

  // Toast with Undo
  const [toast, setToast] = useState(null);
  const showToast = (msg, type = 'info', onUndo = null) => {
    setToast({ msg, type, onUndo });
  };
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), toast.onUndo ? 5000 : 3000);
    return () => clearTimeout(t);
  }, [toast]);

  // Sync HTML data-theme & dark class
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  // Shortcuts: Ctrl+K (Command Palette) & Alt+H (Toggle Smart Tooltip) & Escape
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowCmdPalette((v) => !v);
      } else if (e.altKey && e.key.toLowerCase() === 'h') {
        e.preventDefault();
        setHoverTipsEnabled((prev) => {
          const next = !prev;
          showToast(`Petunjuk Hover Menu: ${next ? 'Aktif' : 'Nonaktif'}`, 'info');
          return next;
        });
      } else if (e.key === 'Escape') {
        setShowCmdPalette(false);
        setShowDrawer(false);
        setShowNotifPopover(false);
        setShowShareModal(false);
        setShowInstallModal(false);
        setShowPinModal(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // PWA Install Prompt Multi-Device (Android, Desktop Chrome/Edge, iOS/iPadOS detection)
  useEffect(() => {
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredInstallPrompt(e);
    };
    const onAppInstalled = () => {
      setDeferredInstallPrompt(null);
      setIsStandalone(true);
      setShowInstallModal(false);
      showToast('JadwalPro berhasil dipasang di perangkat Anda!', 'success');
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const handleInstallPwa = async () => {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      const { outcome } = await deferredInstallPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredInstallPrompt(null);
      }
      return;
    }
    setShowInstallModal(true);
  };

  // Bell Auto-Chime Checker (tiap 15 detik memeriksa pergantian jam & istirahat)
  useEffect(() => {
    if (!bellEnabled) return;
    const weekdays = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const checkBell = () => {
      const now = new Date();
      const dayName = weekdays[now.getDay()];
      if (!activeDays.includes(dayName)) return;
      const maxP = dayName === 'Jumat' ? fridayMaxPeriod : PERIODS.length;
      const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const minuteKey = `${now.toISOString().slice(0, 10)}|${hhmm}`;
      if (bellLastFiredRef.current === minuteKey) return;

      for (const p of PERIODS) {
        if (p > maxP) continue;
        const r = parseTimeRange(periodTimes[p]);
        if (r && r.startStr === hhmm) {
          bellLastFiredRef.current = minuteKey;
          const msg = (bellConfig.lessonText || 'Saatnya memasuki jam pelajaran ke {jam}.').replace(
            /\{jam\}/gi,
            String(p)
          );
          playSchoolBell('lesson', ttsEnabled ? msg : '', bellConfig.customAudioUrl);
          showToast(`Bel Otomatis: Masuk Jam Ke-${p} (${hhmm})`, 'info');
          return;
        }
        if (breakAfter[p]) {
          const br = parseTimeRange(breakAfter[p]);
          if (br && br.startStr === hhmm) {
            bellLastFiredRef.current = minuteKey;
            const msg = (bellConfig.breakText || 'Waktu istirahat telah tiba.').replace(
              /\{label\}/gi,
              breakAfter[p]
            );
            playSchoolBell('break', ttsEnabled ? msg : '', bellConfig.customAudioUrl);
            showToast(`Bel Otomatis: ${breakAfter[p]}`, 'info');
            return;
          }
        }
      }
    };
    checkBell();
    const timer = setInterval(checkBell, 15000);
    return () => clearInterval(timer);
  }, [bellEnabled, ttsEnabled, bellConfig, activeDays, fridayMaxPeriod, periodTimes, breakAfter]);
  // Typing Effect
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [typedText, setTypedText] = useState('');
  useEffect(() => {
    const full = TYPING_PHRASES[phraseIdx];
    let i = 0;
    let nextTimer = null;
    const interval = setInterval(() => {
      i += 1;
      setTypedText(full.slice(0, i));
      if (i >= full.length) {
        clearInterval(interval);
        nextTimer = setTimeout(() => setPhraseIdx((p) => (p + 1) % TYPING_PHRASES.length), 1900);
      }
    }, 48);
    return () => {
      clearInterval(interval);
      if (nextTimer) clearTimeout(nextTimer);
    };
  }, [phraseIdx]);

  // Persist to localStorage (only when NOT viewing a temporary shared URL snapshot)
  useEffect(() => {
    if (isSnapshotView) return;
    try {
      localStorage.setItem('jp_dark', JSON.stringify(darkMode));
      localStorage.setItem('jp_accent', JSON.stringify(accentKey));
      localStorage.setItem('jp_theme_preset', JSON.stringify(themePreset));
      localStorage.setItem('jp_hover_tips', JSON.stringify(hoverTipsEnabled));
      localStorage.setItem('jp_bell_enabled', JSON.stringify(bellEnabled));
      localStorage.setItem('jp_tts_enabled', JSON.stringify(ttsEnabled));
      localStorage.setItem('jp_bell_cfg', JSON.stringify(bellConfig));
      localStorage.setItem('jp_shift_cfg', JSON.stringify(shiftConfig));
      localStorage.setItem('jp_ekskul_list', JSON.stringify(ekskulList));
      localStorage.setItem('jp_admin_pin', JSON.stringify(adminPin));
      localStorage.setItem('jp_inval_logs', JSON.stringify(invalLogs));
      localStorage.setItem('jp_inval_by_period', JSON.stringify(invalByPeriod));
      localStorage.setItem('jp_exam_config', JSON.stringify(examConfig));
      localStorage.setItem('jp_exam_assignments', JSON.stringify(examAssignments));
      localStorage.setItem('jp_exam_by_period', JSON.stringify(examByPeriod));
      localStorage.setItem('jp_cloud_cfg', JSON.stringify(cloudCfg));
      localStorage.setItem('jp_role_mode', JSON.stringify(userRole));
      localStorage.setItem('jp_school', JSON.stringify(school));
      localStorage.setItem('jp_classes', JSON.stringify(classes));
      localStorage.setItem('jp_classes_by_period', JSON.stringify(classesByPeriod));
      localStorage.setItem('jp_teachers', JSON.stringify(teachers));
      localStorage.setItem('jp_teachers_by_period', JSON.stringify(teachersByPeriod));
      localStorage.setItem('jp_school_years', JSON.stringify(schoolYears));
      localStorage.setItem('jp_year', JSON.stringify(schoolYear));
      localStorage.setItem('jp_semester', JSON.stringify(semester));
      localStorage.setItem('jp_days_count', JSON.stringify(daysCount));
      localStorage.setItem('jp_friday_max', JSON.stringify(fridayMaxPeriod));
      localStorage.setItem('jp_lock_upacara', JSON.stringify(lockUpacara));
      localStorage.setItem('jp_lock_pramuka', JSON.stringify(lockPramuka));
      localStorage.setItem('jp_time_config', JSON.stringify(timeConfig));
      localStorage.setItem('jp_period_times', JSON.stringify(periodTimes));
      localStorage.setItem('jp_break_after', JSON.stringify(breakAfter));
      localStorage.setItem('jp_schedules_by_period', JSON.stringify(schedulesByPeriod));
      localStorage.setItem('jp_agendas', JSON.stringify(agendas));
      localStorage.setItem('jp_read_agendas', JSON.stringify(readAgendaIds));
      localStorage.setItem('jp_custom_slots', JSON.stringify(customSlots));
    } catch {
      // ignore storage quota errors
    }
  }, [
    isSnapshotView,
    darkMode,
    accentKey,
    themePreset,
    hoverTipsEnabled,
    bellEnabled,
    ttsEnabled,
    bellConfig,
    shiftConfig,
    ekskulList,
    adminPin,
    invalLogs,
    invalByPeriod,
    examConfig,
    examAssignments,
    examByPeriod,
    cloudCfg,
    userRole,
    school,
    classes,
    classesByPeriod,
    teachers,
    teachersByPeriod,
    schoolYears,
    schoolYear,
    semester,
    daysCount,
    fridayMaxPeriod,
    lockUpacara,
    lockPramuka,
    timeConfig,
    periodTimes,
    breakAfter,
    schedulesByPeriod,
    agendas,
    readAgendaIds,
    customSlots,
  ]);

  // Monitor Online/Offline Status & Keep Selected Class/Teacher Valid Across Periods
  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  useEffect(() => {
    if (classes.length > 0 && !classes.includes(selectedClass)) {
      setSelectedClass(classes[0]);
    }
  }, [classes, selectedClass]);

  useEffect(() => {
    if (teachers.length > 0 && !teachers.some((t) => t.id === selectedTeacherId)) {
      setSelectedTeacherId(teachers[0].id);
    }
  }, [teachers, selectedTeacherId]);

  // Derived stats
  const teacherJpMap = useMemo(() => {
    const map = {};
    schedules.forEach((s) => {
      if (s.teacherId && !s.isFixedEvent) map[s.teacherId] = (map[s.teacherId] || 0) + 1;
    });
    return map;
  }, [schedules]);

  const { teacherConflicts, roomConflicts, conflictCount } = useMemo(() => {
    const seenTeachers = new Set();
    const seenRooms = new Set();
    let tConf = 0;
    let rConf = 0;
    schedules.forEach((s) => {
      if (!s.teacherId || s.isFixedEvent) return;
      const tk = `${s.day}|${s.period}|${s.teacherId}`;
      if (seenTeachers.has(tk)) tConf += 1;
      else seenTeachers.add(tk);

      const tc = teachers.find((t) => t.id === s.teacherId);
      if (tc && isSpecialRoom(tc.room)) {
        const rk = `${s.day}|${s.period}|${tc.room.trim().toLowerCase()}`;
        if (seenRooms.has(rk)) rConf += 1;
        else seenRooms.add(rk);
      }
    });
    return { teacherConflicts: tConf, roomConflicts: rConf, conflictCount: tConf + rConf };
  }, [schedules, teachers]);

  const totalSlots =
    classes.length *
    activeDays.reduce((acc, d) => acc + (d === 'Jumat' ? fridayMaxPeriod : PERIODS.length), 0);
  const filledSlots = schedules.length;
  const completionPct =
    totalSlots > 0 ? Math.min(100, Math.round((filledSlots / totalSlots) * 100)) : 0;

  const freeTeachers = useMemo(() => {
    const busyIds = new Set(
      schedules
        .filter((s) => s.day === freeCheckDay && s.period === freeCheckPeriod && s.teacherId)
        .map((s) => s.teacherId)
    );
    return teachers.filter(
      (t) =>
        !busyIds.has(t.id) &&
        !(Array.isArray(t.unavailableDays) && t.unavailableDays.includes(freeCheckDay))
    );
  }, [schedules, teachers, freeCheckDay, freeCheckPeriod]);

  const uniqueSubjects = useMemo(() => {
    const s = new Set(teachers.map((t) => t.subject).filter(Boolean));
    return ['ALL', ...Array.from(s).sort()];
  }, [teachers]);

  const filteredTeachers = teachers.filter((t) => {
    const q = searchTeacher.toLowerCase();
    const match =
      t.name.toLowerCase().includes(q) ||
      t.subject.toLowerCase().includes(q) ||
      t.code.toLowerCase().includes(q) ||
      (t.room || '').toLowerCase().includes(q);
    if (!match) return false;
    if (filterSubject !== 'ALL' && t.subject !== filterSubject) return false;
    if (filterUnderJp) {
      return (teacherJpMap[t.id] || 0) < (Number(t.maxJp) || 24);
    }
    return true;
  });

  const todayIdDate = useMemo(
    () =>
      new Date().toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
    []
  );

  // Share Links & QR Builder
  const shareUrls = useMemo(() => {
    const origin =
      typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : 'https://jadwalpro-anti-bentrok.vercel.app/';
    const selectedTeacher = teachers.find((t) => t.id === selectedTeacherId);
    const paramPart =
      viewMode === 'teacher' && selectedTeacher
        ? `?guru=${encodeURIComponent(selectedTeacher.code || selectedTeacher.id)}&mode=publik`
        : `?kelas=${encodeURIComponent(selectedClass)}&mode=publik`;

    const compactSnapshot = {
      school: { name: school.name, npsn: school.npsn, principal: school.principal, nip: school.nip, address: school.address, waNumber: school.waNumber },
      schoolYear,
      semester,
      daysCount,
      fridayMaxPeriod,
      classes,
      teachers: teachers.map(({ id, name, subject, code, wa, maxJp, maxPerDay, room }) => ({
        id,
        name,
        subject,
        code,
        wa,
        maxJp,
        maxPerDay,
        room,
      })),
      schedules,
      periodTimes,
      breakAfter,
      agendas: agendas.slice(0, 10),
    };
    const token = encodeShareSnapshot(compactSnapshot);
    const cleanUrl = `${origin}${paramPart}`;
    const snapshotUrl = token ? `${cleanUrl}#jp=${token}` : cleanUrl;
    return { cleanUrl, snapshotUrl };
  }, [
    viewMode,
    selectedClass,
    selectedTeacherId,
    teachers,
    school,
    schoolYear,
    semester,
    daysCount,
    fridayMaxPeriod,
    classes,
    schedules,
    periodTimes,
    breakAfter,
    agendas,
  ]);

  const activeQrTarget = activeTab === 'jadwal' ? shareUrls.cleanUrl : (typeof window !== 'undefined' ? `${window.location.origin}/?mode=publik` : 'https://jadwalpro-anti-bentrok.vercel.app/?mode=publik');
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(activeQrTarget)}`;

  // Handlers
  const handleToggleRoleMode = () => {
    if (isSnapshotView) {
      window.location.href = `${window.location.origin}${window.location.pathname}`;
      return;
    }
    if (isPublicMode && adminPin) {
      setPinInput('');
      setShowPinModal(true);
      return;
    }
    setUserRole((r) => {
      const next = r === 'admin' ? 'publik' : 'admin';
      showToast(
        next === 'publik' ? 'Beralih ke Mode Baca Publik (Guru/Siswa).' : 'Beralih ke Mode Admin Kurikulum.',
        'info'
      );
      return next;
    });
  };

  const handleVerifyAdminPin = (e) => {
    e.preventDefault();
    if (pinInput.trim() === String(adminPin).trim()) {
      setUserRole('admin');
      setShowPinModal(false);
      setPinInput('');
      showToast('PIN benar! Mode Admin Kurikulum aktif.', 'success');
    } else {
      showToast('PIN Admin tidak sesuai.', 'error');
    }
  };

  const handleExportMonthlyReport = async () => {
    try {
      const { exportMonthlyReportToExcel } = await import('./utils/excelExport.js');
      exportMonthlyReportToExcel({
        school,
        schoolYear,
        semester,
        teachers,
        teacherJpMap,
        invalLogs,
      });
      showToast('Laporan Kelebihan JP & Piket (.xlsx) diunduh!', 'success');
    } catch {
      showToast('Gagal mengekspor laporan Excel.', 'error');
    }
  };

  const handleDownloadExcelTemplate = async () => {
    try {
      const { downloadExcelTeacherTemplate } = await import('./utils/excelExport.js');
      downloadExcelTeacherTemplate();
      showToast('Template Excel (.xlsx) berhasil diunduh!', 'success');
    } catch {
      showToast('Gagal mengunduh template Excel.', 'error');
    }
  };

  const handleImportExcel = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { parseTeachersFromExcel } = await import('./utils/excelExport.js');
      const imported = await parseTeachersFromExcel(file);
      if (imported.length === 0) {
        showToast('Tidak ada data guru valid di file Excel.', 'error');
      } else {
        setTeachers((prev) => [...prev, ...imported]);
        showToast(`${imported.length} guru berhasil diimpor dari Excel (.xlsx)!`, 'success');
      }
    } catch {
      showToast('Gagal membaca file Excel (.xlsx / .xls).', 'error');
    }
    e.target.value = '';
  };

  const handleLoadSmpPreset = () => {
    if (isPublicMode) return;
    const preset = buildSmp24RombelPreset(classes);
    setTeachers(preset);
    showToast(
      `Memuat ${preset.length} guru simulasi Kurikulum Merdeka (${classes.length} rombel). Klik Generate di tab Jadwal!`,
      'success'
    );
  };

  const handleOptimizeGaps = () => {
    if (isPublicMode) return;
    const { nextSchedules, movedCount } = optimizeScheduleGaps({
      schedules,
      classes,
      teachers,
      activeDays,
      fridayMaxPeriod,
    });
    if (movedCount === 0) {
      showToast('Jadwal sudah optimal, tidak ada gap yang perlu digeser.', 'info');
      return;
    }
    setSchedules(nextSchedules);
    const conflictCheck = new Set();
    let hasConflict = false;
    nextSchedules.forEach((s) => {
      if (!s.teacherId || s.isFixedEvent) return;
      const k = `${s.day}|${s.period}|${s.teacherId}`;
      if (conflictCheck.has(k)) hasConflict = true;
      conflictCheck.add(k);
    });
    if (!hasConflict && nextSchedules.length > 0) {
      launchConfettiCelebration();
    }
    showToast(`Berhasil merapikan ${movedCount} slot agar jadwal lebih padat tanpa bentrok!`, 'success');
  };

  // Multi-Period Manager (Lintas Semester & Tahun Pelajaran)
  const handleAddSchoolYear = (newYr) => {
    const clean = String(newYr || '').trim();
    if (!clean) return;
    setSchoolYears((prev) => Array.from(new Set([...prev, clean])).sort());
    handleSwitchPeriod(clean, semester, 'carry_master');
  };

  const handleSwitchPeriod = (nextYear, nextSem, cloneMode = 'carry_master') => {
    const targetYear = String(nextYear || schoolYear).trim();
    const targetSem = nextSem === 'Genap' ? 'Genap' : 'Ganjil';
    const nextKey = `${targetYear}|${targetSem}`;
    if (nextKey === periodKey) return;

    setSchoolYears((prev) => Array.from(new Set([...prev, targetYear])).sort());

    const curClasses = [...classes];
    const curTeachers = teachers.map((t) => ({
      ...t,
      assignedClasses: [...(t.assignedClasses || [])],
      unavailableDays: [...(t.unavailableDays || [])],
    }));
    const curSchedules = schedules.map((s) => ({ ...s }));

    setClassesByPeriod((prev) => {
      const next = { ...prev, [periodKey]: prev[periodKey] || curClasses };
      if (!isPublicMode) {
        if (cloneMode === 'fresh') {
          next[nextKey] = [...DEFAULT_CLASSES];
        } else if (cloneMode === 'clone_all' || !Array.isArray(next[nextKey])) {
          next[nextKey] = [...curClasses];
        }
      }
      return next;
    });

    setTeachersByPeriod((prev) => {
      const next = { ...prev, [periodKey]: prev[periodKey] || curTeachers };
      if (!isPublicMode) {
        if (cloneMode === 'fresh') {
          next[nextKey] = [];
        } else if (cloneMode === 'clone_all' || !Array.isArray(next[nextKey])) {
          next[nextKey] = curTeachers.map((t) => ({
            ...t,
            assignedClasses: [...(t.assignedClasses || [])],
            unavailableDays: [...(t.unavailableDays || [])],
          }));
        }
      }
      return next;
    });

    if (!isPublicMode) {
      if (cloneMode === 'clone_all') {
        setSchedulesByPeriod((prev) => ({ ...prev, [nextKey]: curSchedules }));
      } else if (cloneMode === 'fresh') {
        setSchedulesByPeriod((prev) => ({ ...prev, [nextKey]: [] }));
      }
    }

    setScheduleHistory([]);
    setSchoolYear(targetYear);
    setSemester(targetSem);
    showToast(`Periode aktif: ${targetYear} • Semester ${targetSem}`, 'success');
  };

  const handleClonePeriodData = (sourceKey) => {
    if (isPublicMode) return;
    const srcSched = schedulesByPeriod[sourceKey];
    const srcTeachers = teachersByPeriod[sourceKey];
    const srcClasses = classesByPeriod[sourceKey];
    if (Array.isArray(srcClasses)) setClasses([...srcClasses]);
    if (Array.isArray(srcTeachers)) {
      setTeachers(
        srcTeachers.map((t) => ({
          ...t,
          assignedClasses: [...(t.assignedClasses || [])],
          unavailableDays: [...(t.unavailableDays || [])],
        }))
      );
    }
    if (Array.isArray(srcSched)) {
      setSchedules(srcSched.map((s) => ({ ...s })));
    }
    showToast(`Master guru, rombel & jadwal disalin dari ${sourceKey.replace('|', ' - ')}.`, 'success');
  };

  const handleDeletePeriodArchive = (targetKey) => {
    if (isPublicMode || targetKey === periodKey) return;
    const prevSched = schedulesByPeriod;
    const prevTeach = teachersByPeriod;
    const prevCls = classesByPeriod;
    setSchedulesByPeriod((p) => {
      const n = { ...p };
      delete n[targetKey];
      return n;
    });
    setTeachersByPeriod((p) => {
      const n = { ...p };
      delete n[targetKey];
      return n;
    });
    setClassesByPeriod((p) => {
      const n = { ...p };
      delete n[targetKey];
      return n;
    });
    showToast(`Arsip ${targetKey.replace('|', ' - ')} dihapus.`, 'info', () => {
      setSchedulesByPeriod(prevSched);
      setTeachersByPeriod(prevTeach);
      setClassesByPeriod(prevCls);
      setToast(null);
    });
  };

  const handleSelectThemePreset = (presetKey) => {
    const preset = THEME_PRESETS[presetKey];
    if (!preset) return;
    setThemePreset(presetKey);
    setDarkMode(preset.darkMode);
    setAccentKey(preset.accentKey);
    showToast(`Tema "${preset.name}" diterapkan!`, 'success');
  };

  const handleDownloadSummaryCard = async () => {
    try {
      const outcome = await downloadOrShareSummaryCard({
        school,
        schoolYear,
        semester,
        classCount: classes.length,
        teacherCount: teachers.length,
        conflictCount,
        completionPct,
        agendaCount: agendas.length,
      });
      showToast(
        outcome === 'shared'
          ? 'Kartu Ringkasan dibagikan!'
          : 'Kartu Ringkasan (PNG) berhasil diunduh!',
        'success'
      );
    } catch {
      showToast('Gagal membuat Kartu Ringkasan PNG.', 'error');
    }
  };

  const handleExportTeacherIcs = (teacher) => {
    const ok = exportTeacherScheduleToIcs({
      teacher,
      school,
      schoolYear,
      semester,
      activeDays,
      schedules,
      periodTimes,
    });
    if (ok) {
      showToast(`Kalender .ics untuk ${teacher.name} diunduh (siap impor Google/Apple Calendar)!`, 'success');
    } else {
      showToast('Belum ada jam mengajar terjadwal untuk guru ini.', 'info');
    }
  };

  const handleCustomBellAudioUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('audio/')) {
      e.target.value = '';
      return showToast('File harus berupa audio (MP3/WAV/OGG).', 'error');
    }
    if (file.size > 1024 * 1024) {
      e.target.value = '';
      return showToast('Ukuran audio maksimal 1 MB agar tersimpan ringan.', 'error');
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setBellConfig((c) => ({ ...c, customAudioUrl: String(ev.target.result || '') }));
      showToast('Audio bel / lagu pagi berhasil diunggah!', 'success');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleOpenPrintTeacherCard = (targetId) => {
    setActiveTab('jadwal');
    setPrintAllMode(false);
    setPrintDoorSignMode('');
    setPrintTeacherCardTarget(targetId);
    setTimeout(() => window.print(), 180);
  };

  const handleShareAppInstallWA = () => {
    const appOrigin =
      typeof window !== 'undefined' ? window.location.origin : 'https://jadwalpro-anti-bentrok.vercel.app';
    const msg = [
      `*JADWALPRO ANTI-BENTROK — ${school.name.toUpperCase()}*`,
      `Periode: ${schoolYear} (${semester})`,
      '',
      `Silakan buka jadwal sekolah secara online (Mode Baca Guru/Siswa):`,
      `${appOrigin}/?mode=publik`,
      '',
      `*Cara Pasang di HP / Laptop (Jadi Aplikasi):*`,
      `• *Android (Chrome):* Ketuk menu (⋮) → *Instal aplikasi*`,
      `• *iPhone/iPad (Safari):* Ketuk *Bagikan* → *Tambah ke Layar Utama*`,
      `• *PC/Laptop:* Klik ikon *Instal (+)* di ujung kanan kolom alamat`,
      '',
      `_JadwalPro Anti-Bentrok by Ilyas Auliya Alqarany @${new Date().getFullYear()} (v${APP_VERSION} • Build ${BUILD_NUMBER})_`,
    ].join('\n');
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
    showToast('Membuka WhatsApp untuk berbagi ke grup guru...', 'success');
  };

  const handleCloudPush = async () => {
    setCloudBusy(true);
    try {
      await pushStateToSupabase({
        supabaseUrl: cloudCfg.supabaseUrl,
        anonKey: cloudCfg.anonKey,
        roomKey: cloudCfg.roomKey,
        payload: {
          school,
          classes,
          classesByPeriod,
          teachers,
          teachersByPeriod,
          schoolYears,
          schoolYear,
          semester,
          schedulesByPeriod,
          agendas,
          timeConfig,
          periodTimes,
          breakAfter,
          customSlots,
          examConfig,
          examAssignments,
          examByPeriod,
          invalLogs,
          invalByPeriod,
        },
      });
      setCloudCfg((c) => ({ ...c, lastSync: new Date().toLocaleString('id-ID') }));
      showToast('Data sekolah berhasil disinkronkan ke Cloud!', 'success');
    } catch (err) {
      showToast(err.message || 'Gagal sinkronisasi ke Cloud.', 'error');
    } finally {
      setCloudBusy(false);
    }
  };

  const handleCloudPull = async () => {
    setCloudBusy(true);
    try {
      const row = await pullStateFromSupabase({
        supabaseUrl: cloudCfg.supabaseUrl,
        anonKey: cloudCfg.anonKey,
        roomKey: cloudCfg.roomKey,
      });
      const p = row.payload;
      if (p.school) setSchool(p.school);
      if (Array.isArray(p.schoolYears)) setSchoolYears(p.schoolYears);
      if (p.classesByPeriod) setClassesByPeriod(p.classesByPeriod);
      else if (Array.isArray(p.classes)) setClasses(p.classes);
      if (p.teachersByPeriod) setTeachersByPeriod(p.teachersByPeriod);
      else if (Array.isArray(p.teachers)) setTeachers(p.teachers);
      if (p.schedulesByPeriod) setSchedulesByPeriod(p.schedulesByPeriod);
      if (Array.isArray(p.agendas)) setAgendas(p.agendas);
      if (p.timeConfig) setTimeConfig(p.timeConfig);
      if (p.periodTimes) setPeriodTimes(p.periodTimes);
      if (p.breakAfter) setBreakAfter(p.breakAfter);
      if (Array.isArray(p.customSlots)) setCustomSlots(p.customSlots);
      if (p.examByPeriod) setExamByPeriod(p.examByPeriod);
      else {
        if (p.examConfig) setExamConfig(p.examConfig);
        if (p.examAssignments) setExamAssignments(p.examAssignments);
      }
      if (p.invalByPeriod) setInvalByPeriod(p.invalByPeriod);
      else if (Array.isArray(p.invalLogs)) setInvalLogs(p.invalLogs);
      setCloudCfg((c) => ({ ...c, lastSync: new Date().toLocaleString('id-ID') }));
      showToast('Data terbaru berhasil ditarik dari Cloud!', 'success');
    } catch (err) {
      showToast(err.message || 'Gagal menarik data dari Cloud.', 'error');
    } finally {
      setCloudBusy(false);
    }
  };

  useEffect(() => {
    if (
      !isSnapshotView &&
      cloudCfg.autoPull &&
      cloudCfg.supabaseUrl &&
      cloudCfg.anonKey &&
      cloudCfg.roomKey
    ) {
      handleCloudPull();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCopyShareLink = async (useSnapshot = true) => {
    try {
      const target = useSnapshot ? shareUrls.snapshotUrl : shareUrls.cleanUrl;
      await navigator.clipboard.writeText(target);
      showToast(
        useSnapshot
          ? 'Link Snapshot Jadwal (lintas perangkat) disalin!'
          : 'Link Publik Kelas/Guru disalin!',
        'success'
      );
    } catch {
      showToast('Gagal menyalin tautan.', 'error');
    }
  };

  const handleExportExcel = async () => {
    try {
      const { exportScheduleToExcel } = await import('./utils/excelExport.js');
      exportScheduleToExcel({
        school,
        schoolYear,
        semester,
        activeDays,
        classes,
        teachers,
        schedules,
        periodTimes,
        teacherJpMap,
      });
      showToast('File Excel (.xlsx) 3-sheet berhasil diunduh!', 'success');
    } catch {
      showToast('Gagal mengekspor Excel (.xlsx).', 'error');
    }
  };

  const handleAddCustomSlot = (e) => {
    if (e) e.preventDefault();
    const clean = newCustomSlotInput.trim();
    if (!clean) return showToast('Masukkan nama slot kegiatan baru.', 'error');
    if (customSlots.some((s) => s.toLowerCase() === clean.toLowerCase())) {
      return showToast(`Slot "${clean}" sudah ada.`, 'error');
    }
    setCustomSlots((prev) => [...prev, clean]);
    setNewCustomSlotInput('');
    showToast(`Slot "${clean}" ditambahkan.`, 'success');
  };

  const handleDeleteCustomSlot = (slotName) => {
    setCustomSlots((prev) => prev.filter((s) => s !== slotName));
    showToast(`Slot "${slotName}" dihapus.`, 'info');
  };

  const handleRecalcPeriodTimes = () => {
    const { times, breaks } = buildScheduleTimes(timeConfig);
    setPeriodTimes(times);
    setBreakAfter(breaks);
    showToast('Jam pelajaran & waktu istirahat dihitung ulang!', 'success');
  };

  const handleApplyPreset = (presetKey) => {
    const preset = TIME_PRESETS[presetKey];
    if (!preset) return;
    setTimeConfig(preset.config);
    const { times, breaks } = buildScheduleTimes(preset.config);
    setPeriodTimes(times);
    setBreakAfter(breaks);
    showToast(`Preset "${preset.label}" diterapkan.`, 'success');
  };

  const handleUndoSchedule = () => {
    if (isPublicMode) return;
    if (scheduleHistory.length === 0) {
      return showToast('Belum ada riwayat perubahan jadwal.', 'info');
    }
    const [latest, ...rest] = scheduleHistory;
    setScheduleHistory(rest);
    setSchedules(latest, false);
    showToast('Kembali ke draf jadwal sebelumnya.', 'success');
  };

  const handleLogoUpload = (field, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      return showToast('File harus berupa gambar (PNG/JPG/WEBP/SVG).', 'error');
    }
    if (file.size > 2 * 1024 * 1024) {
      return showToast('Ukuran logo maksimal 2 MB.', 'error');
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setSchool((s) => ({ ...s, [field]: String(ev.target.result || '') }));
      showToast(
        field === 'logoKabupaten' ? 'Logo Kabupaten diperbarui.' : 'Logo Sekolah diperbarui.',
        'success'
      );
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSendTeacherWA = (teacher) => {
    if (!teacher) return;
    const targetWa = normalizeWa(teacher.wa);
    const lines = [
      `*JADWAL MENGAJAR ${school.name.toUpperCase()}*`,
      `Nama: *${teacher.name}*`,
      `Mapel: ${teacher.subject} (${teacher.code})${isSpecialRoom(teacher.room) ? ` • ${teacher.room}` : ''}`,
      `Periode: ${schoolYear} - ${semester}`,
      '',
    ];
    let totalJp = 0;
    activeDays.forEach((d) => {
      const daySlots = schedules
        .filter((s) => s.day === d && s.teacherId === teacher.id)
        .sort((a, b) => a.period - b.period);
      if (daySlots.length > 0) {
        lines.push(`*${d}*`);
        daySlots.forEach((sl) => {
          totalJp += 1;
          lines.push(`• Jam ${sl.period} (${periodTimes[sl.period] || ''}): Kelas *${sl.className}*`);
        });
        lines.push('');
      }
    });
    lines.push(totalJp === 0 ? '_Belum ada jam mengajar terjadwal._' : `*Total: ${totalJp} JP / Minggu*`);
    const text = encodeURIComponent(lines.join('\n'));
    const url = targetWa ? `https://wa.me/${targetWa}?text=${text}` : `https://wa.me/?text=${text}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    setSentWaIds((prev) => (prev.includes(teacher.id) ? prev : [...prev, teacher.id]));
    showToast(
      targetWa ? `Membuka WhatsApp untuk ${teacher.name}...` : 'No. WA belum diisi, pilih kontak manual.',
      'success'
    );
  };

  const handleShareAgendasWA = () => {
    const list = agendas.slice(0, 5);
    const lines = [
      `*INFO AGENDA & PENGUMUMAN ${school.name.toUpperCase()}*`,
      `Periode: ${schoolYear} (${semester})`,
      '',
      ...(list.length
        ? list.map((a) => `• [${a.category || 'Agenda'}] ${a.date} — *${a.title}*${a.note ? ` (${a.note})` : ''}`)
        : ['Belum ada agenda aktif.']),
    ];
    const url = `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const getDragTargetStatus = (targetDay, targetPeriod, targetClass) => {
    if (!draggedSlot) return null;
    if (targetDay === 'Jumat' && targetPeriod > fridayMaxPeriod) return 'blocked';
    const { day: srcDay, period: srcPeriod, className: srcClass } = draggedSlot;
    if (srcDay === targetDay && srcPeriod === targetPeriod && srcClass === targetClass) return 'self';

    const srcItem = schedules.find((s) => s.day === srcDay && s.period === srcPeriod && s.className === srcClass);
    const tgtItem = schedules.find((s) => s.day === targetDay && s.period === targetPeriod && s.className === targetClass);

    const checkTeacherConflict = (item, d, p, cls) => {
      if (!item || item.isFixedEvent || !item.teacherId) return false;
      const tConf = schedules.some(
        (s) => s.day === d && s.period === p && s.teacherId === item.teacherId && s.className !== cls && s.className !== srcClass && !s.isFixedEvent
      );
      if (tConf) return true;
      const tc = teachers.find((t) => t.id === item.teacherId);
      if (tc && isSpecialRoom(tc.room)) {
        const rConf = schedules.some((s) => {
          if (s.day !== d || s.period !== p || s.className === cls || s.className === srcClass || s.isFixedEvent) return false;
          const ot = teachers.find((x) => x.id === s.teacherId);
          return ot && isSpecialRoom(ot.room) && ot.room.trim().toLowerCase() === tc.room.trim().toLowerCase();
        });
        if (rConf) return true;
      }
      return false;
    };

    const srcConflict = checkTeacherConflict(srcItem, targetDay, targetPeriod, targetClass);
    const tgtConflict = checkTeacherConflict(tgtItem, srcDay, srcPeriod, srcClass);
    return srcConflict || tgtConflict ? 'conflict' : 'safe';
  };

  const handleDropSlot = (targetDay, targetPeriod, targetClass) => {
    if (isPublicMode || !draggedSlot) return;
    if (targetDay === 'Jumat' && targetPeriod > fridayMaxPeriod) {
      setDraggedSlot(null);
      return showToast(`Hari Jumat dibatasi sampai Jam ${fridayMaxPeriod}.`, 'error');
    }
    const { day: srcDay, period: srcPeriod, className: srcClass } = draggedSlot;
    if (srcDay === targetDay && srcPeriod === targetPeriod && srcClass === targetClass) {
      setDraggedSlot(null);
      return;
    }
    const status = getDragTargetStatus(targetDay, targetPeriod, targetClass);
    setSchedules((prev) => {
      const srcItem = prev.find((s) => s.day === srcDay && s.period === srcPeriod && s.className === srcClass);
      const tgtItem = prev.find((s) => s.day === targetDay && s.period === targetPeriod && s.className === targetClass);
      const rest = prev.filter(
        (s) =>
          !(s.day === srcDay && s.period === srcPeriod && s.className === srcClass) &&
          !(s.day === targetDay && s.period === targetPeriod && s.className === targetClass)
      );
      if (srcItem) rest.push({ ...srcItem, day: targetDay, period: targetPeriod, className: targetClass });
      if (tgtItem) rest.push({ ...tgtItem, day: srcDay, period: srcPeriod, className: srcClass });
      return rest;
    });
    setDraggedSlot(null);
    if (status === 'conflict') {
      showToast('Posisi ditukar dengan peringatan bentrok guru/ruangan!', 'error');
    } else {
      showToast('Posisi jadwal aman ditukar (0 bentrok)!', 'success');
    }
  };

  // Class CRUD
  const handleAddClass = () => {
    const clean = newClassName.trim().toUpperCase();
    if (!clean) return showToast('Masukkan nama kelas (contoh: VII-I).', 'error');
    if (classes.includes(clean)) return showToast(`Kelas ${clean} sudah ada.`, 'error');
    setClasses((prev) => [...prev, clean]);
    setNewClassName('');
    showToast(`Kelas ${clean} ditambahkan.`, 'success');
  };

  const handleDeleteClass = (cls) => {
    if (classes.length <= 1) return showToast('Minimal harus ada 1 kelas.', 'error');
    setClasses((prev) => prev.filter((c) => c !== cls));
    setTeachers((prev) =>
      prev.map((t) => ({ ...t, assignedClasses: (t.assignedClasses || []).filter((c) => c !== cls) }))
    );
    setSchedules((prev) => prev.filter((s) => s.className !== cls));
    if (selectedClass === cls) setSelectedClass(classes.find((c) => c !== cls) || '');
    showToast(`Kelas ${cls} dihapus.`, 'info');
  };

  // Teacher CRUD
  const handleSaveTeacher = (e) => {
    e.preventDefault();
    if (!teacherForm.name.trim()) return showToast('Nama guru wajib diisi.', 'error');
    const formattedWa = teacherForm.wa.trim() ? formatWaDisplay(teacherForm.wa) : '';
    const payload = {
      id: editingTeacherId || `t_${Date.now()}`,
      name: teacherForm.name.trim(),
      subject: teacherForm.subject.trim() || 'Umum',
      code: (teacherForm.code.trim() || getInitials(teacherForm.name)).toUpperCase(),
      wa: formattedWa,
      maxJp: Math.max(1, Number(teacherForm.maxJp) || 24),
      maxPerDay: Math.max(1, Math.min(8, Number(teacherForm.maxPerDay) || 2)),
      room: (teacherForm.room || 'Reguler').trim() || 'Reguler',
      assignedClasses: Array.isArray(teacherForm.assignedClasses) ? teacherForm.assignedClasses : [],
      unavailableDays: Array.isArray(teacherForm.unavailableDays) ? teacherForm.unavailableDays : [],
    };
    if (editingTeacherId) {
      setTeachers((prev) => prev.map((t) => (t.id === editingTeacherId ? payload : t)));
      showToast('Data guru diperbarui.', 'success');
    } else {
      setTeachers((prev) => [...prev, payload]);
      showToast('Guru baru ditambahkan.', 'success');
    }
    setEditingTeacherId(null);
    setTeacherForm({
      name: '',
      subject: '',
      code: '',
      wa: '',
      maxJp: 24,
      maxPerDay: 2,
      room: 'Reguler',
      assignedClasses: [],
      unavailableDays: [],
    });
  };

  const handleEditTeacher = (t) => {
    setEditingTeacherId(t.id);
    setTeacherForm({
      name: t.name || '',
      subject: t.subject || '',
      code: t.code || '',
      wa: t.wa || '',
      maxJp: Number(t.maxJp) || 24,
      maxPerDay: Number(t.maxPerDay) || 2,
      room: t.room || 'Reguler',
      assignedClasses: Array.isArray(t.assignedClasses) ? t.assignedClasses : [],
      unavailableDays: Array.isArray(t.unavailableDays) ? t.unavailableDays : [],
    });
  };

  const handleDeleteTeacher = (id) => {
    const prevTeachers = teachers;
    const prevSchedules = schedules;
    setTeachers((prev) => prev.filter((t) => t.id !== id));
    setSchedules((prev) => prev.filter((s) => s.teacherId !== id));
    showToast('Data guru dihapus.', 'info', () => {
      setTeachers(prevTeachers);
      setSchedules(prevSchedules);
      setToast(null);
    });
  };

  const toggleFormClass = (cls) => {
    setTeacherForm((prev) => ({
      ...prev,
      assignedClasses: prev.assignedClasses.includes(cls)
        ? prev.assignedClasses.filter((c) => c !== cls)
        : [...prev.assignedClasses, cls],
    }));
  };

  const toggleUnavailableDay = (day) => {
    setTeacherForm((prev) => ({
      ...prev,
      unavailableDays: prev.unavailableDays.includes(day)
        ? prev.unavailableDays.filter((d) => d !== day)
        : [...prev.unavailableDays, day],
    }));
  };

  // CSV Helpers
  const handleDownloadCsvTemplate = () => {
    const csv =
      'Nama,Mapel,Kode,WA,TargetJP,Kelas,Ruangan,MaksPerHari\nContoh Guru S.Pd.,IPA,IPA1,+6281234567890,24,VII-A|VII-B,Lab IPA,2\n';
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'template-guru-jadwalpro.csv';
    a.click();
    showToast('Template CSV diunduh.', 'success');
  };

  const handleImportCsv = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const lines = String(ev.target.result || '')
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter(Boolean);
        if (lines.length < 2) return showToast('CSV kosong atau tidak memiliki baris data.', 'error');
        const imported = [];
        lines.slice(1).forEach((line, idx) => {
          const [name, subject, code, wa, maxJp, clsStr, room, maxPerDay] = line
            .split(',')
            .map((s) => (s || '').trim());
          if (!name) return;
          imported.push({
            id: `t_csv_${Date.now()}_${idx}`,
            name,
            subject: subject || 'Umum',
            code: (code || getInitials(name)).toUpperCase(),
            wa: wa ? formatWaDisplay(wa) : '',
            maxJp: Math.max(1, Number(maxJp) || 24),
            maxPerDay: Math.max(1, Math.min(8, Number(maxPerDay) || 2)),
            room: room || 'Reguler',
            assignedClasses: clsStr ? clsStr.split('|').map((c) => c.trim()).filter(Boolean) : [],
            unavailableDays: [],
          });
        });
        if (imported.length === 0) return showToast('Tidak ada data valid ditemukan.', 'error');
        setTeachers((prev) => [...prev, ...imported]);
        showToast(`${imported.length} guru berhasil diimpor!`, 'success');
      } catch {
        showToast('Gagal membaca file CSV.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleExportRekapJpCsv = () => {
    const header = 'Nama,Mapel,Kode,Ruangan,MaksPerHari,No WA,Target JP,JP Terjadwal,Selisih\n';
    const rows = teachers
      .map((t) => {
        const actual = teacherJpMap[t.id] || 0;
        const target = Number(t.maxJp) || 24;
        return `"${t.name}","${t.subject}","${t.code}","${t.room || 'Reguler'}",${Number(t.maxPerDay) || 2},"${formatWaDisplay(t.wa)}",${target},${actual},${actual - target}`;
      })
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `rekap-jp-${schoolYear.replace('/', '-')}-${semester}.csv`;
    a.click();
    showToast('Rekap JP (CSV) berhasil diunduh!', 'success');
  };

  // Generate Schedule (Anti-Bentrok Guru + Ruangan Khusus + Batas JP/Hari 2-Pass)
  const handleGenerateSchedule = () => {
    if (isPublicMode) return;
    const locked = schedules.filter((s) => s.locked);
    const next = [...locked];
    const usedTeacher = new Set(
      locked.filter((s) => s.teacherId).map((s) => `${s.day}|${s.period}|${s.teacherId}`)
    );
    const usedRoom = new Set();
    const usedClass = new Set(locked.map((s) => `${s.day}|${s.period}|${s.className}`));
    const countJp = {};
    const classDayTeacherCount = {};

    locked.forEach((s) => {
      if (s.teacherId && !s.isFixedEvent) {
        countJp[s.teacherId] = (countJp[s.teacherId] || 0) + 1;
        const cdt = `${s.day}|${s.className}|${s.teacherId}`;
        classDayTeacherCount[cdt] = (classDayTeacherCount[cdt] || 0) + 1;
        const tc = teachers.find((t) => t.id === s.teacherId);
        if (tc && isSpecialRoom(tc.room)) {
          usedRoom.add(`${s.day}|${s.period}|${tc.room.trim().toLowerCase()}`);
        }
      }
    });

    if (lockUpacara && activeDays.includes('Senin')) {
      classes.forEach((cls) => {
        const cKey = `Senin|1|${cls}`;
        if (!usedClass.has(cKey)) {
          next.push({
            day: 'Senin',
            period: 1,
            className: cls,
            teacherId: '',
            locked: true,
            isFixedEvent: true,
            eventLabel: 'Upacara Bendera',
            eventCode: 'UPC',
          });
          usedClass.add(cKey);
        }
      });
    }

    if (lockPramuka && activeDays.includes('Sabtu')) {
      const lastPeriod = PERIODS[PERIODS.length - 1];
      classes.forEach((cls) => {
        const cKey = `Sabtu|${lastPeriod}|${cls}`;
        if (!usedClass.has(cKey)) {
          next.push({
            day: 'Sabtu',
            period: lastPeriod,
            className: cls,
            teacherId: '',
            locked: true,
            isFixedEvent: true,
            eventLabel: 'Pramuka / Ekskul',
            eventCode: 'PRM',
          });
          usedClass.add(cKey);
        }
      });
    }

    const eligible = teachers.filter((t) => (t.assignedClasses || []).length > 0);
    if (eligible.length === 0) {
      setSchedules(next);
      return showToast('Slot tetap dikunci. Tambahkan kelas diampu pada guru untuk mengisi mapel.', 'info');
    }

    const runPass = (enforceDailyCap) => {
      activeDays.forEach((day) => {
        PERIODS.forEach((period) => {
          if (day === 'Jumat' && period > fridayMaxPeriod) return;
          classes.forEach((cls) => {
            const cKey = `${day}|${period}|${cls}`;
            if (usedClass.has(cKey)) return;

            const candidates = eligible
              .filter((t) => {
                if (!t.assignedClasses.includes(cls)) return false;
                if ((t.unavailableDays || []).includes(day)) return false;
                if (usedTeacher.has(`${day}|${period}|${t.id}`)) return false;
                if ((countJp[t.id] || 0) >= (Number(t.maxJp) || 24)) return false;
                if (isSpecialRoom(t.room) && usedRoom.has(`${day}|${period}|${t.room.trim().toLowerCase()}`)) {
                  return false;
                }
                if (enforceDailyCap) {
                  const cdt = `${day}|${cls}|${t.id}`;
                  if ((classDayTeacherCount[cdt] || 0) >= (Number(t.maxPerDay) || 2)) return false;
                }
                return true;
              })
              .sort((a, b) => {
                const aDayCnt = classDayTeacherCount[`${day}|${cls}|${a.id}`] || 0;
                const bDayCnt = classDayTeacherCount[`${day}|${cls}|${b.id}`] || 0;
                if (aDayCnt !== bDayCnt) return aDayCnt - bDayCnt;
                return (countJp[a.id] || 0) - (countJp[b.id] || 0);
              });

            if (candidates.length > 0) {
              const pick = candidates[0];
              next.push({ day, period, className: cls, teacherId: pick.id, locked: false });
              usedClass.add(cKey);
              usedTeacher.add(`${day}|${period}|${pick.id}`);
              if (isSpecialRoom(pick.room)) {
                usedRoom.add(`${day}|${period}|${pick.room.trim().toLowerCase()}`);
              }
              countJp[pick.id] = (countJp[pick.id] || 0) + 1;
              const cdt = `${day}|${cls}|${pick.id}`;
              classDayTeacherCount[cdt] = (classDayTeacherCount[cdt] || 0) + 1;
            }
          });
        });
      });
    };

    runPass(true);
    runPass(false);

    setSchedules(next);
    const tSeen = new Set();
    const rSeen = new Set();
    let genConflicts = 0;
    next.forEach((s) => {
      if (!s.teacherId || s.isFixedEvent) return;
      const tk = `${s.day}|${s.period}|${s.teacherId}`;
      if (tSeen.has(tk)) genConflicts += 1;
      tSeen.add(tk);
      const tc = teachers.find((t) => t.id === s.teacherId);
      if (tc && isSpecialRoom(tc.room)) {
        const rk = `${s.day}|${s.period}|${tc.room.trim().toLowerCase()}`;
        if (rSeen.has(rk)) genConflicts += 1;
        rSeen.add(rk);
      }
    });
    if (next.length > 0 && genConflicts === 0) {
      launchConfettiCelebration();
      showToast(`Mantap! Jadwal ${schoolYear} (${semester}) siap dengan 0 bentrok!`, 'success');
    } else {
      showToast(`Jadwal ${schoolYear} (${semester}) anti-bentrok guru & ruangan siap!`, 'success');
    }
  };

  const handleToggleLockSlot = (day, period, className) => {
    if (isPublicMode) return;
    setSchedules((prev) =>
      prev.map((s) =>
        s.day === day && s.period === period && s.className === className
          ? { ...s, locked: !s.locked }
          : s
      )
    );
  };

  const handleSaveManualSlot = (teacherId, customEvent = null) => {
    if (isPublicMode || !slotModal) return;
    const { day, period, className } = slotModal;
    if (!teacherId && !customEvent) {
      setSchedules((prev) =>
        prev.filter((s) => !(s.day === day && s.period === period && s.className === className))
      );
      setSlotModal(null);
      return showToast('Slot dikosongkan.', 'info');
    }
    if (customEvent) {
      setSchedules((prev) => {
        const filtered = prev.filter(
          (s) => !(s.day === day && s.period === period && s.className === className)
        );
        return [
          ...filtered,
          {
            day,
            period,
            className,
            teacherId: '',
            locked: true,
            isFixedEvent: true,
            eventLabel: customEvent.label,
            eventCode: customEvent.code,
          },
        ];
      });
      setSlotModal(null);
      return showToast(`Slot dikunci sebagai ${customEvent.label}.`, 'success');
    }

    const pickedTeacher = teachers.find((t) => t.id === teacherId);
    const conflict = schedules.find(
      (s) =>
        s.day === day &&
        s.period === period &&
        s.teacherId === teacherId &&
        s.className !== className &&
        !s.isFixedEvent
    );
    const roomConflict =
      pickedTeacher && isSpecialRoom(pickedTeacher.room)
        ? schedules.find((s) => {
            if (s.day !== day || s.period !== period || s.className === className || s.isFixedEvent) {
              return false;
            }
            const other = teachers.find((t) => t.id === s.teacherId);
            return (
              other &&
              isSpecialRoom(other.room) &&
              other.room.trim().toLowerCase() === pickedTeacher.room.trim().toLowerCase()
            );
          })
        : null;

    if (conflict) {
      showToast(`Peringatan: Guru bentrok di kelas ${conflict.className}!`, 'error');
    } else if (roomConflict) {
      showToast(
        `Peringatan: Ruangan ${pickedTeacher.room} sedang dipakai kelas ${roomConflict.className}!`,
        'error'
      );
    }

    setSchedules((prev) => {
      const filtered = prev.filter(
        (s) => !(s.day === day && s.period === period && s.className === className)
      );
      return [...filtered, { day, period, className, teacherId, locked: false }];
    });
    setSlotModal(null);
    if (!conflict && !roomConflict) showToast('Slot jadwal disimpan.', 'success');
  };

  const handleCopyFromPeriod = (sourceKey) => {
    const src = schedulesByPeriod[sourceKey];
    if (!Array.isArray(src) || src.length === 0) {
      return showToast('Periode sumber kosong.', 'error');
    }
    setSchedules(src.map((s) => ({ ...s })));
    setShowCopyPeriodModal(false);
    showToast(`Menyalin ${src.length} slot dari ${sourceKey.replace('|', ' - ')}.`, 'success');
  };

  const handleResetSchedules = () => {
    const prevSchedules = schedules;
    setSchedules([]);
    showToast(`Jadwal ${schoolYear} (${semester}) direset.`, 'info', () => {
      setSchedules(prevSchedules, false);
      setToast(null);
    });
  };

  const handleCopyWA = async () => {
    try {
      const lines = [
        `*JADWAL ${school.name.toUpperCase()}*`,
        `Periode: ${schoolYear} - ${semester}`,
        viewMode === 'class' ? `Kelas: ${selectedClass}` : `Hari: ${selectedMatrixDay}`,
        '',
      ];
      activeDays.forEach((d) => {
        lines.push(`*${d}*`);
        PERIODS.forEach((p) => {
          const sl = schedules.find(
            (s) =>
              s.day === d &&
              s.period === p &&
              (viewMode === 'class' ? s.className === selectedClass : s.teacherId === selectedTeacherId)
          );
          if (sl?.isFixedEvent) {
            lines.push(`Jam ${p} (${periodTimes[p] || ''}): ${sl.eventLabel}`);
          } else {
            const tc = sl ? teachers.find((t) => t.id === sl.teacherId) : null;
            const roomTag = tc && isSpecialRoom(tc.room) ? ` [${tc.room}]` : '';
            lines.push(
              `Jam ${p} (${periodTimes[p] || ''}): ${tc ? `${tc.subject} (${tc.code})${roomTag}` : '-'}`
            );
          }
        });
        lines.push('');
      });
      await navigator.clipboard.writeText(lines.join('\n'));
      showToast('Jadwal disalin ke clipboard!', 'success');
    } catch {
      showToast('Gagal menyalin jadwal.', 'error');
    }
  };

  // Agenda CRUD
  const handleAddAgenda = ({ date, title, note, category }) => {
    if (isPublicMode) return;
    const id = `ag_${Date.now()}`;
    setAgendas((prev) => [{ id, date, title, note: note || '', category: category || 'Agenda' }, ...prev]);
    showToast(`${category || 'Agenda'} ditambahkan pada ${date}.`, 'success');
  };

  const handleDeleteAgenda = (id) => {
    if (isPublicMode) return;
    const prevAgendas = agendas;
    setAgendas((prev) => prev.filter((x) => x.id !== id));
    showToast('Agenda dihapus.', 'info', () => {
      setAgendas(prevAgendas);
      setToast(null);
    });
  };

  const handleMarkAllAgendasRead = () => {
    setReadAgendaIds(agendas.map((a) => a.id));
    showToast('Semua agenda & pengumuman ditandai sudah dibaca.', 'success');
  };

  // Backup JSON
  const handleExportJSON = () => {
    const data = JSON.stringify(
      {
        school,
        schoolYears,
        schoolYear,
        semester,
        classes,
        classesByPeriod,
        teachers,
        teachersByPeriod,
        schedulesByPeriod,
        examByPeriod,
        invalByPeriod,
        agendas,
        timeConfig,
        periodTimes,
        breakAfter,
        customSlots,
      },
      null,
      2
    );
    const blob = new Blob([data], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `backup-jadwalpro-semua-periode-${schoolYear.replace('/', '-')}.json`;
    a.click();
    showToast('Backup JSON lengkap lintas periode diunduh.', 'success');
  };

  const handleImportJSON = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        if (parsed.school) setSchool(parsed.school);
        if (Array.isArray(parsed.schoolYears)) setSchoolYears(parsed.schoolYears);
        if (parsed.classesByPeriod) setClassesByPeriod(parsed.classesByPeriod);
        else if (Array.isArray(parsed.classes)) setClasses(parsed.classes);
        if (parsed.teachersByPeriod) setTeachersByPeriod(parsed.teachersByPeriod);
        else if (Array.isArray(parsed.teachers)) setTeachers(parsed.teachers);
        if (parsed.schedulesByPeriod) setSchedulesByPeriod(parsed.schedulesByPeriod);
        if (parsed.examByPeriod) setExamByPeriod(parsed.examByPeriod);
        if (parsed.invalByPeriod) setInvalByPeriod(parsed.invalByPeriod);
        if (Array.isArray(parsed.agendas)) setAgendas(parsed.agendas);
        if (parsed.timeConfig) setTimeConfig(parsed.timeConfig);
        if (parsed.periodTimes) setPeriodTimes(parsed.periodTimes);
        if (parsed.breakAfter) setBreakAfter(parsed.breakAfter);
        if (Array.isArray(parsed.customSlots)) setCustomSlots(parsed.customSlots);
        showToast('Backup berhasil dipulihkan!', 'success');
      } catch {
        showToast('File JSON tidak valid.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Kop Dokumen Resmi & Tanda Tangan Kepala Sekolah
  const renderLetterhead = (subtitle) => (
    <div className="flex items-center justify-between gap-3 border-b-[3px] border-double border-slate-900 pb-3 mb-4 text-slate-900">
      <div className="w-16 h-16 shrink-0 flex items-center justify-center">
        {school.logoKabupaten ? (
          <img src={school.logoKabupaten} alt="Logo Kabupaten" className="w-16 h-16 object-contain" />
        ) : (
          <div className="w-14 h-14 rounded-lg border border-dashed border-slate-400 flex items-center justify-center text-[9px] text-center text-slate-400 p-1">
            Logo Kab.
          </div>
        )}
      </div>
      <div className="flex-1 text-center leading-tight">
        <p className="text-[11px] font-bold uppercase tracking-wider leading-snug">
          Pemerintah Kabupaten Mojokerto
        </p>
        <p className="text-[11px] font-bold uppercase tracking-wider leading-snug">
          Dinas Pendidikan
        </p>
        <h2 className="text-lg font-black uppercase tracking-wide mt-0.5">{school.name}</h2>
        <p className="text-[11px] mt-0.5">{school.address}</p>
        <p className="text-[10px] font-semibold mt-0.5">
          NPSN: {school.npsn} • Tahun Pelajaran: {schoolYear} • Semester: {semester}
        </p>
        {subtitle && <p className="text-xs font-bold uppercase mt-1">{subtitle}</p>}
        {school.skNumber && (
          <p className="text-[10px] font-semibold text-slate-700 mt-0.5">{school.skNumber}</p>
        )}
      </div>
      <div className="w-16 h-16 shrink-0 flex items-center justify-center">
        {school.logoSekolah ? (
          <img src={school.logoSekolah} alt="Logo Sekolah" className="w-16 h-16 object-contain" />
        ) : (
          <div className="w-14 h-14 rounded-lg border border-dashed border-slate-400 flex items-center justify-center text-[9px] text-center text-slate-400 p-1">
            Logo Sekolah
          </div>
        )}
      </div>
    </div>
  );

  const renderSignatureBlock = () => {
    const printedAt = new Date().toLocaleString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    return (
      <div className="pt-6 text-xs text-slate-900 space-y-5">
        <div className="flex justify-end">
          <div className="text-center min-w-[220px]">
            <p>Gondang, {todayIdDate}</p>
            <p className="font-semibold">Kepala Sekolah,</p>
            <div className="h-14" />
            <p className="font-bold underline uppercase">{school.principal}</p>
            <p>NIP. {school.nip}</p>
          </div>
        </div>
        <div className="border-t border-slate-300 pt-2 flex items-center justify-between gap-4 text-[9px] text-slate-600">
          <span className="text-left font-semibold">
            JadwalPro Anti-Bentrok by Ilyas Auliya Alqarany @{new Date().getFullYear()} • Seri Versi v{APP_VERSION} • Build {BUILD_NUMBER}
          </span>
          <span className="text-right font-mono">
            Waktu Unduh / Cetak: {printedAt}
          </span>
        </div>
      </div>
    );
  };

  // Command Palette Items + AI Smart Query Parser (Pilar 24)
  const smartAiSuggestions = useMemo(() => {
    const q = cmdQuery.trim().toLowerCase();
    if (!q) return [];
    const results = [];

    // 1. Tanya guru kosong ("kosong senin jam 3" atau "kosong selasa")
    const dayHit = activeDays.find((d) => q.includes(d.toLowerCase()));
    const periodMatch = q.match(/jam\s*(\d+)|(\d+)/);
    if (q.includes('kosong') || dayHit) {
      const targetDay = dayHit || freeCheckDay;
      const targetPeriod = periodMatch ? Math.min(8, Math.max(1, Number(periodMatch[1] || periodMatch[2]))) : freeCheckPeriod;
      const busyIds = new Set(
        schedules.filter((s) => s.day === targetDay && s.period === targetPeriod && s.teacherId && !s.isFixedEvent).map((s) => s.teacherId)
      );
      const freeList = teachers.filter((t) => !busyIds.has(t.id) && !(t.unavailableDays || []).includes(targetDay));
      results.push({
        label: `AI: ${freeList.length} guru kosong pada ${targetDay} Jam ${targetPeriod} (${freeList.slice(0, 3).map((t) => t.code).join(', ') || '-'})`,
        group: 'AI Pintar',
        action: () => {
          setActiveTab('jadwal');
          setFreeCheckDay(targetDay);
          setFreeCheckPeriod(targetPeriod);
        },
      });
    }

    // 2. Tanya tahun pelajaran / semester ("2027/2028", "genap", "ganjil", "periode")
    const yearHit = q.match(/(20\d{2}\s*\/\s*20\d{2})/);
    if (yearHit || q.includes('ganjil') || q.includes('genap') || q.includes('periode') || q.includes('semester')) {
      const targetSem = q.includes('genap') ? 'Genap' : q.includes('ganjil') ? 'Ganjil' : semester;
      const targetYr = yearHit ? yearHit[1].replace(/\s+/g, '') : schoolYear;
      results.push({
        label: `AI: Beralih ke Periode ${targetYr} • Semester ${targetSem}`,
        group: 'AI Lintas Periode',
        action: () => handleSwitchPeriod(targetYr, targetSem, 'carry_master'),
      });
    }

    // 3. Tanya kelas ("VII-A", "VIII-B", dst)
    const clsHit = classes.find((c) => c.toLowerCase() === q || q.includes(c.toLowerCase()));
    if (clsHit) {
      results.push({
        label: `AI: Buka Jadwal Kelas ${clsHit}`,
        group: 'AI Pintar',
        action: () => {
          setActiveTab('jadwal');
          setViewMode('class');
          setSelectedClass(clsHit);
        },
      });
    }

    // 4. Tanya status bentrok
    if (q.includes('bentrok') || q.includes('konflik')) {
      results.push({
        label: `AI: Status saat ini ${conflictCount} bentrok (Guru: ${teacherConflicts}, Ruangan: ${roomConflicts}) — Buka Jadwal`,
        group: 'AI Analisa',
        action: () => setActiveTab('jadwal'),
      });
    }

    return results;
  }, [cmdQuery, activeDays, freeCheckDay, freeCheckPeriod, schedules, teachers, semester, schoolYear, classes, conflictCount, teacherConflicts, roomConflicts]);

  const cmdActions = [
    ...smartAiSuggestions,
    { label: 'Kelola Lintas Semester & Tahun Pelajaran', group: 'Periode', action: () => setShowPeriodManager(true) },
    { label: 'Mulai Tur Interaktif (Spotlight)', group: 'Bantuan', action: () => { setActiveTab('beranda'); setShowSpotlightTour(true); } },
    { label: 'Unduh Kartu Ringkasan Visual (PNG)', group: 'Ekspor', action: handleDownloadSummaryCard },
    { label: 'Buka Beranda', group: 'Navigasi', action: () => setActiveTab('beranda') },
    { label: 'Buka Jadwal Pelajaran', group: 'Navigasi', action: () => setActiveTab('jadwal') },
    { label: 'Buka Guru Piket & Inval', group: 'Navigasi', action: () => setActiveTab('piket') },
    { label: 'Buka Jadwal Ujian & Pengawas', group: 'Navigasi', action: () => setActiveTab('ujian') },
    { label: 'Buka Data Guru', group: 'Navigasi', action: () => setActiveTab('guru') },
    { label: 'Buka Kalender & Agenda', group: 'Navigasi', action: () => setActiveTab('kalender') },
    ...(!isPublicMode
      ? [{ label: 'Buka Pengaturan & Kop Sekolah', group: 'Navigasi', action: () => setActiveTab('deploy') }]
      : []),
    { label: 'Buka Petunjuk & Panduan (Guide)', group: 'Navigasi', action: () => setActiveTab('guide') },
    ...(!isPublicMode
      ? [
          {
            label: '1-Klik Generate Jadwal Otomatis',
            group: 'Aksi',
            action: () => {
              handleGenerateSchedule();
              setActiveTab('jadwal');
            },
          },
        ]
      : []),
    { label: 'Ekspor Jadwal ke Excel (.xlsx)', group: 'Ekspor', action: handleExportExcel },
    { label: `Ganti ke Mode ${darkMode ? 'Terang' : 'Gelap'}`, group: 'Tema', action: () => setDarkMode((d) => !d) },
    {
      label: `${hoverTipsEnabled ? 'Nonaktifkan' : 'Aktifkan'} Petunjuk Hover Menu (Alt+H)`,
      group: 'Tema',
      action: () => setHoverTipsEnabled((v) => !v),
    },
    ...teachers.map((t) => ({
      label: `Guru: ${t.name} (${t.subject})`,
      group: 'Guru',
      action: () => {
        setActiveTab('jadwal');
        setViewMode('teacher');
        setSelectedTeacherId(t.id);
      },
    })),
  ].filter((item) => item.group.startsWith('AI') || item.label.toLowerCase().includes(cmdQuery.toLowerCase()));

  const adminWaFormatted = formatWaDisplay(school.waNumber || '+628315882350');

  const navigateAndCloseDrawer = (tabId) => {
    setActiveTab(tabId);
    setShowDrawer(false);
  };

  return (
    <div>
      <HoverTooltipEngine enabled={hoverTipsEnabled && !kioskMode} />

      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-28 transition-colors duration-300">
        {/* Header */}
        {!kioskMode && (
          <header className="no-print sticky top-0 z-40 backdrop-blur-md bg-white/85 dark:bg-slate-950/85 border-b border-slate-200 dark:border-slate-800 px-4 py-3">
            <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`w-9 h-9 shrink-0 rounded-xl bg-gradient-to-br ${accent.grad} flex items-center justify-center text-white font-black text-sm shadow`}
                >
                  {getInitials(school.name)}
                </div>
                <div className="min-w-0">
                  <h1 className="text-sm font-black leading-tight truncate">{school.name}</h1>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    Seri Versi v{APP_VERSION} • Build {BUILD_NUMBER} • {schoolYear} ({semester})
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  onClick={() => setShowPeriodManager(true)}
                  data-tour="period"
                  data-tip-title="Pengalih Lintas Semester & Tahun Pelajaran"
                  data-tip-cat="Periode Aktif"
                  data-tip-desc="Klik untuk berpindah Tahun Pelajaran, berganti Semester Ganjil/Genap, atau menyalin data antar periode."
                  className={`inline-flex items-center gap-1.5 px-2.5 py-2 min-h-[40px] rounded-xl text-[11px] font-bold border transition ${accent.pill}`}
                >
                  <CalendarRange className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden sm:inline">{schoolYear}</span>
                  <span>{semester}</span>
                </button>

                <button
                  onClick={handleToggleRoleMode}
                  data-tip-title={isPublicMode ? 'Mode Baca Publik Aktif' : 'Mode Admin Kurikulum'}
                  data-tip-cat="Peran"
                  data-tip-desc={
                    isSnapshotView
                      ? 'Anda membuka link snapshot. Klik untuk kembali ke editor lokal Admin.'
                      : 'Beralih antara Mode Admin (edit penuh) dan Mode Baca Publik (hanya baca untuk guru/siswa).'
                  }
                  className={`inline-flex items-center gap-1 px-2.5 py-2 min-h-[40px] rounded-xl text-[11px] font-bold border transition ${
                    isPublicMode
                      ? 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/40'
                      : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border-emerald-500/30'
                  }`}
                >
                  {isPublicMode ? <Eye className="w-3.5 h-3.5" /> : <Shield className="w-3.5 h-3.5" />}
                  <span className="hidden md:inline">{isPublicMode ? 'Mode Publik' : 'Admin'}</span>
                </button>

                <div className="hidden lg:flex items-center gap-1.5 mr-1">
                  {Object.entries(ACCENTS).map(([key, val]) => (
                    <button
                      key={key}
                      onClick={() => setAccentKey(key)}
                      data-tip-title={`Aksen Warna ${val.name}`}
                      data-tip-cat="Tampilan"
                      data-tip-desc={`Mengubah warna utama tombol dan sorotan antarmuka ke tema ${val.name}.`}
                      className={`w-4 h-4 rounded-full bg-gradient-to-br ${val.grad} ${
                        accentKey === key ? 'ring-2 ring-offset-1 ring-slate-400 dark:ring-white' : 'opacity-65 hover:opacity-100'
                      }`}
                    />
                  ))}
                </div>

                {!isStandalone && (
                  <button
                    onClick={handleInstallPwa}
                    data-tip-title="Instal Aplikasi Multi-Device"
                    data-tip-cat="PWA"
                    data-tip-desc="Pasang JadwalPro di HP Android, iPhone/iPad, Tablet, Windows, atau Mac seperti aplikasi native."
                    className={`inline-flex items-center gap-1.5 px-2.5 py-2 min-h-[40px] rounded-xl text-[11px] font-bold text-white transition ${accent.btn}`}
                  >
                    <MonitorSmartphone className="w-3.5 h-3.5" />
                    <span className="hidden lg:inline">Instal App</span>
                  </button>
                )}

                <button
                  onClick={() => setShowCmdPalette(true)}
                  data-tour="cmd-btn"
                  data-tip-title="Pencarian Cepat & AI Query"
                  data-tip-cat="Navigasi"
                  data-tip-desc="Cari menu, jadwal guru, atau tanya cepat seperti 'kosong senin jam 2' / 'bentrok'."
                  data-tip-hint="Pintasan: Ctrl + K"
                  className="inline-flex items-center gap-1.5 px-2.5 py-2 min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  <Command className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Cari</span>
                </button>

                <button
                  onClick={() => setDarkMode((d) => !d)}
                  data-tip-title={darkMode ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap'}
                  data-tip-cat="Tema"
                  data-tip-desc="Mengubah tampilan malam/siang secara halus dan menyimpannya otomatis."
                  className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
                </button>

                {/* Lonceng Notifikasi Topbar */}
                <div className="relative">
                  <button
                    onClick={() => setShowNotifPopover((v) => !v)}
                    data-tip-title="Notifikasi Agenda & Pengumuman"
                    data-tip-cat="Notifikasi"
                    data-tip-desc="Menampilkan ringkasan agenda & pengumuman terbaru yang belum dibaca."
                    className="relative p-2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                  >
                    <Bell className="w-4 h-4" />
                    {unreadAgendas.length > 0 && (
                      <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-black flex items-center justify-center animate-pulse border-2 border-white dark:border-slate-950">
                        {unreadAgendas.length}
                      </span>
                    )}
                  </button>

                  {showNotifPopover && (
                    <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl p-3.5 space-y-2.5 z-50">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs">
                          Notifikasi ({unreadAgendas.length} baru)
                        </span>
                        <button
                          onClick={handleMarkAllAgendasRead}
                          className="text-[10px] font-bold text-teal-500 hover:underline"
                        >
                          Tandai Dibaca
                        </button>
                      </div>
                      <div className="space-y-1.5 max-h-56 overflow-y-auto">
                        {agendas.length === 0 ? (
                          <p className="text-[11px] text-slate-400">Belum ada agenda.</p>
                        ) : (
                          agendas.slice(0, 5).map((a) => {
                            const isNew = !readAgendaIds.includes(a.id);
                            return (
                              <div
                                key={a.id}
                                onClick={() => {
                                  setShowNotifPopover(false);
                                  setActiveTab('kalender');
                                }}
                                className={`p-2 rounded-xl text-[11px] cursor-pointer border ${
                                  isNew
                                    ? 'bg-rose-500/5 border-rose-500/30'
                                    : 'bg-slate-50 dark:bg-slate-800/60 border-transparent'
                                }`}
                              >
                                <div className="flex items-center justify-between text-[10px] text-slate-500">
                                  <span className="font-bold text-teal-500">{a.category || 'Agenda'}</span>
                                  <span>{a.date}</span>
                                </div>
                                <p className="font-semibold mt-0.5">{a.title}</p>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Tombol Lainnya (Topbar) */}
                <button
                  onClick={() => setShowDrawer(true)}
                  data-tip-title="Menu Lainnya & Pengaturan"
                  data-tip-cat="Navigasi"
                  data-tip-desc="Buka laci menu untuk mengakses Pengaturan Kop Sekolah, Petunjuk, Mode Kiosk, dan Tooltip Hover."
                  className="inline-flex items-center gap-1.5 px-2.5 py-2 min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  <Menu className="w-4 h-4" />
                  <span className="hidden sm:inline">Lainnya</span>
                </button>
              </div>
            </div>
          </header>
        )}

        {/* Main */}
        <main className={`${kioskMode ? 'max-w-full px-3 py-3' : 'max-w-7xl mx-auto px-4 py-6'} space-y-6`}>
          {isPublicMode && !kioskMode && (
            <div className="no-print rounded-2xl px-4 py-2.5 bg-amber-500/10 border border-amber-500/30 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 font-semibold text-amber-700 dark:text-amber-300">
                <Eye className="w-4 h-4 shrink-0" />
                <span>
                  {isSnapshotView
                    ? 'Mode Baca Publik (Tautan Snapshot Dibagikan) — Data aman dari perubahan.'
                    : 'Mode Baca Publik Aktif — Tombol edit & hapus disembunyikan untuk guru/siswa.'}
                </span>
              </div>
              <button
                onClick={handleToggleRoleMode}
                className="px-3 py-1 rounded-lg text-[11px] font-bold bg-amber-500 text-slate-950 hover:bg-amber-400 transition"
              >
                {isSnapshotView ? 'Buka Editor Lokal' : 'Masuk Mode Admin'}
              </button>
            </div>
          )}

          {/* TAB BERANDA */}
          {activeTab === 'beranda' && (
            <div className="space-y-6">
              {showOnboarding && !isPublicMode && (
                <div className="rounded-2xl p-4 bg-gradient-to-r from-teal-500/10 via-indigo-500/10 to-purple-500/10 border border-teal-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-sm flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-teal-500" /> Selamat Datang di JadwalPro v{APP_VERSION}!
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                      Alur cepat: <b>1. Isi Data Guru & Ruangan</b> → <b>2. Generate Anti-Bentrok</b> → <b>3. Ekspor Excel / Share Link</b>.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      onClick={() => setShowSpotlightTour(true)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-900 border border-teal-500/40 text-teal-600 dark:text-teal-300 hover:bg-teal-500/10 transition"
                    >
                      <Compass className="w-3.5 h-3.5" /> Tur Interaktif
                    </button>
                    <button
                      onClick={() => {
                        setShowOnboarding(false);
                        localStorage.setItem('jp_onboarded', 'true');
                      }}
                      className={`px-4 py-2 rounded-xl text-xs font-bold text-white ${accent.btn}`}
                    >
                      Mengerti, Mulai
                    </button>
                  </div>
                </div>
              )}

              {/* 1, 2, 3: Linear Magic Border + Gradient Text + Hero Banner Typing Effect */}
              <div className="magic-border-card">
                <div className="magic-border-inner hero-dark-banner p-6 md:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30">
                        <Sparkles className="w-3.5 h-3.5" /> {school.principal} • NIP {school.nip}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-1 rounded-full bg-slate-800/80 text-slate-200 border border-slate-700">
                        <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
                        {isOnline ? <Wifi className="w-3 h-3 text-emerald-400" /> : <WifiOff className="w-3 h-3 text-amber-400" />}
                        {isOnline ? 'Live Ready' : 'Mode Offline PWA'}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => setActiveTab('jadwal')}
                        data-tour="hero-cta"
                        data-tip-title="Buka Jadwal Pelajaran"
                        data-tip-cat="Aksi Cepat"
                        data-tip-desc="Lihat, generate, ekspor Excel, atau bagikan link publik jadwal pelajaran."
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-bold text-white ${accent.btn}`}
                      >
                        {isPublicMode ? 'Lihat Jadwal' : 'Susun Jadwal'}
                      </button>
                      <button
                        onClick={() => setShowPeriodManager(true)}
                        data-tip-title="Manajer Lintas Semester & Tahun Pelajaran"
                        data-tip-cat="Periode"
                        data-tip-desc="Pindah atau duplikasi data antar Semester Ganjil/Genap dan Tahun Pelajaran."
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-sky-500/20 hover:bg-sky-500/30 text-sky-200 border border-sky-400/30 transition"
                      >
                        <CalendarRange className="w-3.5 h-3.5" /> {schoolYear} ({semester})
                      </button>
                      <button
                        onClick={() => setShowSpotlightTour(true)}
                        data-tip-title="Mulai Tur Panduan Interaktif"
                        data-tip-cat="Panduan"
                        data-tip-desc="Sorot elemen penting antarmuka JadwalPro langkah demi langkah."
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 text-slate-100 border border-white/15 transition"
                      >
                        <Compass className="w-3.5 h-3.5" /> Tur
                      </button>
                      <button
                        onClick={() => setActiveTab('guide')}
                        data-tip-title="Buka Panduan Lengkap"
                        data-tip-cat="Petunjuk"
                        data-tip-desc="Pelajari fitur anti-bentrok ruangan, ekspor Excel, dan tautan publik."
                        className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 text-slate-100 border border-white/15 transition"
                      >
                        Petunjuk
                      </button>
                    </div>
                  </div>
                  <h2 className="gradient-hero-text mb-2">JadwalPro Anti-Bentrok</h2>
                  <p className="text-sm md:text-base text-slate-300 min-h-[26px]">
                    {typedText}
                    <span className="typing-caret" />
                  </p>
                  <p className="text-xs text-slate-400 mt-2">{school.address}</p>
                </div>
              </div>

              {/* Sekarang Mengajar Siapa? (Live KBM + Bel Sekolah Otomatis) */}
              <LiveNowCard
                activeDays={activeDays}
                fridayMaxPeriod={fridayMaxPeriod}
                periodTimes={periodTimes}
                breakAfter={breakAfter}
                schedules={schedules}
                teachers={teachers}
                classes={classes}
                bellEnabled={bellEnabled}
                onToggleBell={() => {
                  setBellEnabled((b) => {
                    const next = !b;
                    showToast(`Bel Sekolah Otomatis: ${next ? 'Aktif' : 'Nonaktif'}`, 'info');
                    return next;
                  });
                }}
                ttsEnabled={ttsEnabled}
                onToggleTts={() => {
                  setTtsEnabled((t) => {
                    const next = !t;
                    showToast(`Suara Pengumuman TTS: ${next ? 'Aktif' : 'Nonaktif'}`, 'info');
                    return next;
                  });
                }}
                onTestBell={() => {
                  const testMsg = (bellConfig.lessonText || 'Uji coba bel dan pengumuman.').replace(
                    /\{jam\}/gi,
                    '1'
                  );
                  playSchoolBell('lesson', ttsEnabled ? testMsg : '', bellConfig.customAudioUrl);
                  showToast('Memutar nada bel & suara pengumuman...', 'info');
                }}
                accent={accent}
              />

              {/* Statistik Bento KPI + Sparklines + Preset Tema & Kartu Ringkasan PNG */}
              <div data-tour="stats" className="space-y-3">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <BentoStatCard
                    label="Total Rombel"
                    value={classes.length}
                    subLabel={`Periode ${schoolYear} (${semester})`}
                    colorClass={accent.text}
                    strokeHex="#14b8a6"
                    sparkPoints={[12, 16, 18, 20, 22, classes.length]}
                  />
                  <BentoStatCard
                    label="Total Guru"
                    value={teachers.length}
                    subLabel={`Kelengkapan Jadwal ${completionPct}%`}
                    colorClass="text-indigo-500"
                    strokeHex="#818cf8"
                    sparkPoints={[18, 24, 28, 32, 36, Math.max(10, teachers.length)]}
                    progressPct={completionPct}
                  />
                  <BentoStatCard
                    label={roomConflicts > 0 ? `Bentrok (G:${teacherConflicts} R:${roomConflicts})` : 'Status Bentrok'}
                    value={conflictCount}
                    subLabel={conflictCount === 0 ? 'Aman 0 Bentrok Guru & Ruang' : 'Klik Jadwal untuk periksa'}
                    colorClass={conflictCount > 0 ? 'text-rose-500' : 'text-emerald-500'}
                    strokeHex={conflictCount > 0 ? '#f43f5e' : '#10b981'}
                    sparkPoints={conflictCount === 0 ? [8, 5, 3, 1, 0, 0] : [2, 4, 3, 5, conflictCount]}
                  />
                  <BentoStatCard
                    label="Agenda Aktif"
                    value={agendas.length}
                    subLabel={`${unreadAgendas.length} belum dibaca`}
                    colorClass="text-amber-500"
                    strokeHex="#f59e0b"
                    sparkPoints={[1, 2, 1, 3, 2, Math.max(1, agendas.length)]}
                  />
                </div>

                {/* Preset Tema Instan & Kartu Ringkasan PNG */}
                <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-white/80 dark:bg-slate-900/75 backdrop-blur-md border border-slate-200 dark:border-slate-800">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 mr-1">
                      <Palette className="w-3.5 h-3.5" /> Preset Tema:
                    </span>
                    {Object.entries(THEME_PRESETS).map(([pk, pv]) => (
                      <button
                        key={pk}
                        onClick={() => handleSelectThemePreset(pk)}
                        data-tip-title={`Preset Tema: ${pv.name}`}
                        data-tip-cat="Tema Instan"
                        data-tip-desc={pv.desc}
                        className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border transition ${
                          themePreset === pk
                            ? `${accent.pill}`
                            : 'bg-slate-100 dark:bg-slate-800 border-transparent text-slate-600 dark:text-slate-300 hover:border-teal-500/40'
                        }`}
                      >
                        {pv.name}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={handleDownloadSummaryCard}
                    data-tip-title="Unduh / Bagikan Kartu Ringkasan (PNG)"
                    data-tip-cat="Publikasi"
                    data-tip-desc="Membuat kartu visual ringkasan jadwal beresolusi tinggi (PNG) siap bagikan ke grup WA."
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold text-white ${accent.btn}`}
                  >
                    <ImageIcon className="w-3.5 h-3.5" /> Kartu Ringkasan PNG
                  </button>
                </div>
              </div>

              {/* 8: Calendar Grid 1 Bulan Interaktif + Agenda/Pengumuman TEPAT di bawah kartu statistik */}
              <div data-tour="calendar">
                <CalendarAgendaCard
                  calDate={calDate}
                  setCalDate={setCalDate}
                  selectedDateStr={selectedDateStr}
                  setSelectedDateStr={setSelectedDateStr}
                  agendas={agendas}
                  readAgendaIds={readAgendaIds}
                  onAddAgenda={handleAddAgenda}
                  onDeleteAgenda={handleDeleteAgenda}
                  onMarkAllRead={handleMarkAllAgendasRead}
                  accent={accent}
                  compact
                  readOnly={isPublicMode}
                />
              </div>

              {/* 5: Font Family Mix (Editorial 2 Kolom) */}
              <div className="rounded-2xl p-5 md:p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 grid md:grid-cols-[1.25fr_1fr] gap-5 items-center">
                <div className="space-y-3">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-9 h-9 rounded-full bg-gradient-to-br ${accent.grad} flex items-center justify-center text-white font-black text-xs`}
                    >
                      {getInitials(school.principal)}
                    </div>
                    <span className="text-[11px] font-bold uppercase tracking-widest text-teal-600 dark:text-teal-400">
                      Arsitektur Jadwal Sekolah Terpadu
                    </span>
                  </div>
                  <h3 className="font-editorial-serif text-2xl md:text-3xl font-bold leading-snug">
                    Presisi Kurikulum Tanpa Bentrok Guru & Ruangan Khusus.
                  </h3>
                  <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Dilengkapi kontrol bobot maksimal JP per hari, anti-bentrok Lab IPA/TIK/Lapangan PJOK, ekspor Excel multi-sheet (`.xlsx`), serta tautan publik berkode QR untuk guru dan wali murid.
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      onClick={() => setDarkMode((d) => !d)}
                      data-tip-title="Sakelar Tema Gelap/Terang"
                      data-tip-cat="Tampilan"
                      data-tip-desc="Ganti tampilan antara Mode Malam dan Mode Siang dari ringkasan beranda."
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
                    >
                      {darkMode ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-indigo-500" />}
                      {darkMode ? 'Mode Terang' : 'Mode Gelap'}
                    </button>
                    <button
                      onClick={() => setShowShareModal(true)}
                      data-tip-title="Bagikan Link & QR Publik"
                      data-tip-cat="Publikasi"
                      data-tip-desc="Buat link publik per kelas/guru atau snapshot jadwal siap scan QR."
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-teal-500/10 text-teal-600 dark:text-teal-300 border border-teal-500/30"
                    >
                      <Link2 className="w-3.5 h-3.5" /> Bagikan Link & QR
                    </button>
                  </div>
                </div>

                <div className="font-editorial-mono rounded-2xl p-4 bg-slate-950 text-emerald-300 border border-slate-800 text-[11px] leading-relaxed shadow-inner space-y-1">
                  <div className="flex items-center justify-between text-slate-400 border-b border-slate-800 pb-1.5 mb-2">
                    <span>system.config.json</span>
                    <span className="text-sky-400">v{APP_VERSION}</span>
                  </div>
                  <p><span className="text-slate-500">"sekolah":</span> "{school.name}",</p>
                  <p><span className="text-slate-500">"mode_aktif":</span> "{isPublicMode ? 'PUBLIK (READ-ONLY)' : 'ADMIN'}",</p>
                  <p><span className="text-slate-500">"periode":</span> "{schoolYear} ({semester})",</p>
                  <p><span className="text-slate-500">"rombel_aktif":</span> {classes.length},</p>
                  <p><span className="text-slate-500">"kelengkapan":</span> "{completionPct}% ({filledSlots}/{totalSlots} JP)",</p>
                  <p><span className="text-slate-500">"bentrok_guru_ruang":</span> <span className={conflictCount > 0 ? 'text-rose-400' : 'text-emerald-400'}>{conflictCount}</span>,</p>
                  <p><span className="text-slate-500">"wa_admin":</span> "{adminWaFormatted}"</p>
                </div>
              </div>

              {/* Diagram Distribusi Beban JP Guru */}
              <div className="rounded-2xl p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm flex items-center gap-2">
                    <BarChart3 className={`w-4 h-4 ${accent.text}`} /> Distribusi Beban JP Guru
                  </h3>
                  <span className="text-[11px] text-slate-500">
                    {schoolYear} ({semester})
                  </span>
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  {teachers.slice(0, 6).map((t) => {
                    const actual = teacherJpMap[t.id] || 0;
                    const target = Number(t.maxJp) || 24;
                    const pct = Math.min(100, Math.round((actual / target) * 100));
                    const barColor =
                      actual > target ? 'bg-rose-500' : actual === target ? 'bg-emerald-500' : 'bg-amber-500';
                    return (
                      <div key={t.id} className="space-y-1">
                        <div className="flex justify-between text-[11px] font-semibold">
                          <span className="truncate pr-2">
                            {t.name}{' '}
                            {isSpecialRoom(t.room) && (
                              <span className="text-[10px] text-sky-500">({t.room})</span>
                            )}
                          </span>
                          <span className="shrink-0 text-slate-500">
                            {actual} / {target} JP
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                          <div className={`h-full ${barColor} transition-all duration-500`} style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 9: Infinite Logo Slider */}
              <div className="marquee-wrap py-3 border-y border-slate-200 dark:border-slate-800">
                <div className="marquee-track gap-3 items-center">
                  {[...PARTNER_LINKS, ...PARTNER_LINKS].map((brand, idx) => (
                    <a
                      key={idx}
                      href={safeUrl(brand.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-tip-title={`Mitra: ${brand.name}`}
                      data-tip-cat="Tautan Resmi"
                      data-tip-desc={`Buka situs resmi ${brand.name} di tab baru.`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-teal-500 hover:text-teal-500 transition shadow-xs"
                    >
                      <span>{brand.name}</span>
                      <ExternalLink className="w-3 h-3 opacity-60" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB JADWAL */}
          {activeTab === 'jadwal' && (
            <div className="space-y-4">
              <div className="no-print flex flex-wrap items-center justify-between gap-2 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={schoolYear}
                    onChange={(e) => handleSwitchPeriod(e.target.value, semester, 'carry_master')}
                    data-tip-title="Pilih Tahun Pelajaran"
                    data-tip-cat="Lintas Periode"
                    data-tip-desc="Berpindah antar Tahun Pelajaran tanpa menghapus arsip jadwal periode lain."
                    className="px-2.5 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800"
                  >
                    {schoolYears.map((yr) => (
                      <option key={yr} value={yr}>{yr}</option>
                    ))}
                  </select>
                  <select
                    value={semester}
                    onChange={(e) => handleSwitchPeriod(schoolYear, e.target.value, 'carry_master')}
                    data-tip-title="Pilih Semester"
                    data-tip-cat="Lintas Periode"
                    data-tip-desc="Memisahkan jadwal, rombel, guru, ujian, & piket antara semester Ganjil dan Genap."
                    className="px-2.5 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800"
                  >
                    <option value="Ganjil">Ganjil</option>
                    <option value="Genap">Genap</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => setShowPeriodManager(true)}
                    data-tip-title="Kelola & Salin Lintas Periode"
                    data-tip-cat="Periode"
                    data-tip-desc="Tambah tahun pelajaran baru, transisi ke semester berikutnya, atau lihat arsip semua periode."
                    className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-bold bg-sky-500/15 text-sky-600 dark:text-sky-300 border border-sky-500/30 hover:bg-sky-600 hover:text-white transition"
                  >
                    <CalendarRange className="w-3.5 h-3.5" /> Periode
                  </button>
                  <select
                    value={daysCount}
                    disabled={isPublicMode}
                    onChange={(e) => setDaysCount(Number(e.target.value))}
                    data-tip-title="Hari Belajar Efektif"
                    data-tip-cat="Filter Jadwal"
                    data-tip-desc="Pilih sistem 5 hari sekolah (Senin–Jumat) atau 6 hari (Senin–Sabtu)."
                    className="px-2.5 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 disabled:opacity-70"
                  >
                    <option value={5}>5 Hari</option>
                    <option value={6}>6 Hari</option>
                  </select>
                  <select
                    value={fridayMaxPeriod}
                    disabled={isPublicMode}
                    onChange={(e) => setFridayMaxPeriod(Number(e.target.value))}
                    data-tip-title="Batas Jam Hari Jumat"
                    data-tip-cat="Filter Jadwal"
                    data-tip-desc="Menentukan jumlah jam pelajaran maksimal khusus hari Jumat sebelum pulang awal."
                    className="px-2.5 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 disabled:opacity-70"
                  >
                    {[4, 5, 6, 7, 8].map((n) => (
                      <option key={n} value={n}>Jumat: {n} Jam</option>
                    ))}
                  </select>
                  <select
                    value={viewMode}
                    onChange={(e) => setViewMode(e.target.value)}
                    data-tip-title="Mode Tampilan Jadwal"
                    data-tip-cat="Sub-Tab"
                    data-tip-desc="Beralih antara tampilan Per Kelas, Per Guru, atau Matriks Induk satu hari penuh."
                    className="px-2.5 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800"
                  >
                    <option value="class">Per Kelas</option>
                    <option value="teacher">Per Guru</option>
                    <option value="matrix">Matriks Induk</option>
                  </select>
                  {viewMode === 'class' && (
                    <select
                      value={selectedClass}
                      onChange={(e) => setSelectedClass(e.target.value)}
                      className="px-2.5 py-2 rounded-xl text-xs font-bold bg-teal-500/10 text-teal-600 dark:text-teal-300"
                    >
                      {classes.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  )}
                  {viewMode === 'teacher' && (
                    <>
                      <select
                        value={selectedTeacherId}
                        onChange={(e) => setSelectedTeacherId(e.target.value)}
                        className="px-2.5 py-2 rounded-xl text-xs font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-300"
                      >
                        {teachers.map((t) => (
                          <option key={t.id} value={t.id}>{t.name}</option>
                        ))}
                      </select>
                      <button
                        onClick={() => handleSendTeacherWA(teachers.find((t) => t.id === selectedTeacherId))}
                        data-tip-title="Kirim Jadwal ke WhatsApp Guru"
                        data-tip-cat="WhatsApp"
                        data-tip-desc="Mengirim ringkasan jadwal mingguan guru terpilih langsung via WhatsApp."
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white"
                      >
                        <MessageCircle className="w-3.5 h-3.5" /> Kirim WA
                      </button>
                      <button
                        onClick={() => handleExportTeacherIcs(teachers.find((t) => t.id === selectedTeacherId))}
                        data-tip-title="Ekspor Kalender .ics (Google/Apple)"
                        data-tip-cat="Kalender"
                        data-tip-desc="Unduh jadwal mengajar guru ini ke format .ics untuk pengingat Google/Apple Calendar."
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-sky-600 hover:bg-sky-700 text-white"
                      >
                        <Calendar className="w-3.5 h-3.5" /> Kalender .ics
                      </button>
                    </>
                  )}
                  {viewMode === 'matrix' && (
                    <select
                      value={selectedMatrixDay}
                      onChange={(e) => setSelectedMatrixDay(e.target.value)}
                      className="px-2.5 py-2 rounded-xl text-xs font-bold bg-amber-500/10 text-amber-600 dark:text-amber-300"
                    >
                      {activeDays.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  )}
                </div>

                {!isPublicMode && (
                  <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold">
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={lockUpacara}
                        onChange={(e) => setLockUpacara(e.target.checked)}
                        className="accent-teal-600 rounded"
                      />
                      <Flag className="w-3 h-3 text-rose-500" /> Kunci Upacara (Senin Jam 1)
                    </label>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={lockPramuka}
                        onChange={(e) => setLockPramuka(e.target.checked)}
                        className="accent-teal-600 rounded"
                      />
                      Kunci Pramuka (Sabtu Jam 8)
                    </label>
                  </div>
                )}

                <div className="flex flex-wrap gap-1.5 w-full">
                  {!isPublicMode && (
                    <>
                      <button
                        onClick={handleGenerateSchedule}
                        data-tip-title="Generate Jadwal Otomatis"
                        data-tip-cat="Generator"
                        data-tip-desc="Menyusun jadwal seluruh kelas tanpa bentrok guru, ruangan khusus, dan batas JP/hari."
                        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-white ${accent.btn}`}
                      >
                        <Wand2 className="w-3.5 h-3.5" /> Generate
                      </button>
                      <button
                        onClick={handleOptimizeGaps}
                        data-tip-title="Rapikan Gap Jadwal Otomatis"
                        data-tip-cat="Optimasi"
                        data-tip-desc="Memadatkan jam kosong di tengah kelas & mengurangi jeda tunggu panjang guru tanpa bentrok."
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-violet-600 hover:bg-violet-700 text-white"
                      >
                        <Sparkles className="w-3.5 h-3.5" /> Rapikan Gap
                      </button>
                      <button
                        onClick={handleUndoSchedule}
                        disabled={scheduleHistory.length === 0}
                        data-tip-title="Urungkan Perubahan Jadwal"
                        data-tip-cat="Riwayat"
                        data-tip-desc="Mengembalikan susunan jadwal ke draf sebelumnya (maks. 5 riwayat)."
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 disabled:opacity-40"
                      >
                        <History className="w-3.5 h-3.5" /> Undo ({scheduleHistory.length})
                      </button>
                    </>
                  )}
                  <button
                    onClick={handleExportExcel}
                    data-tip-title="Ekspor Excel (.xlsx) 3 Sheet"
                    data-tip-cat="Ekspor"
                    data-tip-desc="Mengunduh file Excel berisi Sheet Per Kelas, Matriks Induk, dan Rekap JP Guru."
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" /> Excel (.xlsx)
                  </button>
                  <button
                    onClick={() => setShowShareModal(true)}
                    data-tip-title="Bagikan Link Publik & QR"
                    data-tip-cat="Publikasi"
                    data-tip-desc="Salin tautan langsung per kelas/guru atau snapshot jadwal lengkap dengan QR Code."
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-sky-600 hover:bg-sky-700 text-white"
                  >
                    <Link2 className="w-3.5 h-3.5" /> Link Publik & QR
                  </button>
                  <button
                    onClick={() => setShowBroadcastWaModal(true)}
                    data-tip-title="Broadcast WA ke Semua Guru"
                    data-tip-cat="WhatsApp"
                    data-tip-desc="Membuka daftar pengiriman jadwal massal per guru lengkap dengan status terkirim."
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white"
                  >
                    <Send className="w-3.5 h-3.5" /> Broadcast WA
                  </button>
                  <button
                    onClick={() => setShowAnalytics((v) => !v)}
                    data-tip-title="Analitik Heatmap & Gap Guru"
                    data-tip-cat="Analitik"
                    data-tip-desc="Tampilkan peta kepadatan jadwal serta deteksi jam kosong di tengah kelas atau jeda panjang guru."
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                      showAnalytics
                        ? 'bg-orange-600 text-white'
                        : 'bg-orange-500/15 text-orange-600 dark:text-orange-300 border border-orange-500/30 hover:bg-orange-600 hover:text-white'
                    }`}
                  >
                    <BarChart3 className="w-3.5 h-3.5" /> Analitik
                  </button>
                  <button
                    onClick={() => setShowShiftEkskul((v) => !v)}
                    data-tip-title="Multi-Shift & Ekskul Sore"
                    data-tip-cat="Jadwal"
                    data-tip-desc="Atur shift Pagi/Siang per jenjang kelas dan jadwal ekstrakurikuler sore sekolah."
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                      showShiftEkskul
                        ? 'bg-amber-600 text-white'
                        : 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-500/30 hover:bg-amber-600 hover:text-white'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Shift & Ekskul
                  </button>
                  <button
                    onClick={() => setKioskMode((k) => !k)}
                    data-tip-title="Mode Kiosk Layar Penuh"
                    data-tip-cat="Tampilan"
                    data-tip-desc="Menyembunyikan header & dock bar untuk tampilan TV informasi di ruang guru."
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-700 hover:bg-slate-800 text-white"
                  >
                    {kioskMode ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                    {kioskMode ? 'Keluar Kiosk' : 'Kiosk'}
                  </button>
                  {!isPublicMode && (
                    <button
                      onClick={() => setShowCopyPeriodModal(true)}
                      data-tip-title="Salin dari Periode Lain"
                      data-tip-cat="Periode"
                      data-tip-desc="Menyalin draf jadwal dari tahun pelajaran atau semester sebelumnya."
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-amber-600 hover:bg-amber-700 text-white"
                    >
                      <Copy className="w-3.5 h-3.5" /> Salin Periode
                    </button>
                  )}
                  <button
                    onClick={handleCopyWA}
                    data-tip-title="Salin Teks Jadwal (WA)"
                    data-tip-cat="Ekspor"
                    data-tip-desc="Menyalin format teks rapi jadwal kelas/guru aktif ke clipboard."
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-teal-600 hover:bg-teal-700 text-white"
                  >
                    <Share2 className="w-3.5 h-3.5" /> Salin WA
                  </button>
                  <button
                    onClick={() => {
                      setPrintAllMode(false);
                      setPrintDoorSignMode('');
                      setPrintTeacherCardTarget('');
                      setTimeout(() => window.print(), 100);
                    }}
                    data-tip-title="Cetak Jadwal Aktif"
                    data-tip-cat="Cetak / PDF"
                    data-tip-desc="Mencetak jadwal tampilan aktif lengkap dengan kop sekolah & tanda tangan Kepala Sekolah."
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white"
                  >
                    <Printer className="w-3.5 h-3.5" /> Cetak
                  </button>
                  <button
                    onClick={() => {
                      setPrintTeacherCardTarget('');
                      setPrintAllMode(false);
                      setPrintDoorSignMode(viewMode === 'class' ? selectedClass : 'ALL');
                      setTimeout(() => window.print(), 150);
                    }}
                    data-tip-title="Cetak Tempel Pintu Kelas (A4 Landscape)"
                    data-tip-cat="Cetak / PDF"
                    data-tip-desc="Mencetak poster jadwal kelas A4 Landscape ukuran besar lengkap dengan QR Code untuk ditempel di pintu kelas."
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-fuchsia-600 hover:bg-fuchsia-700 text-white"
                  >
                    <Printer className="w-3.5 h-3.5" /> Pintu Kelas (A4)
                  </button>
                    <button
                      onClick={() => {
                        setPrintTeacherCardTarget('');
                        setPrintDoorSignMode('');
                        setPrintAllMode(true);
                        setTimeout(() => window.print(), 150);
                      }}
                      data-tip-title="Cetak Semua Rombel"
                      data-tip-cat="Cetak / PDF"
                      data-tip-desc="Menyiapkan seluruh halaman jadwal kelas untuk dicetak atau disimpan menjadi PDF sekaligus."
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-purple-600 hover:bg-purple-700 text-white"
                    >
                      <Printer className="w-3.5 h-3.5" /> Cetak Semua Kelas
                    </button>
                    <button
                      onClick={() =>
                        handleOpenPrintTeacherCard(
                          viewMode === 'teacher' && selectedTeacherId ? selectedTeacherId : 'ALL'
                        )
                      }
                      data-tip-title="Cetak Kartu Mengajar Guru"
                      data-tip-cat="Cetak / PDF"
                      data-tip-desc="Mencetak kartu jadwal personal guru lengkap dengan QR Code tautan pribadi & tanda tangan Kepala Sekolah."
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-cyan-600 hover:bg-cyan-700 text-white"
                    >
                      <IdCard className="w-3.5 h-3.5" />{' '}
                      {viewMode === 'teacher' ? 'Cetak Kartu Guru' : 'Cetak Semua Kartu Guru'}
                    </button>
                  {!isPublicMode && (
                    <button
                      onClick={handleResetSchedules}
                      data-tip-title="Reset Jadwal Periode Ini"
                      data-tip-cat="Bahaya"
                      data-tip-desc="Mengosongkan seluruh slot jadwal periode aktif (dapat di-Undo)."
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Reset
                    </button>
                  )}
                </div>
              </div>

              {/* Kelengkapan */}
              <div className="no-print p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span>Kelengkapan Jadwal ({schoolYear} - {semester})</span>
                  <span className={`${accent.text} font-bold`}>
                    {completionPct}% ({filledSlots} / {totalSlots} slot terisi)
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full bg-gradient-to-r ${accent.grad} transition-all duration-500`}
                    style={{ width: `${completionPct}%` }}
                  />
                </div>
              </div>

              {/* Deteksi Guru Kosong */}
              <div className="no-print p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-xs font-bold flex items-center gap-1.5">
                    <Users className={`w-3.5 h-3.5 ${accent.text}`} /> Deteksi Guru Kosong Real-Time
                  </h4>
                  <div className="flex items-center gap-1.5">
                    <select
                      value={freeCheckDay}
                      onChange={(e) => setFreeCheckDay(e.target.value)}
                      className="px-2 py-1 rounded-lg text-[11px] font-bold bg-slate-100 dark:bg-slate-800"
                    >
                      {activeDays.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                    <select
                      value={freeCheckPeriod}
                      onChange={(e) => setFreeCheckPeriod(Number(e.target.value))}
                      className="px-2 py-1 rounded-lg text-[11px] font-bold bg-slate-100 dark:bg-slate-800"
                    >
                      {PERIODS.map((p) => (
                        <option key={p} value={p}>Jam {p}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {freeTeachers.length === 0 ? (
                    <span className="text-[11px] text-slate-400">Semua guru sedang mengajar / izin di jam ini.</span>
                  ) : (
                    freeTeachers.map((t) => (
                      <button
                        key={t.id}
                        onClick={() => handleSendTeacherWA(t)}
                        data-tip-title={`Hubungi ${t.name}`}
                        data-tip-cat="Guru Kosong"
                        data-tip-desc="Klik untuk menghubungi guru yang sedang kosong via WhatsApp (mis. tugas piket/pengganti)."
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30 hover:bg-emerald-600 hover:text-white transition"
                      >
                        <MessageCircle className="w-3 h-3" /> {t.name} ({t.code})
                      </button>
                    ))
                  )}
                </div>
              </div>

              {/* Analitik Heatmap Kepadatan & Deteksi Gap */}
              {showAnalytics && (
                <ScheduleAnalyticsPanel
                  activeDays={activeDays}
                  fridayMaxPeriod={fridayMaxPeriod}
                  classes={classes}
                  teachers={teachers}
                  schedules={schedules}
                  accent={accent}
                />
              )}

              {/* Multi-Shift Pagi/Siang & Ekstrakurikuler Sore */}
              {showShiftEkskul && (
                <EkskulAndShiftPanel
                  activeDays={activeDays}
                  classes={classes}
                  shiftConfig={shiftConfig}
                  setShiftConfig={setShiftConfig}
                  ekskulList={ekskulList}
                  setEkskulList={setEkskulList}
                  isPublicMode={isPublicMode}
                  accent={accent}
                  showToast={showToast}
                />
              )}

              {/* Tabel Jadwal */}
              {!printAllMode && !printTeacherCardTarget && !printDoorSignMode && (
                <div className="overflow-x-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3">
                  <div className="hidden print:block">
                    {renderLetterhead(
                      viewMode === 'class'
                        ? `Jadwal Pelajaran Kelas ${selectedClass}`
                        : viewMode === 'teacher'
                        ? `Jadwal Mengajar — ${teachers.find((t) => t.id === selectedTeacherId)?.name || ''}`
                        : `Matriks Induk — Hari ${selectedMatrixDay}`
                    )}
                  </div>
                  {viewMode !== 'matrix' ? (
                    <table className="w-full text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-100 dark:bg-slate-800/80">
                          <th className="p-2 border border-slate-200 dark:border-slate-700 w-28">Jam / Waktu</th>
                          {activeDays.map((day) => (
                            <th key={day} className="p-2 border border-slate-200 dark:border-slate-700 min-w-[115px]">
                              {day}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {PERIODS.map((period) => {
                          const isSiangClass =
                            viewMode === 'class' &&
                            shiftConfig.enabled &&
                            (shiftConfig.siangPrefixes || []).includes(selectedClass.split('-')[0]);
                          const activeTimesMap = isSiangClass
                            ? buildScheduleTimes({
                                startTime: shiftConfig.siangStartTime || '12:30',
                                jpDuration: Number(shiftConfig.siangJpDuration) || 35,
                                break1After: 3,
                                break1Duration: 15,
                                break2After: 0,
                                break2Duration: 0,
                              }).times
                            : periodTimes;
                          return (
                          <React.Fragment key={period}>
                            <tr>
                              <td className="p-2 border border-slate-200 dark:border-slate-700 text-center bg-slate-50 dark:bg-slate-900/50">
                                <div className="font-bold">
                                  Jam {period}
                                  {isSiangClass && (
                                    <span className="ml-1 text-[9px] text-amber-500">Siang</span>
                                  )}
                                </div>
                                <div className="text-[10px] text-slate-500">{activeTimesMap[period] || ''}</div>
                              </td>
                              {activeDays.map((day) => {
                                const slot = schedules.find(
                                  (s) =>
                                    s.day === day &&
                                    s.period === period &&
                                    (viewMode === 'class'
                                      ? s.className === selectedClass
                                      : s.teacherId === selectedTeacherId)
                                );
                                const teacher =
                                  slot && !slot.isFixedEvent
                                    ? teachers.find((t) => t.id === slot.teacherId)
                                    : null;
                                const isFridayBlocked = day === 'Jumat' && period > fridayMaxPeriod;
                                const dragStatus =
                                  !isPublicMode && viewMode === 'class' && draggedSlot
                                    ? getDragTargetStatus(day, period, selectedClass)
                                    : null;
                                return (
                                  <td
                                    key={day}
                                    onDragOver={(e) => {
                                      if (!isPublicMode && viewMode === 'class' && !isFridayBlocked) e.preventDefault();
                                    }}
                                    onDrop={() => {
                                      if (!isPublicMode && viewMode === 'class' && !isFridayBlocked) {
                                        handleDropSlot(day, period, selectedClass);
                                      }
                                    }}
                                    onClick={() => {
                                      if (!isPublicMode && viewMode === 'class' && !isFridayBlocked) {
                                        setSlotModal({
                                          day,
                                          period,
                                          className: selectedClass,
                                          currentTeacherId: slot?.teacherId || '',
                                        });
                                      }
                                    }}
                                    className={`p-1.5 border border-slate-200 dark:border-slate-700 align-top transition-colors ${
                                      isFridayBlocked
                                        ? 'bg-slate-100/70 dark:bg-slate-800/40 text-center text-[10px] text-slate-400'
                                        : dragStatus === 'conflict'
                                        ? 'bg-rose-500/15 ring-2 ring-inset ring-rose-500 cursor-not-allowed'
                                        : dragStatus === 'safe'
                                        ? 'bg-emerald-500/10 ring-2 ring-inset ring-emerald-500/70 cursor-copy'
                                        : !isPublicMode && viewMode === 'class'
                                        ? 'cursor-pointer hover:bg-teal-500/5'
                                        : ''
                                    }`}
                                  >
                                    {isFridayBlocked ? (
                                      <div className="h-10 flex items-center justify-center">Pulang Awal</div>
                                    ) : slot ? (
                                      <div
                                        draggable={!isPublicMode && viewMode === 'class' && !slot.locked}
                                        onDragStart={() => setDraggedSlot({ day, period, className: selectedClass })}
                                        onDragEnd={() => setDraggedSlot(null)}
                                        className={`p-2 rounded-lg text-[11px] flex items-start justify-between gap-1 ${
                                          slot.isFixedEvent
                                            ? 'bg-purple-500/15 border border-purple-500/40'
                                            : slot.locked
                                            ? 'bg-amber-500/15 border border-amber-500/40'
                                            : `bg-teal-500/10 border border-teal-500/30 ${
                                                !isPublicMode && viewMode === 'class' ? 'cursor-grab active:cursor-grabbing' : ''
                                              }`
                                        }`}
                                      >
                                        <div className="min-w-0">
                                          <p className="font-bold leading-tight truncate">
                                            {slot.isFixedEvent
                                              ? slot.eventLabel
                                              : viewMode === 'class'
                                              ? teacher?.subject || '-'
                                              : slot.className}
                                          </p>
                                          <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                                            {slot.isFixedEvent
                                              ? slot.eventCode || 'TETAP'
                                              : viewMode === 'class'
                                              ? teacher?.code || '-'
                                              : teacher?.subject || '-'}
                                          </p>
                                          {!slot.isFixedEvent && teacher && isSpecialRoom(teacher.room) && (
                                            <span className="inline-block mt-0.5 px-1.5 py-0.2 rounded text-[9px] font-bold bg-sky-500/15 text-sky-600 dark:text-sky-300">
                                              {teacher.room}
                                            </span>
                                          )}
                                        </div>
                                        {!isPublicMode && (
                                          <button
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              handleToggleLockSlot(day, period, slot.className);
                                            }}
                                            className="text-slate-400 hover:text-amber-500 shrink-0"
                                          >
                                            {slot.locked ? (
                                              <Lock className="w-3 h-3 text-amber-500" />
                                            ) : (
                                              <Unlock className="w-3 h-3" />
                                            )}
                                          </button>
                                        )}
                                      </div>
                                    ) : (
                                      <div className="h-10 flex items-center justify-center text-[10px] text-slate-400">
                                        {!isPublicMode && viewMode === 'class' ? '+ Isi' : '-'}
                                      </div>
                                    )}
                                  </td>
                                );
                              })}
                            </tr>
                            {breakAfter[period] && (
                              <tr>
                                <td
                                  colSpan={activeDays.length + 1}
                                  className="p-1.5 text-center text-[10px] font-bold bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-slate-200 dark:border-slate-700"
                                >
                                  {breakAfter[period]}
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                          );
                        })}
                      </tbody>
                    </table>
                  ) : (
                    <table className="w-full text-[11px] border-collapse">
                      <thead>
                        <tr className="bg-slate-100 dark:bg-slate-800">
                          <th className="p-2 border border-slate-200 dark:border-slate-700">Kelas</th>
                          {PERIODS.map((p) => (
                            <th key={p} className="p-2 border border-slate-200 dark:border-slate-700">Jam {p}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {classes.map((cls) => (
                          <tr key={cls}>
                            <td className="p-1.5 border border-slate-200 dark:border-slate-700 font-bold text-center">
                              {cls}
                            </td>
                            {PERIODS.map((p) => {
                              const sl = schedules.find(
                                (s) => s.day === selectedMatrixDay && s.period === p && s.className === cls
                              );
                              const tc =
                                sl && !sl.isFixedEvent ? teachers.find((t) => t.id === sl.teacherId) : null;
                              return (
                                <td
                                  key={p}
                                  onClick={() => {
                                    if (!isPublicMode) {
                                      setSlotModal({
                                        day: selectedMatrixDay,
                                        period: p,
                                        className: cls,
                                        currentTeacherId: sl?.teacherId || '',
                                      });
                                    }
                                  }}
                                  className={`p-1.5 border border-slate-200 dark:border-slate-700 text-center ${
                                    !isPublicMode ? 'cursor-pointer hover:bg-teal-500/10' : ''
                                  }`}
                                >
                                  {sl?.isFixedEvent ? sl.eventCode : tc ? tc.code : '-'}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                  <div className="hidden print:block">{renderSignatureBlock()}</div>
                </div>
              )}

              {/* Cetak Kartu Mengajar Personal per Guru */}
              {printTeacherCardTarget && (
                <div className="space-y-8">
                  <div className="no-print flex justify-between items-center p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <span className="text-xs font-bold">
                      Pratinjau Kartu Mengajar Personal Guru ({printTeacherCardTarget === 'ALL' ? `${teachers.length} Guru` : '1 Guru'})
                    </span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 text-white"
                      >
                        <Printer className="w-3.5 h-3.5" /> Cetak Sekarang
                      </button>
                      <button
                        onClick={() => setPrintTeacherCardTarget('')}
                        className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-200 dark:bg-slate-800"
                      >
                        Tutup Pratinjau
                      </button>
                    </div>
                  </div>

                  {(printTeacherCardTarget === 'ALL'
                    ? teachers
                    : teachers.filter((t) => t.id === printTeacherCardTarget)
                  ).map((tc) => {
                    const tcTotalJp = teacherJpMap[tc.id] || 0;
                    const teacherPublicUrl =
                      typeof window !== 'undefined'
                        ? `${window.location.origin}/?guru=${encodeURIComponent(tc.code || tc.id)}&mode=publik`
                        : `https://jadwalpro-anti-bentrok.vercel.app/?guru=${encodeURIComponent(tc.code || tc.id)}&mode=publik`;
                    const teacherQr = `https://api.qrserver.com/v1/create-qr-code/?size=110x110&data=${encodeURIComponent(teacherPublicUrl)}`;

                    return (
                      <div
                        key={tc.id}
                        className="print-page p-6 rounded-2xl bg-white text-slate-900 border border-slate-300 space-y-4"
                      >
                        {renderLetterhead('KARTU TUGAS MENGAJAR PERSONAL GURU')}
                        <div className="flex items-center justify-between gap-4 p-3 rounded-xl bg-slate-50 border border-slate-300 text-xs">
                          <div className="grid sm:grid-cols-2 gap-x-6 gap-y-1 flex-1">
                            <p><b>Nama Guru:</b> {tc.name}</p>
                            <p><b>Mata Pelajaran:</b> {tc.subject} ({tc.code})</p>
                            <p><b>Ruangan Khusus:</b> {tc.room || 'Reguler'}</p>
                            <p><b>Total Beban:</b> {tcTotalJp} / {tc.maxJp || 24} JP</p>
                            <p><b>No. WhatsApp:</b> {formatWaDisplay(tc.wa) || '-'}</p>
                            <p><b>Kelas Diampu:</b> {(tc.assignedClasses || []).join(', ') || '-'}</p>
                          </div>
                          <div className="text-center shrink-0">
                            <img src={teacherQr} alt={`QR ${tc.code}`} className="w-20 h-20 border border-slate-300 p-0.5 bg-white mx-auto" />
                            <span className="text-[9px] text-slate-500 block mt-0.5">Scan Jadwal Online</span>
                          </div>
                        </div>

                        <table className="w-full text-[11px] border-collapse">
                          <thead>
                            <tr className="bg-slate-100">
                              <th className="p-1.5 border border-slate-400 w-24">Jam / Waktu</th>
                              {activeDays.map((day) => (
                                <th key={day} className="p-1.5 border border-slate-400">{day}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {PERIODS.map((period) => (
                              <React.Fragment key={period}>
                                <tr>
                                  <td className="p-1.5 border border-slate-400 text-center">
                                    <div className="font-bold">Jam {period}</div>
                                    <div className="text-[9px]">{periodTimes[period] || ''}</div>
                                  </td>
                                  {activeDays.map((day) => {
                                    const sl = schedules.find(
                                      (s) => s.day === day && s.period === period && s.teacherId === tc.id
                                    );
                                    return (
                                      <td key={day} className="p-1.5 border border-slate-400 text-center">
                                        {sl ? (
                                          <>
                                            <div className="font-bold">{sl.className}</div>
                                            <div className="text-[9px]">{tc.room && tc.room !== 'Reguler' ? tc.room : tc.subject}</div>
                                          </>
                                        ) : (
                                          '-'
                                        )}
                                      </td>
                                    );
                                  })}
                                </tr>
                                {breakAfter[period] && (
                                  <tr>
                                    <td
                                      colSpan={activeDays.length + 1}
                                      className="p-1 text-center text-[10px] font-bold bg-slate-200 text-slate-700 border border-slate-400"
                                    >
                                      {breakAfter[period]}
                                    </td>
                                  </tr>
                                )}
                              </React.Fragment>
                            ))}
                          </tbody>
                        </table>
                        {renderSignatureBlock()}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Cetak Semua Kelas */}
              {printAllMode && (
                <div className="space-y-8">
                  <div className="no-print flex justify-end">
                    <button
                      onClick={() => setPrintAllMode(false)}
                      className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-200 dark:bg-slate-800"
                    >
                      Tutup Mode Cetak Semua
                    </button>
                  </div>
                  {classes.map((cls) => (
                    <div
                      key={cls}
                      className="print-page p-6 rounded-2xl bg-white text-slate-900 border border-slate-300 space-y-4"
                    >
                      {renderLetterhead(`JADWAL PELAJARAN KELAS ${cls}`)}
                      <table className="w-full text-[11px] border-collapse">
                        <thead>
                          <tr className="bg-slate-100">
                            <th className="p-1.5 border border-slate-400 w-24">Jam / Waktu</th>
                            {activeDays.map((day) => (
                              <th key={day} className="p-1.5 border border-slate-400">{day}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {PERIODS.map((period) => (
                            <React.Fragment key={period}>
                              <tr>
                                <td className="p-1.5 border border-slate-400 text-center">
                                  <div className="font-bold">Jam {period}</div>
                                  <div className="text-[9px]">{periodTimes[period] || ''}</div>
                                </td>
                                {activeDays.map((day) => {
                                  const sl = schedules.find(
                                    (s) => s.day === day && s.period === period && s.className === cls
                                  );
                                  const tc =
                                    sl && !sl.isFixedEvent ? teachers.find((t) => t.id === sl.teacherId) : null;
                                  return (
                                    <td key={day} className="p-1.5 border border-slate-400 text-center">
                                      {sl?.isFixedEvent ? (
                                        <>
                                          <div className="font-bold">{sl.eventLabel}</div>
                                          <div className="text-[9px]">{sl.eventCode}</div>
                                        </>
                                      ) : tc ? (
                                        <>
                                          <div className="font-bold">{tc.subject}</div>
                                          <div className="text-[9px]">
                                            {tc.code}
                                            {isSpecialRoom(tc.room) ? ` • ${tc.room}` : ''}
                                          </div>
                                        </>
                                      ) : (
                                        '-'
                                      )}
                                    </td>
                                  );
                                })}
                              </tr>
                              {breakAfter[period] && (
                                <tr>
                                  <td
                                    colSpan={activeDays.length + 1}
                                    className="p-1 text-center text-[10px] font-bold bg-slate-200 text-slate-700 border border-slate-400"
                                  >
                                    {breakAfter[period]}
                                  </td>
                                </tr>
                              )}
                            </React.Fragment>
                          ))}
                        </tbody>
                      </table>
                      {renderSignatureBlock()}
                    </div>
                  ))}
                </div>
              )}

              {/* Cetak Tempel Pintu Kelas (A4 Landscape Besar) */}
              {printDoorSignMode && (
                <div className="space-y-8">
                  <div className="no-print flex flex-wrap justify-between items-center gap-2 p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <span className="text-xs font-bold">
                      Pratinjau Jadwal Pintu Kelas A4 Landscape ({printDoorSignMode === 'ALL' ? `${classes.length} Kelas` : `Kelas ${printDoorSignMode}`})
                    </span>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => setPrintDoorSignMode((m) => (m === 'ALL' ? selectedClass : 'ALL'))}
                        className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-200 dark:bg-slate-800"
                      >
                        {printDoorSignMode === 'ALL' ? `Hanya ${selectedClass}` : 'Semua 24 Kelas'}
                      </button>
                      <button
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-fuchsia-600 text-white"
                      >
                        <Printer className="w-3.5 h-3.5" /> Cetak A4 Landscape
                      </button>
                      <button
                        onClick={() => setPrintDoorSignMode('')}
                        className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-200 dark:bg-slate-800"
                      >
                        Tutup Pratinjau
                      </button>
                    </div>
                  </div>
                  {(printDoorSignMode === 'ALL' ? classes : [printDoorSignMode]).map((cls) => {
                    const clsUrl =
                      typeof window !== 'undefined'
                        ? `${window.location.origin}/?kelas=${encodeURIComponent(cls)}&mode=publik`
                        : `https://jadwalpro-anti-bentrok.vercel.app/?kelas=${encodeURIComponent(cls)}&mode=publik`;
                    const clsQr = `https://api.qrserver.com/v1/create-qr-code/?size=110x110&data=${encodeURIComponent(clsUrl)}`;
                    return (
                      <div
                        key={cls}
                        className="print-landscape p-6 rounded-2xl bg-white text-slate-900 border-2 border-slate-800 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex-1">{renderLetterhead(`JADWAL PELAJARAN RESMI — KELAS ${cls}`)}</div>
                          <div className="text-center shrink-0 border border-slate-300 rounded-xl p-1.5 bg-slate-50">
                            <img src={clsQr} alt={`QR ${cls}`} className="w-16 h-16 mx-auto" />
                            <span className="text-[8px] font-bold block mt-0.5">Scan Jadwal {cls}</span>
                          </div>
                        </div>
                        <table className="w-full text-xs border-collapse">
                          <thead>
                            <tr className="bg-slate-900 text-white">
                              <th className="p-2 border border-slate-700 w-28">Jam / Waktu</th>
                              {activeDays.map((day) => (
                                <th key={day} className="p-2 border border-slate-700">{day}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {PERIODS.map((period) => (
                              <React.Fragment key={period}>
                                <tr>
                                  <td className="p-1.5 border border-slate-400 text-center bg-slate-100">
                                    <div className="font-black text-xs">Jam {period}</div>
                                    <div className="text-[9px]">{periodTimes[period] || ''}</div>
                                  </td>
                                  {activeDays.map((day) => {
                                    const sl = schedules.find(
                                      (s) => s.day === day && s.period === period && s.className === cls
                                    );
                                    const tc =
                                      sl && !sl.isFixedEvent ? teachers.find((t) => t.id === sl.teacherId) : null;
                                    return (
                                      <td key={day} className="p-1.5 border border-slate-400 text-center">
                                        {sl?.isFixedEvent ? (
                                          <div className="font-black text-[11px] uppercase">{sl.eventLabel}</div>
                                        ) : tc ? (
                                          <>
                                            <div className="font-black text-xs leading-tight">{tc.subject}</div>
                                            <div className="text-[10px] text-slate-600">{tc.name.split(',')[0]} ({tc.code})</div>
                                          </>
                                        ) : (
                                          '-'
                                        )}
                                      </td>
                                    );
                                  })}
                                </tr>
                                {breakAfter[period] && (
                                  <tr>
                                    <td
                                      colSpan={activeDays.length + 1}
                                      className="p-1 text-center text-[10px] font-bold bg-amber-100 text-slate-800 border border-slate-400"
                                    >
                                      {breakAfter[period]}
                                    </td>
                                  </tr>
                                )}
                              </React.Fragment>
                            ))}
                          </tbody>
                        </table>
                        {renderSignatureBlock()}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB DATA GURU */}
          {activeTab === 'guru' && (
            <div className={`grid ${isPublicMode ? 'grid-cols-1' : 'lg:grid-cols-3'} gap-4`}>
              {!isPublicMode && (
                <form
                  onSubmit={handleSaveTeacher}
                  className="rounded-2xl p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 h-fit"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-11 h-11 rounded-full bg-gradient-to-br ${accent.grad} flex items-center justify-center text-white font-black text-sm`}>
                      {getInitials(teacherForm.name)}
                    </div>
                    <div>
                      <h3 className="font-bold text-sm">
                        {editingTeacherId ? 'Edit Data Guru' : 'Tambah Data Guru'}
                      </h3>
                      <p className="text-[10px] text-slate-500">Avatar inisial real-time</p>
                    </div>
                  </div>

                  <input
                    placeholder="Nama Lengkap & Gelar"
                    value={teacherForm.name}
                    onChange={(e) => setTeacherForm((p) => ({ ...p, name: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl text-xs bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      placeholder="Mata Pelajaran"
                      value={teacherForm.subject}
                      onChange={(e) => setTeacherForm((p) => ({ ...p, subject: e.target.value }))}
                      className="px-3 py-2 rounded-xl text-xs bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                    />
                    <input
                      placeholder="Kode (cth: MTK1)"
                      value={teacherForm.code}
                      onChange={(e) => setTeacherForm((p) => ({ ...p, code: e.target.value }))}
                      className="px-3 py-2 rounded-xl text-xs bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                    />
                  </div>
                  <input
                    placeholder="No. WhatsApp Guru (cth: +6281234567890)"
                    value={teacherForm.wa}
                    onChange={(e) => setTeacherForm((p) => ({ ...p, wa: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl text-xs bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                  />
                  {teacherForm.wa && (() => {
                    const norm = normalizeWa(teacherForm.wa);
                    const valid = norm.length >= 11 && norm.length <= 15;
                    return (
                      <p className={`text-[10px] font-semibold -mt-2 ${valid ? 'text-emerald-500' : 'text-rose-500'}`}>
                        {valid ? `Format baku valid: ${formatWaDisplay(teacherForm.wa)}` : 'Nomor WA kurang tepat (min. 10 digit).'}
                      </p>
                    );
                  })()}

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-500">Target JP / Minggu</label>
                      <input
                        type="number"
                        min={1}
                        max={48}
                        value={teacherForm.maxJp}
                        onChange={(e) => setTeacherForm((p) => ({ ...p, maxJp: e.target.value }))}
                        className="w-full mt-1 px-3 py-2 rounded-xl text-xs bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-500">Maks JP / Hari / Kls</label>
                      <input
                        type="number"
                        min={1}
                        max={8}
                        value={teacherForm.maxPerDay}
                        onChange={(e) => setTeacherForm((p) => ({ ...p, maxPerDay: e.target.value }))}
                        className="w-full mt-1 px-3 py-2 rounded-xl text-xs bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
                      <Building2 className="w-3 h-3" /> Ruangan Khusus (Anti-Bentrok Ruang)
                    </label>
                    <select
                      value={SPECIAL_ROOMS.includes(teacherForm.room) ? teacherForm.room : '__custom__'}
                      onChange={(e) => {
                        if (e.target.value !== '__custom__') {
                          setTeacherForm((p) => ({ ...p, room: e.target.value }));
                        }
                      }}
                      className="w-full mt-1 px-3 py-2 rounded-xl text-xs bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                    >
                      {SPECIAL_ROOMS.map((rm) => (
                        <option key={rm} value={rm}>
                          {rm}
                        </option>
                      ))}
                      <option value="__custom__">Lainnya (ketik di bawah)</option>
                    </select>
                    {!SPECIAL_ROOMS.includes(teacherForm.room) && (
                      <input
                        placeholder="Nama ruangan khusus..."
                        value={teacherForm.room}
                        onChange={(e) => setTeacherForm((p) => ({ ...p, room: e.target.value }))}
                        className="w-full mt-1.5 px-3 py-2 rounded-xl text-xs bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                      />
                    )}
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[11px] font-semibold text-slate-500">Kelas yang Diampu</span>
                      <div className="flex gap-1">
                        <input
                          placeholder="VII-I"
                          value={newClassName}
                          onChange={(e) => setNewClassName(e.target.value)}
                          className="w-16 px-2 py-0.5 rounded-lg text-[10px] bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700"
                        />
                        <button
                          type="button"
                          onClick={handleAddClass}
                          className={`px-2 py-0.5 rounded-lg text-[10px] font-bold text-white ${accent.btn}`}
                        >
                          + Kelas
                        </button>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto">
                      {classes.map((cls) => {
                        const active = teacherForm.assignedClasses.includes(cls);
                        return (
                          <div key={cls} className="inline-flex items-center">
                            <button
                              type="button"
                              onClick={() => toggleFormClass(cls)}
                              className={`pl-2 pr-1.5 py-1 rounded-l-lg text-[11px] font-bold border transition ${
                                active
                                  ? 'bg-indigo-600 text-white border-indigo-600'
                                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                              }`}
                            >
                              {cls}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteClass(cls)}
                              className="px-1.5 py-1 rounded-r-lg text-[11px] font-bold border border-l-0 border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-rose-500 hover:bg-rose-500 hover:text-white"
                            >
                              ×
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <span className="text-[11px] font-semibold text-slate-500 block mb-1">
                      Hari Tidak Bisa Mengajar
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {DAYS_ALL.map((d) => {
                        const active = teacherForm.unavailableDays.includes(d);
                        return (
                          <button
                            key={d}
                            type="button"
                            onClick={() => toggleUnavailableDay(d)}
                            className={`px-2 py-1 rounded-lg text-[10px] font-bold border ${
                              active
                                ? 'bg-rose-600 text-white border-rose-600'
                                : 'border-slate-300 dark:border-slate-700 text-slate-500'
                            }`}
                          >
                            {d}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className={`flex-1 py-2.5 rounded-xl text-xs font-bold text-white ${accent.btn}`}
                    >
                      {editingTeacherId ? 'Simpan Perubahan' : 'Tambah Guru'}
                    </button>
                    {editingTeacherId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingTeacherId(null);
                          setTeacherForm({
                            name: '',
                            subject: '',
                            code: '',
                            wa: '',
                            maxJp: 24,
                            maxPerDay: 2,
                            room: 'Reguler',
                            assignedClasses: [],
                            unavailableDays: [],
                          });
                        }}
                        className="px-3 py-2.5 rounded-xl text-xs font-bold bg-slate-200 dark:bg-slate-700"
                      >
                        Batal
                      </button>
                    )}
                  </div>
                </form>
              )}

              <div className={isPublicMode ? 'space-y-3' : 'lg:col-span-2 space-y-3'}>
                {/* Filter & CSV Toolbar */}
                <div className="flex flex-wrap gap-2">
                  <div className="relative flex-1 min-w-[180px]">
                    <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      placeholder="Cari guru / mapel / kode / ruangan..."
                      value={searchTeacher}
                      onChange={(e) => setSearchTeacher(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                    />
                  </div>
                  <select
                    value={filterSubject}
                    onChange={(e) => setFilterSubject(e.target.value)}
                    data-tip-title="Filter Mata Pelajaran"
                    data-tip-cat="Filter"
                    data-tip-desc="Menyaring daftar guru berdasarkan mata pelajaran tertentu."
                    className="px-3 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                  >
                    {uniqueSubjects.map((subj) => (
                      <option key={subj} value={subj}>
                        {subj === 'ALL' ? 'Semua Mapel' : subj}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => setFilterUnderJp((f) => !f)}
                    data-tip-title="Filter Guru Kurang JP"
                    data-tip-cat="Filter"
                    data-tip-desc="Hanya menampilkan guru yang jam mengajar terjadwalnya masih di bawah target JP."
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border ${
                      filterUnderJp
                        ? 'bg-amber-500 text-white border-amber-500'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <Filter className="w-3.5 h-3.5" /> Kurang JP
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {!isPublicMode && (
                    <>
                      <button
                        onClick={handleLoadSmpPreset}
                        data-tip-title="Muat Simulasi 24 Rombel SMP"
                        data-tip-cat="Template Cepat"
                        data-tip-desc="Mengisi contoh struktur guru mapel Kurikulum Merdeka (VII-A s/d IX-H) untuk uji cepat Generate."
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold bg-teal-500/15 text-teal-600 dark:text-teal-300 border border-teal-500/30 hover:bg-teal-600 hover:text-white transition"
                      >
                        <Sparkles className="w-3.5 h-3.5" /> Simulasi 24 Rombel
                      </button>
                      <button
                        onClick={handleDownloadExcelTemplate}
                        data-tip-title="Unduh Template Excel (.xlsx)"
                        data-tip-cat="Excel"
                        data-tip-desc="Mengunduh template Excel (.xlsx) untuk impor data guru Dapodik / Kurikulum."
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30"
                      >
                        <FileSpreadsheet className="w-3.5 h-3.5" /> Template Excel
                      </button>
                      <label
                        data-tip-title="Import Data Guru (Excel .xlsx)"
                        data-tip-cat="Excel"
                        data-tip-desc="Impor langsung data guru dari file Excel (.xlsx / .xls)."
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold bg-emerald-600 text-white cursor-pointer hover:bg-emerald-700"
                      >
                        <Upload className="w-3.5 h-3.5" /> Import Excel
                        <input type="file" accept=".xlsx,.xls" onChange={handleImportExcel} className="hidden" />
                      </label>
                      <button
                        onClick={handleDownloadCsvTemplate}
                        data-tip-title="Unduh Template CSV"
                        data-tip-cat="CSV"
                        data-tip-desc="Mengunduh contoh format tabel CSV untuk impor massal data guru."
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold bg-slate-200 dark:bg-slate-800"
                      >
                        <Download className="w-3.5 h-3.5" /> Template CSV
                      </button>
                      <label
                        data-tip-title="Import Data Guru (CSV)"
                        data-tip-cat="CSV"
                        data-tip-desc="Memasukkan banyak data guru sekaligus dari berkas CSV."
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold bg-indigo-600 text-white cursor-pointer hover:bg-indigo-700"
                      >
                        <Upload className="w-3.5 h-3.5" /> Import CSV
                        <input type="file" accept=".csv" onChange={handleImportCsv} className="hidden" />
                      </label>
                    </>
                  )}
                  <button
                    onClick={handleExportMonthlyReport}
                    data-tip-title="Laporan Kelebihan JP & Piket (.xlsx)"
                    data-tip-cat="Laporan"
                    data-tip-desc="Mengekspor rekap kelebihan/kekurangan JP tiap guru beserta log piket & inval ke Excel."
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold bg-amber-600 text-white hover:bg-amber-700"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" /> Rekap Kelebihan JP (.xlsx)
                  </button>
                  <button
                    onClick={handleExportRekapJpCsv}
                    data-tip-title="Unduh Rekap JP (CSV)"
                    data-tip-cat="Laporan"
                    data-tip-desc="Mengekspor rekap beban mengajar tiap guru ke file CSV."
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold bg-emerald-600 text-white hover:bg-emerald-700"
                  >
                    <Download className="w-3.5 h-3.5" /> Rekap JP (CSV)
                  </button>
                  <button
                    onClick={() => setShowBroadcastWaModal(true)}
                    data-tip-title="Broadcast WA Semua Guru"
                    data-tip-cat="WhatsApp"
                    data-tip-desc="Kirim jadwal mengajar ke masing-masing guru lewat WhatsApp."
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold bg-emerald-700 text-white hover:bg-emerald-800"
                  >
                    <Send className="w-3.5 h-3.5" /> Broadcast WA
                  </button>
                </div>

                {/* Daftar Kartu Guru */}
                <div className="grid sm:grid-cols-2 gap-3">
                  {filteredTeachers.length === 0 ? (
                    <div className="sm:col-span-2 p-8 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-400">
                      Tidak ada guru yang cocok dengan filter.
                    </div>
                  ) : (
                    filteredTeachers.map((t) => {
                      const actual = teacherJpMap[t.id] || 0;
                      const target = Number(t.maxJp) || 24;
                      const jpColor =
                        actual > target
                          ? 'text-rose-500'
                          : actual === target
                          ? 'text-emerald-500'
                          : 'text-amber-500';
                      return (
                        <div
                          key={t.id}
                          className="rounded-2xl p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col gap-2"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className={`w-10 h-10 shrink-0 rounded-full bg-gradient-to-br ${accent.grad} flex items-center justify-center text-white font-black text-xs`}>
                                {getInitials(t.name)}
                              </div>
                              <div className="min-w-0">
                                <p className="font-bold text-xs truncate">{t.name}</p>
                                <p className="text-[11px] text-slate-500 truncate">
                                  {t.subject} • <b>{t.code}</b>
                                </p>
                              </div>
                            </div>
                            <span className={`text-[11px] font-black shrink-0 ${jpColor}`}>
                              {actual}/{target} JP
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                            <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold">
                              Maks {Number(t.maxPerDay) || 2} JP/hr
                            </span>
                            {isSpecialRoom(t.room) && (
                              <span className="px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-600 dark:text-sky-300 font-bold">
                                {t.room}
                              </span>
                            )}
                            {t.wa && (
                              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                                WA: {formatWaDisplay(t.wa)}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-1 pt-1">
                            <button
                              onClick={() => handleSendTeacherWA(t)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-emerald-600 hover:bg-emerald-700 text-white"
                            >
                              <MessageCircle className="w-3 h-3" /> Kirim WA
                            </button>
                            <button
                              onClick={() => {
                                setActiveTab('jadwal');
                                setViewMode('teacher');
                                setSelectedTeacherId(t.id);
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-sky-500/15 text-sky-600 dark:text-sky-300 hover:bg-sky-600 hover:text-white"
                            >
                              <Eye className="w-3 h-3" /> Lihat Jadwal
                            </button>
                            <button
                              onClick={() => handleOpenPrintTeacherCard(t.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 hover:bg-cyan-600 hover:text-white"
                            >
                              <IdCard className="w-3 h-3" /> Kartu
                            </button>
                            <button
                              onClick={() => handleExportTeacherIcs(t)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-600 hover:text-white"
                            >
                              <Calendar className="w-3 h-3" /> .ics
                            </button>
                            {!isPublicMode && (
                              <>
                                <button
                                  onClick={() => handleEditTeacher(t)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700"
                                >
                                  <Edit3 className="w-3 h-3" /> Edit
                                </button>
                                <button
                                  onClick={() => handleDeleteTeacher(t.id)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-rose-500/15 text-rose-500 hover:bg-rose-600 hover:text-white"
                                >
                                  <Trash2 className="w-3 h-3" /> Hapus
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB PIKET & INVAL */}
          {activeTab === 'piket' && (
            <PiketInvalPanel
              school={school}
              activeDays={activeDays}
              teachers={teachers}
              schedules={schedules}
              periodTimes={periodTimes}
              invalLogs={invalLogs}
              setInvalLogs={setInvalLogs}
              onExportMonthlyReport={handleExportMonthlyReport}
              isPublicMode={isPublicMode}
              accent={accent}
              showToast={showToast}
            />
          )}

          {/* TAB JADWAL UJIAN & PENGAWAS */}
          {activeTab === 'ujian' && (
            <ExamSchedulePanel
              school={school}
              classes={classes}
              teachers={teachers}
              examConfig={examConfig}
              setExamConfig={setExamConfig}
              examAssignments={examAssignments}
              setExamAssignments={setExamAssignments}
              isPublicMode={isPublicMode}
              accent={accent}
              renderLetterhead={renderLetterhead}
              renderSignatureBlock={renderSignatureBlock}
              showToast={showToast}
            />
          )}

          {/* TAB KALENDER */}
          {activeTab === 'kalender' && (
            <CalendarAgendaCard
              calDate={calDate}
              setCalDate={setCalDate}
              selectedDateStr={selectedDateStr}
              setSelectedDateStr={setSelectedDateStr}
              agendas={agendas}
              readAgendaIds={readAgendaIds}
              onAddAgenda={handleAddAgenda}
              onDeleteAgenda={handleDeleteAgenda}
              onMarkAllRead={handleMarkAllAgendasRead}
              accent={accent}
              readOnly={isPublicMode}
            />
          )}

          {/* TAB PETUNJUK / GUIDE */}
          {activeTab === 'guide' && (
            <GuideSection
              appVersion={APP_VERSION}
              buildNumber={BUILD_NUMBER}
              appBuild={APP_BUILD}
              accent={accent}
              onNavigate={(tab) => setActiveTab(tab)}
            />
          )}

          {/* TAB PENGATURAN & KOP SEKOLAH (ADMIN ONLY) */}
          {activeTab === 'deploy' && !isPublicMode && (
            <div className="grid lg:grid-cols-2 gap-4">
              {/* Identitas Sekolah & Kop Dokumen */}
              <div className="rounded-2xl p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                <h3 className="font-bold text-sm flex items-center gap-2">
                  <Settings className={`w-4 h-4 ${accent.text}`} /> Identitas Sekolah & Kop Dokumen
                </h3>
                <div className="space-y-2.5 text-xs">
                  <label className="block space-y-1">
                    <span className="text-[11px] font-semibold text-slate-500">1. Nama Sekolah</span>
                    <input
                      value={school.name}
                      onChange={(e) => setSchool((s) => ({ ...s, name: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[11px] font-semibold text-slate-500">2. Alamat Sekolah</span>
                    <input
                      value={school.address}
                      onChange={(e) => setSchool((s) => ({ ...s, address: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                    />
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <label className="block space-y-1">
                      <span className="text-[11px] font-semibold text-slate-500">3. NPSN</span>
                      <input
                        value={school.npsn}
                        onChange={(e) => setSchool((s) => ({ ...s, npsn: e.target.value }))}
                        className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-[11px] font-semibold text-slate-500">Kontak WA (+628...)</span>
                      <input
                        value={school.waNumber}
                        onChange={(e) => setSchool((s) => ({ ...s, waNumber: e.target.value }))}
                        onBlur={(e) =>
                          e.target.value.trim() &&
                          setSchool((s) => ({ ...s, waNumber: formatWaDisplay(s.waNumber) }))
                        }
                        className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                      />
                    </label>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <label className="block space-y-1">
                      <span className="text-[11px] font-semibold text-slate-500">4. Kepala Sekolah</span>
                      <input
                        value={school.principal}
                        onChange={(e) => setSchool((s) => ({ ...s, principal: e.target.value }))}
                        className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-[11px] font-semibold text-slate-500">NIP Kepala Sekolah</span>
                      <input
                        value={school.nip}
                        onChange={(e) => setSchool((s) => ({ ...s, nip: e.target.value }))}
                        className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                      />
                    </label>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <label className="block space-y-1">
                      <span className="text-[11px] font-semibold text-slate-500">5. Semester Aktif</span>
                      <select
                        value={semester}
                        onChange={(e) => handleSwitchPeriod(schoolYear, e.target.value, 'carry_master')}
                        className="w-full px-3 py-2 rounded-xl font-bold bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                      >
                        <option value="Ganjil">Ganjil</option>
                        <option value="Genap">Genap</option>
                      </select>
                    </label>
                    <label className="block space-y-1">
                      <span className="text-[11px] font-semibold text-slate-500">6. Tahun Pelajaran Aktif</span>
                      <div className="flex gap-1.5">
                        <select
                          value={schoolYear}
                          onChange={(e) => handleSwitchPeriod(e.target.value, semester, 'carry_master')}
                          className="flex-1 px-3 py-2 rounded-xl font-bold bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                        >
                          {schoolYears.map((yr) => (
                            <option key={yr} value={yr}>{yr}</option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => setShowPeriodManager(true)}
                          className={`px-3 py-2 rounded-xl text-[11px] font-bold text-white shrink-0 ${accent.btn}`}
                        >
                          Kelola
                        </button>
                      </div>
                    </label>
                  </div>
                  <label className="block space-y-1">
                    <span className="text-[11px] font-semibold text-slate-500">
                      7. Nomor Surat / SK Pembagian Tugas (Opsional di Kop Cetak)
                    </span>
                    <input
                      placeholder="cth: Lampiran SK Kepala Sekolah No: 800/042/416-101.SMPN1G/2026"
                      value={school.skNumber || ''}
                      onChange={(e) => setSchool((s) => ({ ...s, skNumber: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                    />
                  </label>

                  {/* Upload Logo Kabupaten & Logo Sekolah */}
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2 text-center">
                      <p className="text-[11px] font-semibold text-slate-500">Logo Kabupaten (Kiri)</p>
                      <div className="h-16 flex items-center justify-center">
                        {school.logoKabupaten ? (
                          <img src={school.logoKabupaten} alt="Logo Kab." className="h-14 w-14 object-contain rounded" />
                        ) : (
                          <span className="text-[10px] text-slate-400">Belum ada logo</span>
                        )}
                      </div>
                      <div className="flex items-center justify-center gap-1.5">
                        <label className={`px-2.5 py-1 rounded-lg text-[10px] font-bold text-white cursor-pointer ${accent.btn}`}>
                          Upload
                          <input type="file" accept="image/*" onChange={(e) => handleLogoUpload('logoKabupaten', e)} className="hidden" />
                        </label>
                        {school.logoKabupaten && (
                          <button
                            type="button"
                            onClick={() => setSchool((s) => ({ ...s, logoKabupaten: '' }))}
                            className="px-2 py-1 rounded-lg text-[10px] font-bold bg-rose-500/15 text-rose-500"
                          >
                            Reset
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2 text-center">
                      <p className="text-[11px] font-semibold text-slate-500">Logo Sekolah (Kanan)</p>
                      <div className="h-16 flex items-center justify-center">
                        {school.logoSekolah ? (
                          <img src={school.logoSekolah} alt="Logo Sekolah" className="h-14 w-14 object-contain rounded" />
                        ) : (
                          <span className="text-[10px] text-slate-400">Belum ada logo</span>
                        )}
                      </div>
                      <div className="flex items-center justify-center gap-1.5">
                        <label className={`px-2.5 py-1 rounded-lg text-[10px] font-bold text-white cursor-pointer ${accent.btn}`}>
                          Upload
                          <input type="file" accept="image/*" onChange={(e) => handleLogoUpload('logoSekolah', e)} className="hidden" />
                        </label>
                        {school.logoSekolah && (
                          <button
                            type="button"
                            onClick={() => setSchool((s) => ({ ...s, logoSekolah: '' }))}
                            className="px-2 py-1 rounded-lg text-[10px] font-bold bg-rose-500/15 text-rose-500"
                          >
                            Reset
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Preview Kop Dokumen */}
                  <div className="pt-2">
                    <p className="text-[10px] font-semibold text-slate-500 mb-1.5">Pratinjau Kop Dokumen (Cetak / PDF):</p>
                    <div className="p-3 rounded-xl bg-white border border-slate-300 overflow-x-auto">
                      {renderLetterhead('JADWAL PELAJARAN')}
                    </div>
                  </div>
                </div>
              </div>

              {/* Pengaturan Jam & Istirahat + Backup & QR */}
              <div className="space-y-4">
                <div className="rounded-2xl p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-sm flex items-center gap-2">
                      <Clock className={`w-4 h-4 ${accent.text}`} /> Pengaturan Jam & Istirahat
                    </h3>
                    <button
                      onClick={() => handleApplyPreset('normal')}
                      className="text-[11px] font-bold text-teal-500 hover:underline"
                    >
                      Reset Default
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {Object.entries(TIME_PRESETS).map(([key, p]) => (
                      <button
                        key={key}
                        onClick={() => handleApplyPreset(key)}
                        className="px-2 py-2 rounded-xl text-[11px] font-bold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-teal-600 hover:text-white hover:border-teal-600 transition"
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px]">
                      <label className="space-y-1">
                        <span className="font-semibold text-slate-500">Mulai Jam 1</span>
                        <input
                          type="time"
                          value={timeConfig.startTime}
                          onChange={(e) => setTimeConfig((c) => ({ ...c, startTime: e.target.value }))}
                          className="w-full px-2 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="font-semibold text-slate-500">Durasi 1 JP (mnt)</span>
                        <input
                          type="number"
                          min={15}
                          max={120}
                          value={timeConfig.jpDuration}
                          onChange={(e) => setTimeConfig((c) => ({ ...c, jpDuration: e.target.value }))}
                          className="w-full px-2 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="font-semibold text-slate-500">Ist. 1 stlh Jam</span>
                        <input
                          type="number"
                          min={0}
                          max={8}
                          value={timeConfig.break1After}
                          onChange={(e) => setTimeConfig((c) => ({ ...c, break1After: e.target.value }))}
                          className="w-full px-2 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="font-semibold text-slate-500">Durasi Ist. 1</span>
                        <input
                          type="number"
                          min={0}
                          max={90}
                          value={timeConfig.break1Duration}
                          onChange={(e) => setTimeConfig((c) => ({ ...c, break1Duration: e.target.value }))}
                          className="w-full px-2 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="font-semibold text-slate-500">Ist. 2 stlh Jam</span>
                        <input
                          type="number"
                          min={0}
                          max={8}
                          value={timeConfig.break2After}
                          onChange={(e) => setTimeConfig((c) => ({ ...c, break2After: e.target.value }))}
                          className="w-full px-2 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="font-semibold text-slate-500">Durasi Ist. 2</span>
                        <input
                          type="number"
                          min={0}
                          max={90}
                          value={timeConfig.break2Duration}
                          onChange={(e) => setTimeConfig((c) => ({ ...c, break2Duration: e.target.value }))}
                          className="w-full px-2 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                        />
                      </label>
                    </div>
                    <button
                      onClick={handleRecalcPeriodTimes}
                      className={`w-full py-2 rounded-xl text-xs font-bold text-white ${accent.btn}`}
                    >
                      Hitung Ulang Jam Otomatis
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {PERIODS.map((p) => (
                      <div key={p} className="flex items-center gap-2">
                        <span className="text-[11px] font-bold w-11">Jam {p}</span>
                        <input
                          value={periodTimes[p] || ''}
                          onChange={(e) => setPeriodTimes((prev) => ({ ...prev, [p]: e.target.value }))}
                          className="flex-1 px-2 py-1.5 rounded-lg text-[11px] bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                        />
                      </div>
                    ))}
                  </div>

                  {/* Kustomisasi Teks Bel TTS & Upload Audio Bel MP3 */}
                  <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5 text-xs">
                    <h4 className="font-bold flex items-center gap-1.5">
                      <Volume2 className={`w-4 h-4 ${accent.text}`} /> Kustomisasi Bel MP3 & Suara Pengumuman TTS
                    </h4>
                    <label className="block space-y-1">
                      <span className="text-[11px] font-semibold text-slate-500">
                        Teks Pengumuman Masuk Jam (gunakan <code>{'{jam}'}</code>)
                      </span>
                      <input
                        value={bellConfig.lessonText}
                        onChange={(e) => setBellConfig((c) => ({ ...c, lessonText: e.target.value }))}
                        className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-[11px] font-semibold text-slate-500">
                        Teks Pengumuman Istirahat (gunakan <code>{'{label}'}</code>)
                      </span>
                      <input
                        value={bellConfig.breakText}
                        onChange={(e) => setBellConfig((c) => ({ ...c, breakText: e.target.value }))}
                        className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                      />
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-[11px] font-bold bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        {bellConfig.customAudioUrl ? 'Ganti Audio Bel (MP3/WAV)' : 'Upload Audio Bel / Lagu (Maks 1MB)'}
                        <input type="file" accept="audio/*" onChange={handleCustomBellAudioUpload} className="hidden" />
                      </label>
                      {bellConfig.customAudioUrl && (
                        <button
                          type="button"
                          onClick={() => {
                            setBellConfig((c) => ({ ...c, customAudioUrl: '' }));
                            showToast('Kembali ke nada bel Web Audio bawaan.', 'info');
                          }}
                          className="px-3 py-2 rounded-xl text-[11px] font-bold bg-rose-500/15 text-rose-500"
                        >
                          Reset Nada Bawaan
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          const msg = (bellConfig.lessonText || '').replace(/\{jam\}/gi, '1');
                          playSchoolBell('lesson', ttsEnabled ? msg : '', bellConfig.customAudioUrl);
                          showToast('Memutar uji bel & teks pengumuman...', 'info');
                        }}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-[11px] font-bold bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-500/30"
                      >
                        <BellRing className="w-3.5 h-3.5" /> Tes Bel & TTS
                      </button>
                    </div>
                  </div>
                </div>

                {/* Backup & QR Code */}
                <div className="rounded-2xl p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="space-y-2 w-full">
                    <h3 className="font-bold text-sm flex items-center gap-2">
                      <QrCode className={`w-4 h-4 ${accent.text}`} /> Backup Data & QR Tautan Publik
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Simpan seluruh data jadwal ke file JSON, ekspor Excel, atau bagikan QR Code ke guru & wali murid.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={handleExportJSON}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-white ${accent.btn}`}
                      >
                        <Download className="w-3.5 h-3.5" /> Export JSON
                      </button>
                      <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-200 dark:bg-slate-800 cursor-pointer">
                        <Upload className="w-3.5 h-3.5" /> Restore JSON
                        <input type="file" accept=".json" onChange={handleImportJSON} className="hidden" />
                      </label>
                      <button
                        onClick={() => setShowShareModal(true)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-sky-600 hover:bg-sky-700 text-white"
                      >
                        <Link2 className="w-3.5 h-3.5" /> Link Publik
                      </button>
                    </div>
                  </div>
                  <img
                    src={qrUrl}
                    alt="QR Code Aplikasi"
                    className="w-24 h-24 rounded-xl border border-slate-200 dark:border-slate-700 bg-white p-1 shrink-0"
                  />
                </div>

                {/* Keamanan PIN Admin */}
                <div className="rounded-2xl p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-sm flex items-center gap-2">
                      <KeyRound className={`w-4 h-4 ${accent.text}`} /> PIN Keamanan Mode Admin
                    </h3>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        adminPin
                          ? 'bg-emerald-500/15 text-emerald-500'
                          : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                      }`}
                    >
                      {adminPin ? 'PIN Aktif' : 'Belum Diatur'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Jika PIN diisi (4–6 digit), pengunjung di Mode Baca Publik wajib memasukkan PIN sebelum bisa kembali ke Mode Admin.
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="Masukkan PIN baru (4-6 digit)..."
                      value={adminPin}
                      onChange={(e) => setAdminPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      className="flex-1 px-3 py-2 rounded-xl text-xs bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                    />
                    {adminPin && (
                      <button
                        type="button"
                        onClick={() => {
                          setAdminPin('');
                          showToast('PIN Admin dinonaktifkan.', 'info');
                        }}
                        className="px-3 py-2 rounded-xl text-xs font-bold bg-rose-500/15 text-rose-500 hover:bg-rose-600 hover:text-white transition"
                      >
                        Hapus PIN
                      </button>
                    )}
                  </div>
                </div>

                {/* Sinkronisasi Cloud Opsional (Supabase REST) */}
                <div className="rounded-2xl p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-sm flex items-center gap-2">
                      <Cloud className={`w-4 h-4 ${accent.text}`} /> Cloud Sync Sekolah (Opsional)
                    </h3>
                    <span className="text-[10px] text-slate-500">
                      {cloudCfg.lastSync ? `Sync: ${cloudCfg.lastSync}` : 'Mode Lokal'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Hubungkan proyek Supabase Anda sendiri untuk sinkronisasi data antar perangkat admin. Kredensial hanya tersimpan di browser ini.
                  </p>
                  <div className="space-y-2 text-xs">
                    <input
                      placeholder="Supabase Project URL (https://xxx.supabase.co)"
                      value={cloudCfg.supabaseUrl}
                      onChange={(e) => setCloudCfg((c) => ({ ...c, supabaseUrl: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="password"
                        placeholder="Supabase Anon Key"
                        value={cloudCfg.anonKey}
                        onChange={(e) => setCloudCfg((c) => ({ ...c, anonKey: e.target.value }))}
                        className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                      />
                      <input
                        placeholder="Kode Sekolah (room_key)"
                        value={cloudCfg.roomKey}
                        onChange={(e) => setCloudCfg((c) => ({ ...c, roomKey: e.target.value }))}
                        className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                      />
                    </div>
                    <label className="inline-flex items-center gap-2 text-[11px] font-semibold text-slate-600 dark:text-slate-300 cursor-pointer pt-0.5">
                      <input
                        type="checkbox"
                        checked={Boolean(cloudCfg.autoPull)}
                        onChange={(e) => setCloudCfg((c) => ({ ...c, autoPull: e.target.checked }))}
                        className="accent-teal-600 rounded"
                      />
                      Auto-Tarik jadwal terbaru dari Cloud setiap aplikasi dibuka
                    </label>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={cloudBusy}
                      onClick={handleCloudPush}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-white disabled:opacity-50 ${accent.btn}`}
                    >
                      <CloudUpload className="w-3.5 h-3.5" /> Push ke Cloud
                    </button>
                    <button
                      type="button"
                      disabled={cloudBusy}
                      onClick={handleCloudPull}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-50"
                    >
                      <CloudDownload className="w-3.5 h-3.5" /> Tarik dari Cloud
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(SUPABASE_SQL_SNIPPET);
                          showToast('SQL tabel jadwalpro_state disalin!', 'success');
                        } catch {
                          showToast('Gagal menyalin SQL.', 'error');
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-200 dark:bg-slate-800"
                    >
                      <Copy className="w-3.5 h-3.5" /> Salin SQL Tabel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>

        {/* Notifikasi Versi Baru, Changelog & Footer Versi/Build ke-N */}
        {!kioskMode && <VersionStatusAndModal accent={accent} showToast={showToast} />}

        {/* 11: Bottom Navigation Bar 5-Slot Multi-Device */}
        {!kioskMode && (
          <nav className="no-print fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-t border-slate-200 dark:border-teal-500/30 px-2 pt-1.5 pb-[max(8px,env(safe-area-inset-bottom))]">
            <div className="max-w-3xl mx-auto grid grid-cols-5 gap-1">
              {[
                {
                  id: 'beranda',
                  label: 'Home',
                  icon: Home,
                  cat: 'Navigasi Utama',
                  desc: 'Beranda ringkasan sekolah, statistik, kalender 1 bulan & agenda terbaru.',
                },
                {
                  id: 'jadwal',
                  label: 'Jadwal',
                  icon: LayoutGrid,
                  cat: 'Navigasi Utama',
                  desc: 'Generate jadwal anti-bentrok, ekspor Excel (.xlsx), tautan publik & cetak.',
                },
                {
                  id: 'guru',
                  label: 'Guru',
                  icon: Users,
                  cat: 'Navigasi Utama',
                  desc: 'Kelola data guru, ruangan khusus, batas JP/hari, CSV & kirim WA.',
                },
                {
                  id: 'kalender',
                  label: 'Kalender',
                  icon: Calendar,
                  cat: 'Navigasi Utama',
                  desc: 'Kalender 1 bulan interaktif & pengelola seluruh agenda atau pengumuman sekolah.',
                },
              ].map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setShowDrawer(false);
                    }}
                    data-tip-title={item.label}
                    data-tip-cat={item.cat}
                    data-tip-desc={item.desc}
                    className={`min-h-[44px] flex flex-col items-center justify-center py-1.5 px-1 rounded-2xl text-[11px] font-semibold transition ${
                      active
                        ? `${accent.pill} border`
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    <Icon className="w-4 h-4 mb-0.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}

              <button
                onClick={() => setShowDrawer((v) => !v)}
                data-tip-title="Lainnya"
                data-tip-cat="Drawer Menu"
                data-tip-desc="Buka laci berisi Pengaturan Kop, Petunjuk (Guide), Bagikan Link/QR, dan Sakelar Tooltip."
                className={`min-h-[44px] flex flex-col items-center justify-center py-1.5 px-1 rounded-2xl text-[11px] font-semibold transition ${
                  showDrawer || activeTab === 'deploy' || activeTab === 'guide' || activeTab === 'piket' || activeTab === 'ujian'
                    ? `${accent.pill} border`
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Menu className="w-4 h-4 mb-0.5" />
                <span>Lainnya</span>
              </button>
            </div>
          </nav>
        )}

        {/* Drawer Lainnya */}
        {showDrawer && !kioskMode && (
          <div
            className="no-print fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center sm:justify-end p-0 sm:p-4"
            onClick={() => setShowDrawer(false)}
          >
            <div
              className="w-full sm:w-96 rounded-t-3xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-5 space-y-3 shadow-2xl pb-[max(20px,env(safe-area-inset-bottom))]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                <div>
                  <h4 className="font-black text-sm">Menu Lainnya & Utilitas</h4>
                  <p className="text-[11px] text-slate-500">
                    Seri Versi v{APP_VERSION} • Build {BUILD_NUMBER} ({APP_BUILD})
                  </p>
                </div>
                <button
                  onClick={() => setShowDrawer(false)}
                  className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid gap-2">
                <button
                  onClick={() => navigateAndCloseDrawer('piket')}
                  data-tip-title="Mode Guru Piket & Inval"
                  data-tip-cat="Menu Laci"
                  data-tip-desc="Catat guru izin, tunjuk guru pengganti yang sedang kosong & kirim surat tugas WA."
                  className={`w-full flex items-center justify-between p-3 rounded-2xl text-xs font-bold border transition ${
                    activeTab === 'piket'
                      ? `${accent.pill}`
                      : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 hover:border-teal-500'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <UserCheck className="w-4 h-4 text-emerald-500" /> Guru Piket & Tugas Inval
                  </span>
                  <span className="text-[10px] opacity-70">Buka</span>
                </button>

                <button
                  onClick={() => navigateAndCloseDrawer('ujian')}
                  data-tip-title="Jadwal Ujian & Pengawas"
                  data-tip-cat="Menu Laci"
                  data-tip-desc="Susun jadwal PTS/PAS/ASAS dan rotasi pengawas ruang anti-bentrok."
                  className={`w-full flex items-center justify-between p-3 rounded-2xl text-xs font-bold border transition ${
                    activeTab === 'ujian'
                      ? `${accent.pill}`
                      : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 hover:border-teal-500'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <ClipboardCheck className="w-4 h-4 text-purple-500" /> Jadwal Ujian & Pengawas
                  </span>
                  <span className="text-[10px] opacity-70">Buka</span>
                </button>

                {!isPublicMode && (
                  <button
                    onClick={() => navigateAndCloseDrawer('deploy')}
                    data-tip-title="Pengaturan & Kop Sekolah"
                    data-tip-cat="Menu Laci"
                    data-tip-desc="Ubah identitas sekolah, logo, jam pelajaran & backup data JSON."
                    className={`w-full flex items-center justify-between p-3 rounded-2xl text-xs font-bold border transition ${
                      activeTab === 'deploy'
                        ? `${accent.pill}`
                        : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 hover:border-teal-500'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Settings className="w-4 h-4 text-teal-500" /> Pengaturan, Jam & Kop Sekolah
                    </span>
                    <span className="text-[10px] opacity-70">Buka</span>
                  </button>
                )}

                <button
                  onClick={() => {
                    setShowDrawer(false);
                    setShowPeriodManager(true);
                  }}
                  data-tip-title="Manajer Lintas Semester & Tahun Pelajaran"
                  data-tip-cat="Menu Laci"
                  data-tip-desc="Kelola periode, pindah Ganjil/Genap, salin master data antar tahun pelajaran, atau buka arsip lama."
                  className="w-full flex items-center justify-between p-3 rounded-2xl text-xs font-bold bg-sky-500/10 border border-sky-500/30 hover:border-teal-500 transition"
                >
                  <span className="flex items-center gap-2.5">
                    <CalendarRange className="w-4 h-4 text-sky-500" /> Lintas Semester & Tahun Pelajaran
                  </span>
                  <span className="text-[10px] font-bold text-sky-500">
                    {schoolYear} ({semester})
                  </span>
                </button>

                <button
                  onClick={() => {
                    setShowDrawer(false);
                    setActiveTab('beranda');
                    setShowSpotlightTour(true);
                  }}
                  data-tip-title="Mulai Tur Interaktif Spotlight"
                  data-tip-cat="Panduan"
                  data-tip-desc="Panduan langkah demi langkah menyorot elemen penting aplikasi."
                  className="w-full flex items-center justify-between p-3 rounded-2xl text-xs font-bold bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 hover:border-teal-500 transition"
                >
                  <span className="flex items-center gap-2.5">
                    <Compass className="w-4 h-4 text-amber-500" /> Tur Interaktif (Spotlight)
                  </span>
                  <span className="text-[10px] opacity-70">Mulai</span>
                </button>

                <button
                  onClick={() => navigateAndCloseDrawer('guide')}
                  data-tip-title="Petunjuk & Panduan (Guide)"
                  data-tip-cat="Menu Laci"
                  data-tip-desc="Baca panduan lengkap cara menyusun jadwal, ekspor Excel, dan tautan publik."
                  className={`w-full flex items-center justify-between p-3 rounded-2xl text-xs font-bold border transition ${
                    activeTab === 'guide'
                      ? `${accent.pill}`
                      : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 hover:border-teal-500'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <BookOpen className="w-4 h-4 text-sky-500" /> Petunjuk & Panduan Aplikasi
                  </span>
                  <span className="text-[10px] opacity-70">Guide</span>
                </button>

                <button
                  onClick={() => {
                    setShowDrawer(false);
                    setShowShareModal(true);
                  }}
                  data-tip-title="Bagikan Link Publik & QR"
                  data-tip-cat="Menu Laci"
                  data-tip-desc="Buat link khusus kelas/guru atau snapshot jadwal siap scan QR."
                  className="w-full flex items-center justify-between p-3 rounded-2xl text-xs font-bold bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 hover:border-teal-500 transition"
                >
                  <span className="flex items-center gap-2.5">
                    <Link2 className="w-4 h-4 text-emerald-500" /> Bagikan Link Publik & QR
                  </span>
                  <span className="text-[10px] opacity-70">Share</span>
                </button>

                <button
                  onClick={() => {
                    setShowDrawer(false);
                    handleInstallPwa();
                  }}
                  data-tip-title="Instal Aplikasi Multi-Device"
                  data-tip-cat="PWA"
                  data-tip-desc="Pasang aplikasi di HP Android, iOS/iPadOS, Windows, atau Mac."
                  className="w-full flex items-center justify-between p-3 rounded-2xl text-xs font-bold bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 hover:border-teal-500 transition"
                >
                  <span className="flex items-center gap-2.5">
                    <MonitorSmartphone className="w-4 h-4 text-teal-500" />
                    {isStandalone ? 'Aplikasi Sudah Terpasang' : 'Instal Aplikasi (HP / Tablet / PC / Mac)'}
                  </span>
                  <span className="text-[10px] font-bold text-teal-500">
                    {isStandalone ? 'Aktif' : 'Instal'}
                  </span>
                </button>

                <button
                  onClick={() => {
                    setShowDrawer(false);
                    handleToggleRoleMode();
                  }}
                  data-tip-title="Ubah Mode Akses (Admin/Publik)"
                  data-tip-cat="Keamanan"
                  data-tip-desc="Ganti antara Mode Admin Kurikulum dan Mode Baca Publik untuk guru/siswa."
                  className="w-full flex items-center justify-between p-3 rounded-2xl text-xs font-bold bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 hover:border-teal-500 transition"
                >
                  <span className="flex items-center gap-2.5">
                    {isPublicMode ? <Eye className="w-4 h-4 text-amber-500" /> : <Shield className="w-4 h-4 text-emerald-500" />}
                    Mode Akses
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-slate-200 dark:bg-slate-700">
                    {isPublicMode ? 'Baca Publik' : 'Admin'}
                  </span>
                </button>

                <button
                  onClick={() => {
                    setActiveTab('jadwal');
                    setKioskMode((k) => !k);
                    setShowDrawer(false);
                  }}
                  data-tip-title="Mode Kiosk TV Sekolah"
                  data-tip-cat="Menu Laci"
                  data-tip-desc="Tampilkan jadwal dalam mode layar penuh bersih untuk monitor ruang guru."
                  className="w-full flex items-center justify-between p-3 rounded-2xl text-xs font-bold bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 hover:border-teal-500 transition"
                >
                  <span className="flex items-center gap-2.5">
                    <Maximize2 className="w-4 h-4 text-indigo-500" /> Mode Kiosk TV Layar Penuh
                  </span>
                  <span className="text-[10px] opacity-70">{kioskMode ? 'Aktif' : 'Nonaktif'}</span>
                </button>

                <button
                  onClick={() => {
                    setShowDrawer(false);
                    setShowCmdPalette(true);
                  }}
                  data-tip-title="Command Palette (Ctrl+K)"
                  data-tip-cat="Menu Laci"
                  data-tip-desc="Buka jendela pencarian cepat menu, aksi, dan jadwal guru."
                  className="w-full flex items-center justify-between p-3 rounded-2xl text-xs font-bold bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 hover:border-teal-500 transition"
                >
                  <span className="flex items-center gap-2.5">
                    <Command className="w-4 h-4 text-purple-500" /> Pencarian Cepat
                  </span>
                  <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700">Ctrl+K</kbd>
                </button>

                <button
                  onClick={() => setHoverTipsEnabled((v) => !v)}
                  data-tip-title="Sakelar Petunjuk Hover Menu"
                  data-tip-cat="Aksesibilitas"
                  data-tip-desc="Aktifkan atau matikan kartu petunjuk melayang saat kursor diarahkan ke tombol menu."
                  data-tip-hint="Pintasan: Alt + H"
                  className="w-full flex items-center justify-between p-3 rounded-2xl text-xs font-bold bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 hover:border-teal-500 transition"
                >
                  <span className="flex items-center gap-2.5">
                    <HelpCircle className="w-4 h-4 text-amber-500" /> Petunjuk Hover Menu (Alt+H)
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                      hoverTipsEnabled
                        ? 'bg-emerald-500/20 text-emerald-500'
                        : 'bg-slate-300 dark:bg-slate-700 text-slate-500'
                    }`}
                  >
                    {hoverTipsEnabled ? 'Aktif' : 'Nonaktif'}
                  </span>
                </button>

                <button
                  onClick={() => setDarkMode((d) => !d)}
                  data-tip-title="Mode Gelap / Terang"
                  data-tip-cat="Tema"
                  data-tip-desc="Ganti tampilan aplikasi antara tema malam dan tema siang."
                  className="w-full flex items-center justify-between p-3 rounded-2xl text-xs font-bold bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 hover:border-teal-500 transition"
                >
                  <span className="flex items-center gap-2.5">
                    {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
                    Tema Tampilan
                  </span>
                  <span className="text-[10px] font-bold">{darkMode ? 'Mode Gelap' : 'Mode Terang'}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal Bagikan Link Publik & QR Dinamis */}
        {showShareModal && (
          <div
            className="no-print fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowShareModal(false)}
          >
            <div
              className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-5 space-y-4 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-sm flex items-center gap-1.5">
                    <QrCode className="w-4 h-4 text-sky-500" /> Bagikan Link Publik & QR Code
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Target aktif:{' '}
                    <b>
                      {viewMode === 'teacher'
                        ? `Guru (${teachers.find((t) => t.id === selectedTeacherId)?.name || '-'})`
                        : `Kelas ${selectedClass}`}
                    </b>
                  </p>
                </div>
                <button onClick={() => setShowShareModal(false)}>
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(shareUrls.cleanUrl)}`}
                  alt="QR Code Jadwal Publik"
                  className="w-36 h-36 rounded-xl bg-white p-1.5 border border-slate-200"
                />
                <p className="text-[10px] text-slate-500 text-center break-all">{shareUrls.cleanUrl}</p>
              </div>

              <div className="space-y-2">
                <button
                  onClick={() => handleCopyShareLink(true)}
                  className={`w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold text-white ${accent.btn}`}
                >
                  <Link2 className="w-4 h-4" /> Salin Link Snapshot Jadwal (Lintas Perangkat)
                </button>
                <button
                  onClick={() => handleCopyShareLink(false)}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700"
                >
                  <Copy className="w-3.5 h-3.5" /> Salin Link Ringkas (?kelas / ?guru)
                </button>
                <button
                  onClick={handleShareAppInstallWA}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  <MessageCircle className="w-4 h-4" /> Bagikan Link & Panduan Instal ke Grup WA Guru
                </button>
              </div>
              <p className="text-[10px] text-slate-500 leading-relaxed">
                <b>Link Snapshot</b> menyertakan jadwal & agenda aktif langsung di URL (`#jp=...`) dalam mode baca publik sehingga guru/wali murid di HP lain langsung melihat jadwal terbaru Anda.
              </p>
            </div>
          </div>
        )}

        {/* Modal Panduan Instalasi PWA Multi-Device */}
        {showInstallModal && (
          <div
            className="no-print fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowInstallModal(false)}
          >
            <div
              className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-5 space-y-3.5 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-sm flex items-center gap-2">
                  <MonitorSmartphone className="w-4 h-4 text-teal-500" /> Pasang JadwalPro Multi-Device
                </h4>
                <button onClick={() => setShowInstallModal(false)}>
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Aplikasi ini sudah memenuhi standar <b>PWA Multi-Device</b> dan dapat dipasang di layar utama semua perangkat:
              </p>
              <div className="space-y-2 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                  <p className="font-bold text-teal-500 mb-0.5">Android (Chrome / Edge)</p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300">
                    Ketuk ikon menu browser (⋮) lalu pilih <b>Instal aplikasi</b> atau <b>Tambahkan ke layar utama</b>.
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                  <p className="font-bold text-sky-500 mb-0.5">iPhone & iPad (Safari iOS/iPadOS)</p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300">
                    Ketuk tombol <b>Bagikan (Share)</b> di bilah bawah/atas Safari, lalu pilih <b>Tambah ke Layar Utama (Add to Home Screen)</b>.
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                  <p className="font-bold text-indigo-500 mb-0.5">PC Windows, Laptop & Mac (Chrome / Edge)</p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300">
                    Klik ikon <b>Instal (+)</b> di ujung kanan bilah alamat browser atau menu <b>Simpan & Bagikan → Instal JadwalPro</b>.
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleShareAppInstallWA}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  <MessageCircle className="w-4 h-4" /> Bagikan ke Grup WA
                </button>
                <button
                  onClick={() => setShowInstallModal(false)}
                  className={`px-5 py-2.5 rounded-xl text-xs font-bold text-white ${accent.btn}`}
                >
                  Mengerti
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Floating Kiosk Exit & Bell Controls */}
        {kioskMode && (
          <div className="no-print fixed bottom-4 right-4 z-50 flex items-center gap-2">
            <button
              onClick={() => setBellEnabled((b) => !b)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-bold border shadow-xl ${
                bellEnabled
                  ? 'bg-emerald-600 text-white border-emerald-500'
                  : 'bg-slate-900/90 text-white border-slate-700'
              }`}
            >
              {bellEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              Bel: {bellEnabled ? 'ON' : 'OFF'}
            </button>
            <button
              onClick={() => {
                const msg = (bellConfig.lessonText || 'Saatnya memasuki jam pelajaran ke {jam}.').replace(
                  /\{jam\}/gi,
                  '1'
                );
                playSchoolBell('lesson', ttsEnabled ? msg : '', bellConfig.customAudioUrl);
                showToast('Tes bel & suara pengumuman diputar.', 'info');
              }}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-full bg-amber-500 text-slate-950 text-xs font-bold shadow-xl"
            >
              <BellRing className="w-3.5 h-3.5" /> Tes Bel
            </button>
            <button
              onClick={() => setKioskMode(false)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-slate-900/90 text-white text-xs font-bold border border-slate-700 shadow-xl"
            >
              <Minimize2 className="w-3.5 h-3.5" /> Keluar Mode Kiosk
            </button>
          </div>
        )}

        {/* Modal Verifikasi PIN Admin */}
        {showPinModal && (
          <div
            className="no-print fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowPinModal(false)}
          >
            <form
              onSubmit={handleVerifyAdminPin}
              className="w-full max-w-xs rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-5 space-y-3 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-sm flex items-center gap-1.5">
                  <KeyRound className="w-4 h-4 text-amber-500" /> Masukkan PIN Admin
                </h4>
                <button type="button" onClick={() => setShowPinModal(false)}>
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-[11px] text-slate-500">
                Masukkan PIN 4–6 digit untuk membuka akses edit Mode Admin Kurikulum.
              </p>
              <input
                autoFocus
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="••••"
                className="w-full px-3 py-2.5 text-center tracking-[0.4em] font-black text-base rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none focus:border-teal-500"
              />
              <button
                type="submit"
                className={`w-full py-2.5 rounded-xl text-xs font-bold text-white ${accent.btn}`}
              >
                Buka Mode Admin
              </button>
            </form>
          </div>
        )}

        {/* Modal Broadcast WA */}
        {showBroadcastWaModal && (
          <div
            className="no-print fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowBroadcastWaModal(false)}
          >
            <div
              className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-5 space-y-3"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-sm">Broadcast Jadwal ke WhatsApp Guru</h4>
                  <p className="text-[11px] text-slate-500">
                    Terkirim: {sentWaIds.length} / {teachers.length} guru
                  </p>
                </div>
                <button onClick={() => setShowBroadcastWaModal(false)}>
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {teachers.map((t) => {
                  const hasWa = normalizeWa(t.wa).length >= 11;
                  const isSent = sentWaIds.includes(t.id);
                  return (
                    <div
                      key={t.id}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold truncate flex items-center gap-1.5">
                          {t.name}
                          {isSent && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />}
                        </p>
                        <p className={`text-[10px] ${hasWa ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-500'}`}>
                          {hasWa ? formatWaDisplay(t.wa) : 'No. WA belum diisi'}
                        </p>
                      </div>
                      <button
                        onClick={() => handleSendTeacherWA(t)}
                        className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-white ${
                          isSent ? 'bg-slate-600 hover:bg-slate-700' : 'bg-emerald-600 hover:bg-emerald-700'
                        }`}
                      >
                        <MessageCircle className="w-3 h-3" /> {isSent ? 'Terkirim' : 'Kirim WA'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Command Palette Modal */}
        {showCmdPalette && (
          <div
            className="no-print fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center pt-20 p-4"
            onClick={() => setShowCmdPalette(false)}
          >
            <div
              className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-200 dark:border-slate-800">
                <Search className="w-4 h-4 text-slate-400" />
                <input
                  autoFocus
                  value={cmdQuery}
                  onChange={(e) => setCmdQuery(e.target.value)}
                  placeholder='Ketik perintah, guru, atau tanya AI (cth: "kosong senin jam 2", "genap")...'
                  className="flex-1 bg-transparent outline-none text-sm"
                />
                <button onClick={() => setShowCmdPalette(false)}>
                  <X className="w-4 h-4 text-slate-400" />
                </button>
              </div>
              <div className="max-h-72 overflow-y-auto p-2 space-y-1">
                {cmdActions.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-6">Tidak ada hasil ditemukan.</p>
                ) : (
                  cmdActions.map((item, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        item.action();
                        setShowCmdPalette(false);
                        setCmdQuery('');
                      }}
                      className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 text-left"
                    >
                      <span>{item.label}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-500">
                        {item.group}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* Modal Edit Manual Slot + Slot Khusus Dinamis */}
        {slotModal && !isPublicMode && (
          <div
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setSlotModal(null)}
          >
            <div
              className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-5 space-y-3"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-sm">
                  {slotModal.className} • {slotModal.day} Jam {slotModal.period}
                </h4>
                <button onClick={() => setSlotModal(null)}>
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2 max-h-80 overflow-y-auto pr-0.5">
                <button
                  onClick={() => handleSaveManualSlot('')}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs font-bold bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 transition"
                >
                  Kosongkan Slot
                </button>

                <div className="grid grid-cols-2 gap-1.5">
                  {customSlots.map((slotName) => {
                    const isDefault = DEFAULT_CUSTOM_SLOTS.includes(slotName);
                    return (
                      <div key={slotName} className="relative flex">
                        <button
                          type="button"
                          onClick={() =>
                            handleSaveManualSlot('', { label: slotName, code: getSlotCode(slotName) })
                          }
                          className="w-full px-2.5 py-2 rounded-xl text-[11px] font-bold bg-purple-500/15 text-purple-600 dark:text-purple-300 border border-purple-500/30 hover:bg-purple-600 hover:text-white transition truncate"
                        >
                          + {slotName}
                        </button>
                        {!isDefault && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteCustomSlot(slotName);
                            }}
                            className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-rose-600 text-white text-[10px] leading-none flex items-center justify-center shadow hover:bg-rose-700"
                          >
                            ×
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                <form onSubmit={handleAddCustomSlot} className="flex gap-1.5 pt-0.5">
                  <input
                    type="text"
                    value={newCustomSlotInput}
                    onChange={(e) => setNewCustomSlotInput(e.target.value)}
                    placeholder="Misal: P5, Literasi, Senam..."
                    className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl text-[11px] bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none focus:border-purple-500"
                  />
                  <button
                    type="submit"
                    className="shrink-0 px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-purple-600 hover:bg-purple-700 text-white transition"
                  >
                    + Tambah
                  </button>
                </form>

                <div className="border-t border-slate-200 dark:border-slate-800 pt-2 space-y-1.5">
                  {teachers.map((t) => {
                    const conflictSlot = schedules.find(
                      (s) =>
                        s.day === slotModal.day &&
                        s.period === slotModal.period &&
                        s.teacherId === t.id &&
                        s.className !== slotModal.className &&
                        !s.isFixedEvent
                    );
                    const roomBusy =
                      isSpecialRoom(t.room) &&
                      schedules.find((s) => {
                        if (
                          s.day !== slotModal.day ||
                          s.period !== slotModal.period ||
                          s.className === slotModal.className ||
                          s.isFixedEvent
                        ) {
                          return false;
                        }
                        const other = teachers.find((ot) => ot.id === s.teacherId);
                        return (
                          other &&
                          isSpecialRoom(other.room) &&
                          other.room.trim().toLowerCase() === t.room.trim().toLowerCase()
                        );
                      });
                    return (
                      <button
                        key={t.id}
                        onClick={() => handleSaveManualSlot(t.id)}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold border transition ${
                          slotModal.currentTeacherId === t.id
                            ? 'bg-teal-600 text-white border-teal-600'
                            : conflictSlot || roomBusy
                            ? 'bg-rose-500/10 border-rose-500/50 text-rose-600 dark:text-rose-300'
                            : 'bg-slate-50 dark:bg-slate-800 border-transparent hover:border-teal-500'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate">
                            {t.name} ({t.subject})
                            {isSpecialRoom(t.room) ? ` • ${t.room}` : ''}
                          </span>
                          {(conflictSlot || roomBusy) && (
                            <span className="shrink-0 inline-flex items-center gap-1 text-[10px] font-bold text-rose-600 dark:text-rose-400">
                              <AlertTriangle className="w-3 h-3" />{' '}
                              {conflictSlot
                                ? `Bentrok ${conflictSlot.className}`
                                : `Ruang ${roomBusy.className}`}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modal Salin Periode */}
        {showCopyPeriodModal && !isPublicMode && (
          <div
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowCopyPeriodModal(false)}
          >
            <div
              className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-5 space-y-3"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-sm">Salin Jadwal dari Periode Lain</h4>
                <button onClick={() => setShowCopyPeriodModal(false)}>
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {Object.keys(schedulesByPeriod).filter(
                  (k) => k !== periodKey && (schedulesByPeriod[k]?.length || 0) > 0
                ).length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-4">
                    Belum ada jadwal di periode lain.
                  </p>
                ) : (
                  Object.keys(schedulesByPeriod)
                    .filter((k) => k !== periodKey && (schedulesByPeriod[k]?.length || 0) > 0)
                    .map((k) => (
                      <button
                        key={k}
                        onClick={() => handleCopyFromPeriod(k)}
                        className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-teal-600 hover:text-white transition"
                      >
                        <span>{k.replace('|', ' - ')}</span>
                        <span>{schedulesByPeriod[k].length} slot</span>
                      </button>
                    ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* 7 & 8: Floating WhatsApp CTA + Gelembung Sapaan + Badge Lingkaran Merah Berkedip */}
        {!kioskMode && (
          <div className="no-print fixed bottom-[calc(78px+env(safe-area-inset-bottom))] right-4 z-40 flex flex-col items-end gap-2">
            {showWaBubble && (
              <div className="w-72 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl p-3.5 space-y-2.5">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                  <div>
                    <span className="font-bold text-xs block">Info Agenda & Admin WA</span>
                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">
                      {adminWaFormatted}
                    </span>
                  </div>
                  <button onClick={() => setShowWaBubble(false)}>
                    <X className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                </div>

                {agendas.length > 0 ? (
                  <div className="space-y-1.5 max-h-36 overflow-y-auto">
                    {agendas.slice(0, 3).map((a) => (
                      <div
                        key={a.id}
                        className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 text-[11px] border border-slate-200 dark:border-slate-700"
                      >
                        <div className="flex items-center justify-between text-[9px] text-slate-500">
                          <span className="font-bold text-teal-500">{a.category || 'Agenda'}</span>
                          <span>{a.date}</span>
                        </div>
                        <p className="font-semibold leading-snug">{a.title}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-500">
                    Belum ada agenda aktif. Hubungi admin via WhatsApp jika butuh bantuan.
                  </p>
                )}

                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    onClick={handleMarkAllAgendasRead}
                    className="inline-flex items-center justify-center gap-1 py-1.5 rounded-xl text-[11px] font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
                  >
                    <CheckCheck className="w-3.5 h-3.5 text-teal-500" /> Tandai Dibaca
                  </button>
                  <button
                    onClick={handleShareAgendasWA}
                    className="inline-flex items-center justify-center gap-1 py-1.5 rounded-xl text-[11px] font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
                  >
                    <Share2 className="w-3.5 h-3.5 text-sky-500" /> Bagikan WA
                  </button>
                </div>

                <a
                  href={`https://wa.me/${normalizeWa(school.waNumber)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full text-center py-2 rounded-xl text-xs font-bold bg-[#25d366] hover:bg-emerald-600 text-white transition"
                >
                  Chat Admin WhatsApp ({adminWaFormatted})
                </a>
              </div>
            )}

            <button
              onClick={() => setShowWaBubble((v) => !v)}
              data-tip-title="WhatsApp & Notifikasi Agenda"
              data-tip-cat="Komunikasi"
              data-tip-desc="Buka gelembung agenda terbaru, tandai dibaca, atau chat admin WhatsApp sekolah."
              className="relative p-3.5 rounded-full bg-[#25d366] hover:bg-emerald-600 text-white shadow-xl transition"
            >
              <MessageCircle className="w-6 h-6" />
              {unreadAgendas.length > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[22px] h-[22px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-black flex items-center justify-center border-2 border-white dark:border-slate-950 animate-pulse">
                  {unreadAgendas.length}
                </span>
              )}
            </button>
          </div>
        )}

        {/* Manajer Lintas Semester & Tahun Pelajaran */}
        <PeriodManagerModal
          open={showPeriodManager}
          onClose={() => setShowPeriodManager(false)}
          schoolYear={schoolYear}
          semester={semester}
          schoolYears={schoolYears}
          onAddSchoolYear={handleAddSchoolYear}
          schedulesByPeriod={schedulesByPeriod}
          teachersByPeriod={teachersByPeriod}
          classesByPeriod={classesByPeriod}
          examByPeriod={examByPeriod}
          onSwitchPeriod={handleSwitchPeriod}
          onClonePeriodData={handleClonePeriodData}
          onDeletePeriodArchive={handleDeletePeriodArchive}
          isPublicMode={isPublicMode}
          accent={accent}
        />

        {/* Interactive Spotlight Onboarding Tour */}
        <SpotlightTour
          open={showSpotlightTour}
          onClose={() => {
            setShowSpotlightTour(false);
            try {
              localStorage.setItem('jp_onboarded', 'true');
            } catch {}
          }}
          accent={accent}
        />

        {/* Toast Notification + Undo */}
        {toast && (
          <div className="no-print fixed top-16 right-4 z-50 flex items-center gap-2.5 px-4 py-2.5 rounded-xl shadow-xl text-xs font-bold bg-slate-900 text-white border border-slate-700">
            {toast.type === 'error' ? (
              <AlertTriangle className="w-4 h-4 text-rose-400" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            )}
            <span>{toast.msg}</span>
            {toast.onUndo && (
              <button
                onClick={toast.onUndo}
                className="inline-flex items-center gap-1 ml-1 px-2 py-1 rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400"
              >
                <Undo2 className="w-3 h-3" /> Urungkan
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
