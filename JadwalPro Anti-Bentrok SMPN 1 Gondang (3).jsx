import React, { useState, useEffect, useMemo } from 'react';
import {
  Calendar,
  Clock,
  Users,
  Settings,
  Plus,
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
  ChevronLeft,
  ChevronRight,
  Home,
  LayoutGrid,
  Sparkles,
  Share2,
  Search,
  Filter,
  Command,
  Palette,
  Undo2,
  QrCode,
  BarChart3,
  Maximize2,
  Minimize2,
  Send,
  History,
  Flag,
} from 'lucide-react';

const INITIAL_SCHOOL = {
  name: 'SMPN1 GONDANG',
  npsn: '20502646',
  principal: 'SUBAI, S.Pd.',
  nip: '196812071997031003',
  address: 'Jl. Raya Karangkuten, Kecamatan Gondang, Kabupaten Mojokerto 61372',
  waNumber: '08315882350',
  logoKabupaten: '',
  logoSekolah: '',
};

const DEFAULT_CLASSES = [
  ...['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].map((c) => `VII-${c}`),
  ...['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].map((c) => `VIII-${c}`),
  ...['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].map((c) => `IX-${c}`),
];

const DEFAULT_TEACHERS = [
  {
    id: 't1',
    name: 'SUBAI, S.Pd.',
    subject: 'Kepala Sekolah',
    code: 'SUB',
    wa: '08315882350',
    maxJp: 6,
    assignedClasses: [],
    unavailableDays: [],
  },
  {
    id: 't2',
    name: 'Budi Santoso, S.Pd.',
    subject: 'Matematika',
    code: 'MTK1',
    wa: '',
    maxJp: 24,
    assignedClasses: ['VII-A', 'VII-B', 'VII-C', 'VII-D', 'VIII-A', 'VIII-B'],
    unavailableDays: [],
  },
  {
    id: 't3',
    name: 'Siti Aminah, S.Pd.',
    subject: 'Bahasa Indonesia',
    code: 'BIN1',
    wa: '',
    maxJp: 24,
    assignedClasses: ['VII-A', 'VII-B', 'VII-C', 'VIII-A', 'VIII-B', 'IX-A'],
    unavailableDays: ['Jumat'],
  },
  {
    id: 't4',
    name: 'Raka Pratama, S.Kom.',
    subject: 'Informatika',
    code: 'INF1',
    wa: '',
    maxJp: 20,
    assignedClasses: ['VII-A', 'VII-B', 'VIII-A', 'IX-A', 'IX-B'],
    unavailableDays: [],
  },
];

const DAYS_ALL = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const PERIODS = [1, 2, 3, 4, 5, 6, 7, 8];
const DEFAULT_CUSTOM_SLOTS = ['Upacara', 'Pramuka', 'Kokurikuler'];

const ACCENTS = {
  teal: {
    name: 'Teal',
    grad: 'from-teal-500 to-cyan-500',
    btn: 'bg-teal-600 hover:bg-teal-700',
    text: 'text-teal-500',
    pill: 'bg-teal-500/20 text-teal-300 border-teal-500/40',
  },
  indigo: {
    name: 'Indigo',
    grad: 'from-indigo-500 to-purple-500',
    btn: 'bg-indigo-600 hover:bg-indigo-700',
    text: 'text-indigo-500',
    pill: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
  },
  emerald: {
    name: 'Emerald',
    grad: 'from-emerald-500 to-green-500',
    btn: 'bg-emerald-600 hover:bg-emerald-700',
    text: 'text-emerald-500',
    pill: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  },
  rose: {
    name: 'Rose',
    grad: 'from-rose-500 to-pink-500',
    btn: 'bg-rose-600 hover:bg-rose-700',
    text: 'text-rose-500',
    pill: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
  },
};

const TYPING_PHRASES = [
  'Susun jadwal VII-A s/d IX-H tanpa bentrok dalam 1 klik.',
  'Distribusi jadwal langsung ke WhatsApp masing-masing guru.',
  'Lengkap dengan Deteksi Guru Kosong & Mode Kiosk TV Sekolah.',
  'Preset Jam Normal, Jumat, & Ramadan otomatis terhitung presisi.',
];

const PARTNER_LINKS = [
  { name: 'Kemdikbudristek', url: 'https://www.kemdikbud.go.id' },
  { name: 'Dapodik', url: 'https://dapo.kemdikbud.go.id' },
  { name: 'SMPN 1 Gondang', url: 'https://www.google.com/search?q=SMP+Negeri+1+Gondang+Mojokerto' },
  { name: 'Google Sites', url: 'https://sites.google.com' },
  { name: 'GitHub', url: 'https://github.com' },
  { name: 'Vercel', url: 'https://vercel.com' },
  { name: 'arena.ai', url: 'https://arena.ai' },
  { name: 'notebooklm.google.com', url: 'https://notebooklm.google.com' },
  { name: 'ollama.com', url: 'https://ollama.com' },
  { name: 'imagefree.net', url: 'https://imagefree.net' },
  { name: 'jellykit.site', url: 'https://jellykit.site' },
  { name: 'github.com/lllyasviel', url: 'https://github.com/lllyasviel' },
  { name: 'huggingface.co/KingNish', url: 'https://huggingface.co/KingNish' },
  { name: 'github.com/zhouxiaoka', url: 'https://github.com/zhouxiaoka' },
  { name: 'claudeskills.info', url: 'https://claudeskills.info' },
  { name: 'openvibes.si', url: 'https://openvibes.si' },
];

const DEFAULT_TIME_CONFIG = {
  startTime: '07:00',
  jpDuration: 40,
  break1After: 3,
  break1Duration: 30,
  break2After: 6,
  break2Duration: 30,
};

const TIME_PRESETS = {
  normal: {
    label: 'Normal (40 mnt)',
    config: {
      startTime: '07:00',
      jpDuration: 40,
      break1After: 3,
      break1Duration: 30,
      break2After: 6,
      break2Duration: 30,
    },
  },
  jumat: {
    label: 'Jumat (30 mnt)',
    config: {
      startTime: '07:00',
      jpDuration: 30,
      break1After: 3,
      break1Duration: 20,
      break2After: 0,
      break2Duration: 0,
    },
  },
  ramadan: {
    label: 'Ramadan (30 mnt)',
    config: {
      startTime: '07:30',
      jpDuration: 30,
      break1After: 3,
      break1Duration: 20,
      break2After: 6,
      break2Duration: 20,
    },
  },
};

function addMinutesToTime(timeStr, minsToAdd) {
  const [hh, mm] = String(timeStr || '07:00').split(':').map(Number);
  const total = (Number.isFinite(hh) ? hh : 7) * 60 + (Number.isFinite(mm) ? mm : 0) + minsToAdd;
  const norm = ((total % 1440) + 1440) % 1440;
  return `${String(Math.floor(norm / 60)).padStart(2, '0')}:${String(norm % 60).padStart(2, '0')}`;
}

function buildScheduleTimes(cfg) {
  const times = {};
  const breaks = {};
  let cursor = cfg.startTime || '07:00';
  const jpDur = Math.max(15, Number(cfg.jpDuration) || 40);
  const b1After = Number(cfg.break1After) || 0;
  const b1Dur = Math.max(0, Number(cfg.break1Duration) || 0);
  const b2After = Number(cfg.break2After) || 0;
  const b2Dur = Math.max(0, Number(cfg.break2Duration) || 0);

  PERIODS.forEach((p) => {
    const end = addMinutesToTime(cursor, jpDur);
    times[p] = `${cursor} - ${end}`;
    cursor = end;
    if (p === b1After && b1Dur > 0) {
      const bEnd = addMinutesToTime(cursor, b1Dur);
      breaks[p] = `Istirahat 1 (${cursor} - ${bEnd})`;
      cursor = bEnd;
    } else if (p === b2After && b2Dur > 0) {
      const bEnd = addMinutesToTime(cursor, b2Dur);
      breaks[p] = `Istirahat 2 (${cursor} - ${bEnd})`;
      cursor = bEnd;
    }
  });
  return { times, breaks };
}

const INITIAL_GENERATED = buildScheduleTimes(DEFAULT_TIME_CONFIG);

function getSlotCode(label = '') {
  const clean = label.trim();
  if (!clean) return 'KGT';
  if (/^upacara/i.test(clean)) return 'UPC';
  if (/^pramuka/i.test(clean)) return 'PRM';
  if (/^kokurikuler/i.test(clean)) return 'KOK';
  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return words
      .slice(0, 3)
      .map((w) => w[0].toUpperCase())
      .join('');
  }
  return clean.slice(0, 3).toUpperCase();
}

function loadLS(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function getInitials(name = '') {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join('') || 'JP'
  );
}

function normalizeWa(num = '') {
  const clean = String(num).replace(/\D/g, '');
  if (!clean) return '';
  if (clean.startsWith('0')) return `62${clean.slice(1)}`;
  if (clean.startsWith('62')) return clean;
  return `62${clean}`;
}

export default function App() {
  const [darkMode, setDarkMode] = useState(() => loadLS('jp_dark', true));
  const [accentKey, setAccentKey] = useState(() => loadLS('jp_accent', 'teal'));
  const accent = ACCENTS[accentKey] || ACCENTS.teal;

  const [showOnboarding, setShowOnboarding] = useState(() => !loadLS('jp_onboarded', false));
  const [showCmdPalette, setShowCmdPalette] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');

  const [activeTab, setActiveTab] = useState('beranda');
  const [school, setSchool] = useState(() => loadLS('jp_school', INITIAL_SCHOOL));
  const [classes, setClasses] = useState(() => loadLS('jp_classes', DEFAULT_CLASSES));
  const [teachers, setTeachers] = useState(() => loadLS('jp_teachers', DEFAULT_TEACHERS));

  const [schoolYear, setSchoolYear] = useState(() => loadLS('jp_year', '2026/2027'));
  const [semester, setSemester] = useState(() => loadLS('jp_semester', 'Ganjil'));
  const [daysCount, setDaysCount] = useState(() => loadLS('jp_days_count', 6));
  const [fridayMaxPeriod, setFridayMaxPeriod] = useState(() => loadLS('jp_friday_max', 6));
  const [lockUpacara, setLockUpacara] = useState(() => loadLS('jp_lock_upacara', true));
  const [lockPramuka, setLockPramuka] = useState(() => loadLS('jp_lock_pramuka', true));

  const [timeConfig, setTimeConfig] = useState(() => loadLS('jp_time_config', DEFAULT_TIME_CONFIG));
  const [periodTimes, setPeriodTimes] = useState(() =>
    loadLS('jp_period_times', INITIAL_GENERATED.times)
  );
  const [breakAfter, setBreakAfter] = useState(() =>
    loadLS('jp_break_after', INITIAL_GENERATED.breaks)
  );

  const [schedulesByPeriod, setSchedulesByPeriod] = useState(() =>
    loadLS('jp_schedules_by_period', {})
  );
  const [scheduleHistory, setScheduleHistory] = useState([]);
  const [kioskMode, setKioskMode] = useState(false);
  const [customSlots, setCustomSlots] = useState(() =>
    loadLS('jp_custom_slots', DEFAULT_CUSTOM_SLOTS)
  );
  const [newCustomSlotInput, setNewCustomSlotInput] = useState('');

  const periodKey = `${schoolYear}|${semester}`;
  const schedules = useMemo(
    () => (Array.isArray(schedulesByPeriod[periodKey]) ? schedulesByPeriod[periodKey] : []),
    [schedulesByPeriod, periodKey]
  );

  const setSchedules = (updater, saveHistory = true) => {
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
  const [viewMode, setViewMode] = useState('class');
  const [selectedClass, setSelectedClass] = useState(classes[0] || 'VII-A');
  const [selectedTeacherId, setSelectedTeacherId] = useState(teachers[0]?.id || '');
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

  // Teacher Form
  const [editingTeacherId, setEditingTeacherId] = useState(null);
  const [teacherForm, setTeacherForm] = useState({
    name: '',
    subject: '',
    code: '',
    wa: '',
    maxJp: 24,
    assignedClasses: [],
    unavailableDays: [],
  });

  // Calendar & Agenda
  const [calDate, setCalDate] = useState(() => new Date());
  const [selectedDateStr, setSelectedDateStr] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [agendas, setAgendas] = useState(() =>
    loadLS('jp_agendas', [
      {
        id: 'a1',
        date: new Date().toISOString().slice(0, 10),
        title: 'Rapat Pembagian Tugas Mengajar',
      },
    ])
  );
  const [agendaInput, setAgendaInput] = useState('');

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

  // Shortcut Ctrl+K / Cmd+K
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowCmdPalette((v) => !v);
      } else if (e.key === 'Escape') {
        setShowCmdPalette(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Typing Effect
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [typedText, setTypedText] = useState('');
  useEffect(() => {
    const full = TYPING_PHRASES[phraseIdx];
    let i = 0;
    const interval = setInterval(() => {
      i += 1;
      setTypedText(full.slice(0, i));
      if (i >= full.length) {
        clearInterval(interval);
        setTimeout(() => setPhraseIdx((p) => (p + 1) % TYPING_PHRASES.length), 1800);
      }
    }, 55);
    return () => clearInterval(interval);
  }, [phraseIdx]);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('jp_dark', JSON.stringify(darkMode));
      localStorage.setItem('jp_accent', JSON.stringify(accentKey));
      localStorage.setItem('jp_school', JSON.stringify(school));
      localStorage.setItem('jp_classes', JSON.stringify(classes));
      localStorage.setItem('jp_teachers', JSON.stringify(teachers));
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
      localStorage.setItem('jp_custom_slots', JSON.stringify(customSlots));
    } catch {
      // ignore quota errors
    }
  }, [
    darkMode,
    accentKey,
    school,
    classes,
    teachers,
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
    customSlots,
  ]);

  // Derived stats
  const teacherJpMap = useMemo(() => {
    const map = {};
    schedules.forEach((s) => {
      if (s.teacherId && !s.isFixedEvent) map[s.teacherId] = (map[s.teacherId] || 0) + 1;
    });
    return map;
  }, [schedules]);

  const conflictCount = useMemo(() => {
    const seen = new Set();
    let count = 0;
    schedules.forEach((s) => {
      if (!s.teacherId || s.isFixedEvent) return;
      const k = `${s.day}|${s.period}|${s.teacherId}`;
      if (seen.has(k)) count += 1;
      else seen.add(k);
    });
    return count;
  }, [schedules]);

  const totalSlots =
    classes.length *
    activeDays.reduce((acc, d) => acc + (d === 'Jumat' ? fridayMaxPeriod : PERIODS.length), 0);
  const filledSlots = schedules.length;
  const completionPct = totalSlots > 0 ? Math.min(100, Math.round((filledSlots / totalSlots) * 100)) : 0;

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
      t.code.toLowerCase().includes(q);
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

  // Handlers
  const handleAddCustomSlot = (e) => {
    if (e) e.preventDefault();
    const clean = newCustomSlotInput.trim();
    if (!clean) {
      showToast('Masukkan nama slot kegiatan baru.', 'error');
      return;
    }
    if (customSlots.some((s) => s.toLowerCase() === clean.toLowerCase())) {
      showToast(`Slot "${clean}" sudah ada.`, 'error');
      return;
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
    if (scheduleHistory.length === 0) {
      showToast('Belum ada riwayat perubahan jadwal.', 'info');
      return;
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
      showToast('File harus berupa gambar (PNG/JPG/WEBP/SVG).', 'error');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      showToast('Ukuran logo maksimal 2 MB.', 'error');
      return;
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
      `Mapel: ${teacher.subject} (${teacher.code})`,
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

  const handleDropSlot = (targetDay, targetPeriod, targetClass) => {
    if (!draggedSlot) return;
    if (targetDay === 'Jumat' && targetPeriod > fridayMaxPeriod) {
      showToast(`Hari Jumat dibatasi sampai Jam ${fridayMaxPeriod}.`, 'error');
      setDraggedSlot(null);
      return;
    }
    const { day: srcDay, period: srcPeriod, className: srcClass } = draggedSlot;
    if (srcDay === targetDay && srcPeriod === targetPeriod && srcClass === targetClass) {
      setDraggedSlot(null);
      return;
    }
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
    showToast('Posisi jadwal berhasil ditukar!', 'success');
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
    const payload = {
      id: editingTeacherId || `t_${Date.now()}`,
      name: teacherForm.name.trim(),
      subject: teacherForm.subject.trim() || 'Umum',
      code: (teacherForm.code.trim() || getInitials(teacherForm.name)).toUpperCase(),
      wa: teacherForm.wa.trim(),
      maxJp: Math.max(1, Number(teacherForm.maxJp) || 24),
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
    setTeacherForm({ name: '', subject: '', code: '', wa: '', maxJp: 24, assignedClasses: [], unavailableDays: [] });
  };

  const handleEditTeacher = (t) => {
    setEditingTeacherId(t.id);
    setTeacherForm({
      name: t.name || '',
      subject: t.subject || '',
      code: t.code || '',
      wa: t.wa || '',
      maxJp: Number(t.maxJp) || 24,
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
    const csv = 'Nama,Mapel,Kode,WA,TargetJP,Kelas\nContoh Guru S.Pd.,IPA,IPA1,081234567890,24,VII-A|VII-B\n';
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
          const [name, subject, code, wa, maxJp, clsStr] = line.split(',').map((s) => (s || '').trim());
          if (!name) return;
          imported.push({
            id: `t_csv_${Date.now()}_${idx}`,
            name,
            subject: subject || 'Umum',
            code: (code || getInitials(name)).toUpperCase(),
            wa: wa || '',
            maxJp: Math.max(1, Number(maxJp) || 24),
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
    const header = 'Nama,Mapel,Kode,No WA,Target JP,JP Terjadwal,Selisih\n';
    const rows = teachers
      .map((t) => {
        const actual = teacherJpMap[t.id] || 0;
        const target = Number(t.maxJp) || 24;
        return `"${t.name}","${t.subject}","${t.code}","${t.wa || ''}",${target},${actual},${actual - target}`;
      })
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `rekap-jp-${schoolYear.replace('/', '-')}-${semester}.csv`;
    a.click();
    showToast('Rekap JP (CSV) berhasil diunduh!', 'success');
  };

  // Generate Schedule
  const handleGenerateSchedule = () => {
    const locked = schedules.filter((s) => s.locked);
    const next = [...locked];
    const usedTeacher = new Set(
      locked.filter((s) => s.teacherId).map((s) => `${s.day}|${s.period}|${s.teacherId}`)
    );
    const usedClass = new Set(locked.map((s) => `${s.day}|${s.period}|${s.className}`));
    const countJp = {};
    locked.forEach((s) => {
      if (s.teacherId && !s.isFixedEvent) countJp[s.teacherId] = (countJp[s.teacherId] || 0) + 1;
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
      showToast('Slot tetap dikunci. Tambahkan kelas diampu pada guru untuk mengisi mapel.', 'info');
      return;
    }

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
              return true;
            })
            .sort((a, b) => (countJp[a.id] || 0) - (countJp[b.id] || 0));

          if (candidates.length > 0) {
            const pick = candidates[0];
            next.push({ day, period, className: cls, teacherId: pick.id, locked: false });
            usedClass.add(cKey);
            usedTeacher.add(`${day}|${period}|${pick.id}`);
            countJp[pick.id] = (countJp[pick.id] || 0) + 1;
          }
        });
      });
    });

    setSchedules(next);
    showToast(`Jadwal ${schoolYear} (${semester}) berhasil dibuat!`, 'success');
  };

  const handleToggleLockSlot = (day, period, className) => {
    setSchedules((prev) =>
      prev.map((s) =>
        s.day === day && s.period === period && s.className === className
          ? { ...s, locked: !s.locked }
          : s
      )
    );
  };

  const handleSaveManualSlot = (teacherId, customEvent = null) => {
    if (!slotModal) return;
    const { day, period, className } = slotModal;
    if (!teacherId && !customEvent) {
      setSchedules((prev) =>
        prev.filter((s) => !(s.day === day && s.period === period && s.className === className))
      );
      setSlotModal(null);
      showToast('Slot dikosongkan.', 'info');
      return;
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
      showToast(`Slot dikunci sebagai ${customEvent.label}.`, 'success');
      return;
    }
    const conflict = schedules.find(
      (s) =>
        s.day === day &&
        s.period === period &&
        s.teacherId === teacherId &&
        s.className !== className &&
        !s.isFixedEvent
    );
    if (conflict) {
      showToast(`Peringatan: Guru bentrok di kelas ${conflict.className}!`, 'error');
    }
    setSchedules((prev) => {
      const filtered = prev.filter(
        (s) => !(s.day === day && s.period === period && s.className === className)
      );
      return [...filtered, { day, period, className, teacherId, locked: false }];
    });
    setSlotModal(null);
    showToast('Slot jadwal disimpan.', 'success');
  };

  const handleCopyFromPeriod = (sourceKey) => {
    const src = schedulesByPeriod[sourceKey];
    if (!Array.isArray(src) || src.length === 0) {
      showToast('Periode sumber kosong.', 'error');
      return;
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
            lines.push(`Jam ${p} (${periodTimes[p] || ''}): ${tc ? `${tc.subject} (${tc.code})` : '-'}`);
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
  const handleAddAgenda = (e) => {
    e.preventDefault();
    if (!agendaInput.trim()) return;
    setAgendas((prev) => [
      { id: `ag_${Date.now()}`, date: selectedDateStr, title: agendaInput.trim() },
      ...prev,
    ]);
    setAgendaInput('');
    showToast('Agenda ditambahkan.', 'success');
  };

  const handleDeleteAgenda = (id) => {
    const prevAgendas = agendas;
    setAgendas((prev) => prev.filter((x) => x.id !== id));
    showToast('Agenda dihapus.', 'info', () => {
      setAgendas(prevAgendas);
      setToast(null);
    });
  };

  // Backup JSON
  const handleExportJSON = () => {
    const data = JSON.stringify(
      { school, classes, teachers, schedulesByPeriod, agendas, timeConfig, periodTimes, breakAfter, customSlots },
      null,
      2
    );
    const blob = new Blob([data], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `backup-jadwalpro-${schoolYear.replace('/', '-')}.json`;
    a.click();
    showToast('Backup JSON diunduh.', 'success');
  };

  const handleImportJSON = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        if (parsed.school) setSchool(parsed.school);
        if (Array.isArray(parsed.classes)) setClasses(parsed.classes);
        if (Array.isArray(parsed.teachers)) setTeachers(parsed.teachers);
        if (parsed.schedulesByPeriod) setSchedulesByPeriod(parsed.schedulesByPeriod);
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
        <p className="text-[11px] font-bold uppercase tracking-wider">
          Pemerintah Kabupaten Mojokerto • Dinas Pendidikan
        </p>
        <h2 className="text-lg font-black uppercase tracking-wide mt-0.5">{school.name}</h2>
        <p className="text-[11px] mt-0.5">{school.address}</p>
        <p className="text-[10px] font-semibold mt-0.5">
          NPSN: {school.npsn} • Tahun Pelajaran: {schoolYear} • Semester: {semester}
        </p>
        {subtitle && <p className="text-xs font-bold uppercase mt-1">{subtitle}</p>}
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

  const renderSignatureBlock = () => (
    <div className="flex justify-end pt-6 text-xs text-slate-900">
      <div className="text-center min-w-[220px]">
        <p>Gondang, {todayIdDate}</p>
        <p className="font-semibold">Kepala Sekolah,</p>
        <div className="h-14" />
        <p className="font-bold underline uppercase">{school.principal}</p>
        <p>NIP. {school.nip}</p>
      </div>
    </div>
  );

  // Calendar Helpers
  const year = calDate.getFullYear();
  const month = calDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthName = calDate.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });

  // Command Palette Items
  const cmdActions = [
    { label: 'Buka Beranda', group: 'Navigasi', action: () => setActiveTab('beranda') },
    { label: 'Buka Jadwal Pelajaran', group: 'Navigasi', action: () => setActiveTab('jadwal') },
    { label: 'Buka Data Guru', group: 'Navigasi', action: () => setActiveTab('guru') },
    { label: 'Buka Kalender & Agenda', group: 'Navigasi', action: () => setActiveTab('kalender') },
    { label: 'Buka Deploy & Pengaturan', group: 'Navigasi', action: () => setActiveTab('deploy') },
    {
      label: '1-Klik Generate Jadwal Otomatis',
      group: 'Aksi',
      action: () => {
        handleGenerateSchedule();
        setActiveTab('jadwal');
      },
    },
    { label: `Ganti ke Mode ${darkMode ? 'Terang' : 'Gelap'}`, group: 'Tema', action: () => setDarkMode((d) => !d) },
    ...teachers.map((t) => ({
      label: `Guru: ${t.name} (${t.subject})`,
      group: 'Guru',
      action: () => {
        setActiveTab('jadwal');
        setViewMode('teacher');
        setSelectedTeacherId(t.id);
      },
    })),
  ].filter((item) => item.label.toLowerCase().includes(cmdQuery.toLowerCase()));

  const appUrl = typeof window !== 'undefined' ? window.location.href : 'https://vercel.com';
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(appUrl)}`;

  const renderCalendarCard = () => (
    <div className="grid md:grid-cols-2 gap-4">
      <div className="rounded-2xl p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-sm capitalize">{monthName}</h3>
          <div className="flex gap-1">
            <button
              onClick={() => setCalDate(new Date(year, month - 1, 1))}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCalDate(new Date(year, month + 1, 1))}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-slate-500 mb-1">
          {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map((d) => (
            <div key={d}>{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: firstDay }).map((_, i) => (
            <div key={`e-${i}`} />
          ))}
          {Array.from({ length: daysInMonth }).map((_, idx) => {
            const dNum = idx + 1;
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dNum).padStart(2, '0')}`;
            const hasAgenda = agendas.some((a) => a.date === dateStr);
            const isSel = selectedDateStr === dateStr;
            return (
              <button
                key={dateStr}
                onClick={() => setSelectedDateStr(dateStr)}
                className={`relative h-9 rounded-lg text-xs font-semibold transition ${
                  isSel ? `${accent.btn} text-white` : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {dNum}
                {hasAgenda && (
                  <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-rose-500" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col gap-3">
        <h3 className="font-bold text-sm">Agenda & Pengumuman ({selectedDateStr})</h3>
        <form onSubmit={handleAddAgenda} className="flex gap-2">
          <input
            value={agendaInput}
            onChange={(e) => setAgendaInput(e.target.value)}
            placeholder="Tulis agenda baru..."
            className="flex-1 px-3 py-2 rounded-xl text-xs bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none"
          />
          <button type="submit" className={`px-3 py-2 rounded-xl text-xs font-bold text-white ${accent.btn}`}>
            <Plus className="w-4 h-4" />
          </button>
        </form>
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {agendas.length === 0 ? (
            <p className="text-xs text-slate-400">Belum ada agenda.</p>
          ) : (
            agendas.map((a) => (
              <div
                key={a.id}
                className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs"
              >
                <div>
                  <p className="font-semibold">{a.title}</p>
                  <p className="text-[10px] text-slate-500">{a.date}</p>
                </div>
                <button
                  onClick={() => handleDeleteAgenda(a.id)}
                  className="text-rose-500 hover:text-rose-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className={darkMode ? 'dark' : ''}>
      <style>{`
        @keyframes spin-border { to { transform: rotate(360deg); } }
        .magic-border { position: relative; overflow: hidden; }
        .magic-border::before {
          content: '';
          position: absolute;
          inset: -50%;
          background: conic-gradient(from 0deg, transparent, #14b8a6, #6366f1, transparent 40%);
          animation: spin-border 6s linear infinite;
        }
        @keyframes grad-move {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        .gradient-text-anim {
          background: linear-gradient(90deg, #2dd4bf, #60a5fa, #a78bfa, #2dd4bf);
          background-size: 250% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: grad-move 5s ease infinite;
        }
        @keyframes marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
        .marquee-track { display: flex; width: max-content; animation: marquee 24s linear infinite; }
        .marquee-track:hover { animation-play-state: paused; }
        @media print {
          .no-print { display: none !important; }
          .print-page { page-break-after: always; }
        }
      `}</style>

      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-24 transition-colors duration-300">
        {/* Header */}
        {!kioskMode && (
          <header className="no-print sticky top-0 z-40 backdrop-blur-md bg-white/80 dark:bg-slate-950/80 border-b border-slate-200 dark:border-slate-800 px-4 py-3">
            <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${accent.grad} flex items-center justify-center text-white font-black text-sm shadow`}>
                  JP
                </div>
                <div>
                  <h1 className="text-sm font-black leading-tight">{school.name}</h1>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    JadwalPro • {schoolYear} ({semester})
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="hidden md:flex items-center gap-1 mr-1">
                  {Object.entries(ACCENTS).map(([key, val]) => (
                    <button
                      key={key}
                      onClick={() => setAccentKey(key)}
                      title={`Aksen ${val.name}`}
                      className={`w-4 h-4 rounded-full bg-gradient-to-br ${val.grad} ${
                        accentKey === key ? 'ring-2 ring-offset-1 ring-slate-400 dark:ring-white' : 'opacity-60 hover:opacity-100'
                      }`}
                    />
                  ))}
                </div>
                <button
                  onClick={() => setShowCmdPalette(true)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                  title="Pencarian Cepat (Ctrl+K)"
                >
                  <Command className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Cari</span>
                  <kbd className="hidden sm:inline text-[10px] px-1 rounded bg-slate-200 dark:bg-slate-700">Ctrl+K</kbd>
                </button>
                <button
                  onClick={() => setDarkMode((d) => !d)}
                  className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                  title="Ganti Tema"
                >
                  {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
                </button>
              </div>
            </div>
          </header>
        )}

        {/* Main */}
        <main className={`${kioskMode ? 'max-w-full px-3 py-3' : 'max-w-7xl mx-auto px-4 py-6'} space-y-6`}>
          {/* TAB BERANDA */}
          {activeTab === 'beranda' && (
            <div className="space-y-6">
              {showOnboarding && (
                <div className="rounded-2xl p-4 bg-gradient-to-r from-teal-500/10 via-indigo-500/10 to-purple-500/10 border border-teal-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-sm flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-teal-500" /> Selamat Datang di JadwalPro!
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-300 mt-0.5">
                      Alur cepat: <b>1. Isi Data Guru</b> → <b>2. Klik Generate</b> → <b>3. Cetak / Deploy</b>.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setShowOnboarding(false);
                      localStorage.setItem('jp_onboarded', 'true');
                    }}
                    className={`px-4 py-2 rounded-xl text-xs font-bold text-white shrink-0 ${accent.btn}`}
                  >
                    Mengerti, Mulai
                  </button>
                </div>
              )}

              {/* Hero Banner */}
              <div className="magic-border rounded-3xl p-[1.5px]">
                <div className="relative z-10 rounded-[22px] bg-slate-900 text-white p-6 md:p-8 overflow-hidden">
                  <div className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-teal-500/20 blur-3xl pointer-events-none" />
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 mb-3">
                    <Sparkles className="w-3.5 h-3.5" /> {school.principal} • NIP {school.nip}
                  </span>
                  <h2 className="text-3xl md:text-5xl font-black gradient-text-anim mb-2">
                    JadwalPro Anti-Bentrok
                  </h2>
                  <p className="text-sm md:text-base text-slate-300 min-h-[24px]">
                    {typedText}
                    <span className="inline-block w-0.5 h-4 bg-teal-400 ml-1 animate-pulse align-middle" />
                  </p>
                  <p className="text-xs text-slate-400 mt-2">{school.address}</p>
                </div>
              </div>

              {/* Statistik */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { label: 'Total Kelas', val: classes.length, color: accent.text },
                  { label: 'Total Guru', val: teachers.length, color: 'text-indigo-500' },
                  { label: 'Status Bentrok', val: conflictCount, color: conflictCount > 0 ? 'text-rose-500' : 'text-emerald-500' },
                  { label: 'Agenda Aktif', val: agendas.length, color: 'text-amber-500' },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:scale-[1.02] transition"
                  >
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{stat.label}</p>
                    <p className={`text-2xl font-black mt-1 ${stat.color}`}>{stat.val}</p>
                  </div>
                ))}
              </div>

              {/* Agenda / Pengumuman tepat di bawah statistik */}
              <div className="rounded-2xl p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm flex items-center gap-2">
                    <Calendar className={`w-4 h-4 ${accent.text}`} /> Agenda & Pengumuman Terbaru
                  </h3>
                  <button
                    onClick={() => setActiveTab('kalender')}
                    className="text-[11px] font-bold text-teal-500 hover:underline"
                  >
                    Buka Kalender
                  </button>
                </div>
                {agendas.length === 0 ? (
                  <p className="text-xs text-slate-400">Belum ada agenda/pengumuman.</p>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-2">
                    {agendas.slice(0, 4).map((a) => (
                      <div
                        key={a.id}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs"
                      >
                        <div>
                          <p className="font-semibold">{a.title}</p>
                          <p className="text-[10px] text-slate-500">{a.date}</p>
                        </div>
                        <button
                          onClick={() => handleDeleteAgenda(a.id)}
                          className="text-rose-500 hover:text-rose-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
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
                          <span className="truncate pr-2">{t.name}</span>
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

              {/* Infinite Logo Slider */}
              <div className="overflow-hidden py-3 border-y border-slate-200 dark:border-slate-800">
                <div className="marquee-track gap-8 text-xs font-bold text-slate-400 uppercase tracking-widest">
                  {[...PARTNER_LINKS, ...PARTNER_LINKS].map((brand, idx) => (
                    <a
                      key={idx}
                      href={brand.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="whitespace-nowrap hover:text-teal-500 transition-colors"
                    >
                      • {brand.name}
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
                    value={semester}
                    onChange={(e) => setSemester(e.target.value)}
                    className="px-2.5 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800"
                  >
                    <option value="Ganjil">Ganjil</option>
                    <option value="Genap">Genap</option>
                  </select>
                  <select
                    value={daysCount}
                    onChange={(e) => setDaysCount(Number(e.target.value))}
                    className="px-2.5 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800"
                  >
                    <option value={5}>5 Hari</option>
                    <option value={6}>6 Hari</option>
                  </select>
                  <select
                    value={fridayMaxPeriod}
                    onChange={(e) => setFridayMaxPeriod(Number(e.target.value))}
                    className="px-2.5 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800"
                  >
                    {[4, 5, 6, 7, 8].map((n) => (
                      <option key={n} value={n}>Jumat: {n} Jam</option>
                    ))}
                  </select>
                  <select
                    value={viewMode}
                    onChange={(e) => setViewMode(e.target.value)}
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
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white"
                      >
                        <MessageCircle className="w-3.5 h-3.5" /> Kirim WA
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

                <div className="flex flex-wrap gap-1.5 w-full">
                  <button
                    onClick={handleGenerateSchedule}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-white ${accent.btn}`}
                  >
                    <Wand2 className="w-3.5 h-3.5" /> Generate
                  </button>
                  <button
                    onClick={handleUndoSchedule}
                    disabled={scheduleHistory.length === 0}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 disabled:opacity-40"
                  >
                    <History className="w-3.5 h-3.5" /> Undo ({scheduleHistory.length})
                  </button>
                  <button
                    onClick={() => setShowBroadcastWaModal(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white"
                  >
                    <Send className="w-3.5 h-3.5" /> Broadcast WA
                  </button>
                  <button
                    onClick={() => setKioskMode((k) => !k)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-700 hover:bg-slate-800 text-white"
                  >
                    {kioskMode ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                    {kioskMode ? 'Keluar Kiosk' : 'Kiosk'}
                  </button>
                  <button
                    onClick={() => setShowCopyPeriodModal(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-amber-600 hover:bg-amber-700 text-white"
                  >
                    <Copy className="w-3.5 h-3.5" /> Salin Periode
                  </button>
                  <button
                    onClick={handleCopyWA}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white"
                  >
                    <Share2 className="w-3.5 h-3.5" /> Salin WA
                  </button>
                  <button
                    onClick={() => {
                      setPrintAllMode(false);
                      setTimeout(() => window.print(), 100);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white"
                  >
                    <Printer className="w-3.5 h-3.5" /> Cetak
                  </button>
                  <button
                    onClick={() => {
                      setPrintAllMode(true);
                      setTimeout(() => window.print(), 150);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-purple-600 hover:bg-purple-700 text-white"
                  >
                    <Printer className="w-3.5 h-3.5" /> Cetak Semua Kelas
                  </button>
                  <button
                    onClick={handleResetSchedules}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Reset
                  </button>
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
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30 hover:bg-emerald-600 hover:text-white transition"
                      >
                        <MessageCircle className="w-3 h-3" /> {t.name} ({t.code})
                      </button>
                    ))
                  )}
                </div>
              </div>

              {/* Tabel Jadwal */}
              {!printAllMode && (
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
                        {PERIODS.map((period) => (
                          <React.Fragment key={period}>
                            <tr>
                              <td className="p-2 border border-slate-200 dark:border-slate-700 text-center bg-slate-50 dark:bg-slate-900/50">
                                <div className="font-bold">Jam {period}</div>
                                <div className="text-[10px] text-slate-500">{periodTimes[period] || ''}</div>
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
                                return (
                                  <td
                                    key={day}
                                    onDragOver={(e) => {
                                      if (viewMode === 'class' && !isFridayBlocked) e.preventDefault();
                                    }}
                                    onDrop={() => {
                                      if (viewMode === 'class' && !isFridayBlocked) {
                                        handleDropSlot(day, period, selectedClass);
                                      }
                                    }}
                                    onClick={() => {
                                      if (viewMode === 'class' && !isFridayBlocked) {
                                        setSlotModal({
                                          day,
                                          period,
                                          className: selectedClass,
                                          currentTeacherId: slot?.teacherId || '',
                                        });
                                      }
                                    }}
                                    className={`p-1.5 border border-slate-200 dark:border-slate-700 align-top ${
                                      isFridayBlocked
                                        ? 'bg-slate-100/70 dark:bg-slate-800/40 text-center text-[10px] text-slate-400'
                                        : viewMode === 'class'
                                        ? 'cursor-pointer hover:bg-teal-500/5'
                                        : ''
                                    }`}
                                  >
                                    {isFridayBlocked ? (
                                      <div className="h-10 flex items-center justify-center">Pulang Awal</div>
                                    ) : slot ? (
                                      <div
                                        draggable={viewMode === 'class' && !slot.locked}
                                        onDragStart={() => setDraggedSlot({ day, period, className: selectedClass })}
                                        onDragEnd={() => setDraggedSlot(null)}
                                        className={`p-2 rounded-lg text-[11px] flex items-start justify-between gap-1 ${
                                          slot.isFixedEvent
                                            ? 'bg-purple-500/15 border border-purple-500/40'
                                            : slot.locked
                                            ? 'bg-amber-500/15 border border-amber-500/40'
                                            : 'bg-teal-500/10 border border-teal-500/30 cursor-grab active:cursor-grabbing'
                                        }`}
                                      >
                                        <div>
                                          <p className="font-bold leading-tight">
                                            {slot.isFixedEvent
                                              ? slot.eventLabel
                                              : viewMode === 'class'
                                              ? teacher?.subject || '-'
                                              : slot.className}
                                          </p>
                                          <p className="text-[10px] text-slate-500 dark:text-slate-400">
                                            {slot.isFixedEvent
                                              ? slot.eventCode || 'TETAP'
                                              : viewMode === 'class'
                                              ? teacher?.code || '-'
                                              : teacher?.subject || '-'}
                                          </p>
                                        </div>
                                        <button
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            handleToggleLockSlot(day, period, slot.className);
                                          }}
                                          className="text-slate-400 hover:text-amber-500"
                                        >
                                          {slot.locked ? (
                                            <Lock className="w-3 h-3 text-amber-500" />
                                          ) : (
                                            <Unlock className="w-3 h-3" />
                                          )}
                                        </button>
                                      </div>
                                    ) : (
                                      <div className="h-10 flex items-center justify-center text-[10px] text-slate-400">
                                        {viewMode === 'class' ? '+ Isi' : '-'}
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
                        ))}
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
                                  onClick={() =>
                                    setSlotModal({
                                      day: selectedMatrixDay,
                                      period: p,
                                      className: cls,
                                      currentTeacherId: sl?.teacherId || '',
                                    })
                                  }
                                  className="p-1.5 border border-slate-200 dark:border-slate-700 text-center cursor-pointer hover:bg-teal-500/10"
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
                                          <div className="text-[9px]">{tc.code}</div>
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
            </div>
          )}

          {/* TAB DATA GURU */}
          {activeTab === 'guru' && (
            <div className="grid lg:grid-cols-3 gap-4">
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
                    <p className="text-[10px] text-slate-500">Avatar inisial otomatis</p>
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
                  placeholder="No. WhatsApp Guru (cth: 081234567890)"
                  value={teacherForm.wa}
                  onChange={(e) => setTeacherForm((p) => ({ ...p, wa: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl text-xs bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                />
                {teacherForm.wa && (() => {
                  const norm = normalizeWa(teacherForm.wa);
                  const valid = norm.length >= 11 && norm.length <= 15;
                  return (
                    <p className={`text-[10px] font-semibold -mt-2 ${valid ? 'text-emerald-500' : 'text-rose-500'}`}>
                      {valid ? `Format valid: +${norm}` : 'Nomor WA kurang tepat (min. 10 digit).'}
                    </p>
                  );
                })()}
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

              <div className="lg:col-span-2 space-y-3">
                {/* Filter & CSV Toolbar */}
                <div className="flex flex-wrap gap-2">
                  <div className="relative flex-1 min-w-[180px]">
                    <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      placeholder="Cari guru / mapel / kode..."
                      value={searchTeacher}
                      onChange={(e) => setSearchTeacher(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                    />
                  </div>
                  <select
                    value={filterSubject}
                    onChange={(e) => setFilterSubject(e.target.value)}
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
                  <button
                    onClick={handleDownloadCsvTemplate}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold bg-slate-200 dark:bg-slate-800"
                  >
                    <Download className="w-3.5 h-3.5" /> Template CSV
                  </button>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold bg-indigo-600 text-white cursor-pointer hover:bg-indigo-700">
                    <Upload className="w-3.5 h-3.5" /> Import CSV
                    <input type="file" accept=".csv" onChange={handleImportCsv} className="hidden" />
                  </label>
                  <button
                    onClick={handleExportRekapJpCsv}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold bg-emerald-600 text-white hover:bg-emerald-700"
                  >
                    <Download className="w-3.5 h-3.5" /> Rekap JP (CSV)
                  </button>
                  <button
                    onClick={() => setShowBroadcastWaModal(true)}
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
                          {t.wa && (
                            <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">
                              WA: +{normalizeWa(t.wa)}
                            </p>
                          )}
                          <div className="flex flex-wrap gap-1 pt-1">
                            <button
                              onClick={() => handleSendTeacherWA(t)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-emerald-600 hover:bg-emerald-700 text-white"
                            >
                              <MessageCircle className="w-3 h-3" /> Kirim WA
                            </button>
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
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB KALENDER */}
          {activeTab === 'kalender' && renderCalendarCard()}

          {/* TAB DEPLOY & PENGATURAN */}
          {activeTab === 'deploy' && (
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
                      <span className="text-[11px] font-semibold text-slate-500">Kontak WA</span>
                      <input
                        value={school.waNumber}
                        onChange={(e) => setSchool((s) => ({ ...s, waNumber: e.target.value }))}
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
                      <span className="text-[11px] font-semibold text-slate-500">5. Semester</span>
                      <select
                        value={semester}
                        onChange={(e) => setSemester(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl font-bold bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                      >
                        <option value="Ganjil">Ganjil</option>
                        <option value="Genap">Genap</option>
                      </select>
                    </label>
                    <label className="block space-y-1">
                      <span className="text-[11px] font-semibold text-slate-500">6. Tahun Pelajaran</span>
                      <input
                        value={schoolYear}
                        onChange={(e) => setSchoolYear(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl font-bold bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                      />
                    </label>
                  </div>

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
                </div>

                {/* Backup & QR Code */}
                <div className="rounded-2xl p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="space-y-2 w-full">
                    <h3 className="font-bold text-sm flex items-center gap-2">
                      <QrCode className={`w-4 h-4 ${accent.text}`} /> Backup Data & QR Tautan
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Simpan seluruh data jadwal, logo, dan guru ke file JSON atau bagikan QR Code ke guru.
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
                    </div>
                  </div>
                  <img
                    src={qrUrl}
                    alt="QR Code Aplikasi"
                    className="w-24 h-24 rounded-xl border border-slate-200 dark:border-slate-700 bg-white p-1 shrink-0"
                  />
                </div>
              </div>
            </div>
          )}
        </main>

        {/* Bottom Navigation Bar (5 menu: Beranda, Jadwal, Guru, Kalender, Deploy) */}
        {!kioskMode && (
          <nav className="no-print fixed bottom-0 left-0 right-0 z-40 bg-slate-950/95 backdrop-blur-md border-t border-teal-500/30 px-2 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))]">
            <div className="max-w-3xl mx-auto grid grid-cols-5 gap-1">
              {[
                { id: 'beranda', label: 'Beranda', icon: Home },
                { id: 'jadwal', label: 'Jadwal', icon: LayoutGrid },
                { id: 'guru', label: 'Guru', icon: Users },
                { id: 'kalender', label: 'Kalender', icon: Calendar },
                { id: 'deploy', label: 'Deploy', icon: Settings },
              ].map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    title={item.label}
                    className={`flex flex-col items-center justify-center py-2 px-1 rounded-2xl text-[11px] font-semibold transition ${
                      active ? `${accent.pill} border` : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Icon className="w-4 h-4 mb-0.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </nav>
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
                          {hasWa ? `+${normalizeWa(t.wa)}` : 'No. WA belum diisi'}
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
                  placeholder="Ketik perintah, menu, atau nama guru..."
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
        {slotModal && (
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
                    return (
                      <button
                        key={t.id}
                        onClick={() => handleSaveManualSlot(t.id)}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold border transition ${
                          slotModal.currentTeacherId === t.id
                            ? 'bg-teal-600 text-white border-teal-600'
                            : conflictSlot
                            ? 'bg-rose-500/10 border-rose-500/50 text-rose-600 dark:text-rose-300'
                            : 'bg-slate-50 dark:bg-slate-800 border-transparent hover:border-teal-500'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span>{t.name} ({t.subject})</span>
                          {conflictSlot && (
                            <span className="shrink-0 inline-flex items-center gap-1 text-[10px] font-bold text-rose-600 dark:text-rose-400">
                              <AlertTriangle className="w-3 h-3" /> Bentrok {conflictSlot.className}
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
        {showCopyPeriodModal && (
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

        {/* Floating WhatsApp CTA + Badge Agenda */}
        <div className="no-print fixed bottom-24 right-4 z-40 flex flex-col items-end gap-2">
          {showWaBubble && (
            <div className="w-64 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs">Info & Bantuan</span>
                <button onClick={() => setShowWaBubble(false)}>
                  <X className="w-3.5 h-3.5 text-slate-400" />
                </button>
              </div>
              <p className="text-[11px] text-slate-500">
                Ada {agendas.length} agenda/pengumuman aktif. Hubungi admin via WhatsApp untuk bantuan.
              </p>
              <a
                href={`https://wa.me/${normalizeWa(school.waNumber)}`}
                target="_blank"
                rel="noreferrer"
                className="block w-full text-center py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700"
              >
                Chat WhatsApp
              </a>
            </div>
          )}
          <button
            onClick={() => setShowWaBubble((v) => !v)}
            className="relative p-3.5 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white shadow-xl transition"
            title="WhatsApp & Notifikasi Agenda"
          >
            <MessageCircle className="w-6 h-6" />
            {agendas.length > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-rose-600 text-white text-[10px] font-black flex items-center justify-center border-2 border-white dark:border-slate-950">
                {agendas.length}
              </span>
            )}
          </button>
        </div>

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