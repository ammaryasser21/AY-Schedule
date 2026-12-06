import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { DAY_NAMES, FALLBACK_PRAYERS, MONTHS_AR } from './constants/brand';
import {
  addDays,
  makeId,
  sortTasksForTimeline,
  startOfSaturdayWeek,
  taskAppliesToDate,
  timeToMinutes,
  toDateKey,
} from './utils/date';
import { createSeedData, normalizeState, safeStorageGet, safeStorageSet } from './utils/storage';
import { useScheduleSync } from './hooks/useScheduleSync';
import { showAppNotification, useClockAndReminders } from './hooks/useClockAndReminders';
import { useInstallPrompt } from './hooks/useInstallPrompt';
import ErrorBoundary from './components/ui/ErrorBoundary';
import JadwaliLogo from './components/ui/JadwaliLogo';
import Icon from './components/ui/Icon';
import Toast from './components/ui/Toast';
import Header from './components/layout/Header';
import WeekStrip from './components/layout/WeekStrip';
import DailyView from './components/planner/DailyView';
import WeeklyView from './components/planner/WeeklyView';
import TaskModal from './components/modals/TaskModal';
import BannerModal from './components/modals/BannerModal';
import AccountModal from './components/modals/AccountModal';
import ImportConfirmModal from './components/modals/ImportConfirmModal';
import ExportStudioModal from './components/modals/ExportStudioModal';
import RemindersModal from './components/modals/RemindersModal';
import SyncConflictModal from './components/modals/SyncConflictModal';
import {
  CAIRO_FALLBACK_LOCATION,
  fetchPrayerTimesForLocation,
  resolveUserLocation,
} from './services/prayerTimes';

const LS_FIRST_TASK_KEY = 'ay-first-task-added-v1';

function PlannerApp() {
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [prayerTimes, setPrayerTimes] = useState(FALLBACK_PRAYERS);
  const [isPrayerFallback, setIsPrayerFallback] = useState(true);
  const [userLocation, setUserLocation] = useState(() => CAIRO_FALLBACK_LOCATION);
  const [hasAddedFirstTask, setHasAddedFirstTask] = useState(
    () => safeStorageGet(LS_FIRST_TASK_KEY) === '1'
  );
  const [activeView, setActiveView] = useState('day');
  const [weekMobileMode, setWeekMobileMode] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth < 768 ? 'list' : 'matrix'
  );
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [notifPerm, setNotifPerm] = useState(() =>
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );
  const [taskModal, setTaskModal] = useState({ open: false, task: null, prefill: null });
  const [bannerModal, setBannerModal] = useState(false);
  const [accountModal, setAccountModal] = useState(false);
  const [exportModal, setExportModal] = useState(false);
  const [remindersModal, setRemindersModal] = useState(false);
  const [pendingImport, setPendingImport] = useState(null);
  const [toast, setToast] = useState(null);
  const fileInputRef = useRef(null);
  const installPrompt = useInstallPrompt();

  const showToast = useCallback((text, kind = 'ok', options = {}) => {
    setToast({
      text,
      kind,
      duration: options.duration ?? 2600,
      action: options.action || null,
      id: Date.now(),
    });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), toast.duration || 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const {
    state,
    updateState,
    session,
    syncStatus,
    syncConflict,
    isResolvingConflict,
    syncFromCloud,
    resolveConflictUseCloud,
    resolveConflictUploadLocal,
    resolveConflictMerge,
    dismissSyncConflict,
    handleAuthSuccess,
    handleSignedOut,
  } = useScheduleSync(showToast);

  const clockText = useClockAndReminders(state.tasks, state.done);

  useEffect(() => {
    let active = true;
    resolveUserLocation().then((loc) => {
      if (active) setUserLocation(loc);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    fetchPrayerTimesForLocation(selectedDate, userLocation).then(({ times, isFallback }) => {
      if (active) {
        setPrayerTimes(times);
        setIsPrayerFallback(isFallback);
      }
    });
    return () => {
      active = false;
    };
  }, [selectedDate, userLocation]);

  const selectedKey = toDateKey(selectedDate);
  const todayKey = toDateKey(new Date());

  const weekDays = useMemo(() => {
    const sat = startOfSaturdayWeek(selectedDate);
    return Array.from({ length: 7 }, (_, i) => addDays(sat, i));
  }, [selectedDate]);

  const dailyTasks = useMemo(
    () => sortTasksForTimeline(state.tasks.filter((t) => taskAppliesToDate(t, selectedDate))),
    [state.tasks, selectedDate]
  );

  const doneTodayIds = state.done[selectedKey] || [];
  const doneCount = dailyTasks.filter((t) => doneTodayIds.includes(t.id)).length;
  const progressPct = dailyTasks.length > 0 ? Math.round((doneCount / dailyTasks.length) * 100) : 0;
  const activeBanner = state.banners[selectedKey] || null;

  const weeklyRows = useMemo(() => {
    const set = new Set();
    let hasUntimed = false;
    weekDays.forEach((dd) => {
      const dk = toDateKey(dd);
      state.tasks.forEach((t) => {
        if (!taskAppliesToDate(t, dd)) return;
        if (categoryFilter !== 'all' && t.category !== categoryFilter) return;
        if (t.time) set.add(t.time);
        else hasUntimed = true;
      });
      if ((categoryFilter === 'all' || categoryFilter === 'match') && state.banners[dk]?.time) {
        set.add(state.banners[dk].time);
      }
    });
    const sorted = Array.from(set).sort((a, b) => (timeToMinutes(a) || 0) - (timeToMinutes(b) || 0));
    if (hasUntimed) sorted.push('__UNTIMED__');
    return sorted;
  }, [weekDays, state.tasks, state.banners, categoryFilter]);

  const toggleDoneForDate = useCallback(
    (dateKey, taskId) => {
      updateState((prev) => {
        const curr = prev.done[dateKey] || [];
        const next = curr.includes(taskId) ? curr.filter((x) => x !== taskId) : [...curr, taskId];
        return { ...prev, done: { ...prev.done, [dateKey]: next } };
      });
    },
    [updateState]
  );

  const toggleDone = (taskId) => toggleDoneForDate(selectedKey, taskId);

  const handleQuickAddTask = (title) => {
    const newTask = {
      id: makeId(),
      title: title.trim().slice(0, 80),
      subtitle: '',
      time: null,
      customTimeLabel: null,
      category: 'study',
      repeat: 'once',
      days: [],
      date: selectedKey,
    };
    updateState((prev) => ({
      ...prev,
      tasks: [...prev.tasks, newTask],
    }));
    if (!hasAddedFirstTask) {
      setHasAddedFirstTask(true);
      safeStorageSet(LS_FIRST_TASK_KEY, '1');
    }
    showToast('تمت إضافة المهمة');
  };

  const handleLoadDemoTasks = () => {
    const demo = createSeedData();
    updateState((prev) => ({
      ...prev,
      tasks: [...prev.tasks, ...demo.tasks.filter((d) => !prev.tasks.some((t) => t.id === d.id))],
      weeklyNotes: prev.weeklyNotes.length > 0 ? prev.weeklyNotes : demo.weeklyNotes,
    }));
    showToast('تم تحميل أمثلة جاهزة');
  };

  const hasSeedTasks = useMemo(
    () => state.tasks.some((t) => typeof t.id === 'string' && t.id.startsWith('seed_')),
    [state.tasks]
  );

  const handleClearSeedTasks = () => {
    const removedSeeds = [];
    state.tasks.forEach((t, idx) => {
      if (typeof t.id === 'string' && t.id.startsWith('seed_')) {
        removedSeeds.push({ task: t, index: idx });
      }
    });
    if (removedSeeds.length === 0) return;

    updateState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => !(typeof t.id === 'string' && t.id.startsWith('seed_'))),
    }));

    showToast('تم مسح المهام التجريبية', 'ok', {
      duration: 5000,
      action: {
        label: 'تراجع',
        onClick: () => {
          updateState((prev) => {
            const nextTasks = [...prev.tasks];
            for (const { task, index } of removedSeeds) {
              if (nextTasks.some((x) => x.id === task.id)) continue;
              const insertAt = Math.min(Math.max(0, index), nextTasks.length);
              nextTasks.splice(insertAt, 0, task);
            }
            return { ...prev, tasks: nextTasks };
          });
          showToast('تمت استعادة المهام التجريبية');
        },
      },
    });
  };

  const anyModalOpen =
    taskModal.open ||
    bannerModal ||
    accountModal ||
    exportModal ||
    remindersModal ||
    Boolean(pendingImport) ||
    Boolean(syncConflict);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (anyModalOpen || e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) {
        return;
      }
      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        setTaskModal({ open: true, task: null, prefill: null });
      } else if (e.key === 't' || e.key === 'T') {
        e.preventDefault();
        setSelectedDate(new Date());
      } else if (e.key === '1') {
        setActiveView('day');
      } else if (e.key === '2') {
        setActiveView('week');
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setSelectedDate((prev) => addDays(prev, 1));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setSelectedDate((prev) => addDays(prev, -1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [anyModalOpen]);

  const handleSaveTask = (taskPayload, isEdit) => {
    updateState((prev) => ({
      ...prev,
      tasks: isEdit
        ? prev.tasks.map((t) => (t.id === taskPayload.id ? taskPayload : t))
        : [...prev.tasks, taskPayload],
    }));
    setTaskModal({ open: false, task: null, prefill: null });
    if (!isEdit && !hasAddedFirstTask) {
      setHasAddedFirstTask(true);
      safeStorageSet(LS_FIRST_TASK_KEY, '1');
    }
    showToast(isEdit ? 'تم تحديث المهمة' : 'تمت إضافة المهمة');
  };

  const handleDeleteTask = (taskId) => {
    const originalIndex = state.tasks.findIndex((t) => t.id === taskId);
    if (originalIndex === -1) return;
    const deletedTask = state.tasks[originalIndex];

    updateState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
    }));
    setTaskModal({ open: false, task: null, prefill: null });

    showToast(`تم حذف «${deletedTask.title}»`, 'ok', {
      duration: 5000,
      action: {
        label: 'تراجع',
        onClick: () => {
          updateState((prev) => {
            if (prev.tasks.some((t) => t.id === deletedTask.id)) return prev;
            const nextTasks = [...prev.tasks];
            const insertAt = Math.min(Math.max(0, originalIndex), nextTasks.length);
            nextTasks.splice(insertAt, 0, deletedTask);
            return { ...prev, tasks: nextTasks };
          });
          showToast('تمت استعادة المهمة');
        },
      },
    });
  };

  const handleSaveBanner = (bannerObj) => {
    updateState((prev) => {
      const next = { ...prev.banners };
      if (!bannerObj || !bannerObj.title.trim()) delete next[selectedKey];
      else next[selectedKey] = bannerObj;
      return { ...prev, banners: next };
    });
    setBannerModal(false);
    showToast(bannerObj?.title?.trim() ? 'تم حفظ الحدث المميز' : 'تمت إزالة البانر');
  };

  const handleAddNote = (txt) => {
    updateState((prev) => ({
      ...prev,
      weeklyNotes: [...prev.weeklyNotes, txt],
    }));
    showToast('تمت إضافة الملاحظة');
  };

  const handleDeleteNote = (idx) => {
    updateState((prev) => ({
      ...prev,
      weeklyNotes: prev.weeklyNotes.filter((_, i) => i !== idx),
    }));
  };

  const handleRequestNotif = async () => {
    if (typeof Notification === 'undefined') return showToast('المتصفح لا يدعم التنبيهات', 'err');
    const perm = await Notification.requestPermission();
    setNotifPerm(perm);
    showToast(perm === 'granted' ? 'تم تفعيل التنبيهات' : 'التنبيهات مغلقة من إعدادات المتصفح');
  };

  const handleTestNotif = async () => {
    const ok = await showAppNotification('جدولي — تنبيه تجريبي', {
      body: 'التنبيهات تعمل بنجاح! اضغط على التنبيه للعودة إلى جدولك.',
      tag: 'jadwali-test-notif',
    });
    showToast(ok ? 'تم إرسال التنبيه التجريبي' : 'تعذر إرسال التنبيه — تحقق من إعدادات المتصفح', ok ? 'ok' : 'err');
  };

  const handleInstallApp = async () => {
    const outcome = await installPrompt.triggerInstall();
    if (outcome === 'accepted') {
      showToast('تمت إضافة جدولي إلى الشاشة الرئيسية');
    } else if (outcome === 'unavailable') {
      setRemindersModal(true);
    }
  };

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jadwali-backup-${todayKey}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('تم تصدير النسخة الاحتياطية JSON');
  };

  const handleImportJSON = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.tasks)) {
          throw new Error('Invalid JSON');
        }
        const sanitized = normalizeState(parsed);
        setPendingImport(sanitized);
      } catch {
        showToast('ملف النسخة الاحتياطية غير صالح', 'err');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const weekRangeLabel = `${weekDays[0].getDate()}/${weekDays[0].getMonth() + 1} – ${weekDays[6].getDate()}/${weekDays[6].getMonth() + 1}/${weekDays[6].getFullYear()}`;

  const weekStripNode = (
    <WeekStrip
      weekDays={weekDays}
      selectedDate={selectedDate}
      selectedKey={selectedKey}
      todayKey={todayKey}
      tasks={state.tasks}
      weekRangeLabel={weekRangeLabel}
      onSelectDate={setSelectedDate}
      activeView={activeView}
      doneCount={doneCount}
      totalCount={dailyTasks.length}
      progressPct={progressPct}
    />
  );

  return (
    <div
      dir="rtl"
      lang="ar"
      className="min-h-screen w-full max-w-[100vw] overflow-x-hidden ay-blueprint-bg text-[#F4F3EF] selection:bg-[#FF4F00] selection:text-[#0A0A09] pb-[calc(6.5rem+env(safe-area-inset-bottom))] md:pb-12"
    >
      <Header
        clockText={clockText}
        syncStatus={syncStatus}
        activeView={activeView}
        setActiveView={setActiveView}
        notifPerm={notifPerm}
        onNewTask={() => setTaskModal({ open: true, task: null, prefill: null })}
        onOpenExport={() => setExportModal(true)}
        onOpenReminders={() => setRemindersModal(true)}
        onOpenAccount={() => setAccountModal(true)}
      />

      <main className="max-w-6xl mx-auto px-3 sm:px-6 pt-2.5 sm:pt-4 space-y-2.5 sm:space-y-4 min-w-0">
        {/* Mobile non-sticky view switcher (scrolls away cleanly instead of consuming sticky viewport) */}
        <div className="md:hidden grid grid-cols-2 border border-[#262623] bg-[#10100E]">
          <button
            type="button"
            onClick={() => setActiveView('day')}
            aria-pressed={activeView === 'day'}
            className={`flex items-center justify-center gap-1.5 min-h-[44px] px-2 text-xs font-bold transition-colors cursor-pointer ${
              activeView === 'day'
                ? 'bg-[#F4F3EF] text-[#0A0A09]'
                : 'text-[#8E8D86] hover:text-[#F4F3EF]'
            }`}
          >
            <Icon name="calendar" size={14} />
            <span>اليوم</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveView('week')}
            aria-pressed={activeView === 'week'}
            className={`flex items-center justify-center gap-1.5 min-h-[44px] px-2 text-xs font-bold border-r border-[#262623] transition-colors cursor-pointer ${
              activeView === 'week'
                ? 'bg-[#F4F3EF] text-[#0A0A09]'
                : 'text-[#8E8D86] hover:text-[#F4F3EF]'
            }`}
          >
            <Icon name="grid" size={14} />
            <span>الأسبوع</span>
          </button>
        </div>

        {hasAddedFirstTask && !installPrompt.isStandalone && !installPrompt.dismissed && (
          <section
            aria-label="تثبيت التطبيق على الشاشة الرئيسية"
            className="bg-[#10100E] border border-[#262623] border-r-[3px] border-r-[#FF4F00] px-3 py-1.5 flex items-center justify-between gap-2 min-w-0"
          >
            <p className="text-xs font-bold text-[#F4F3EF] leading-snug min-w-0 flex-1">
              أضف «جدولي» للشاشة الرئيسية للوصول السريع والعمل بدون إنترنت.
            </p>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={installPrompt.canInstallNatively ? handleInstallApp : () => setRemindersModal(true)}
                className="min-h-[44px] px-3 bg-[#0A0A09] border border-[#262623] hover:border-[#FF4F00] text-xs font-bold text-[#FF4F00] cursor-pointer"
              >
                {installPrompt.canInstallNatively ? 'تثبيت' : 'الطريقة'}
              </button>
              <button
                type="button"
                onClick={installPrompt.dismissHint}
                className="w-11 h-11 flex items-center justify-center text-[#8E8D86] hover:text-[#F4F3EF] cursor-pointer"
                aria-label="إخفاء التلميح"
              >
                <Icon name="close" size={16} />
              </button>
            </div>
          </section>
        )}

        {activeView === 'day' ? (
          <DailyView
            weekStripSlot={weekStripNode}
            selectedDate={selectedDate}
            selectedKey={selectedKey}
            todayKey={todayKey}
            dailyTasks={dailyTasks}
            doneTodayIds={doneTodayIds}
            doneCount={doneCount}
            progressPct={progressPct}
            prayerTimes={prayerTimes}
            isPrayerFallback={isPrayerFallback}
            activeBanner={activeBanner}
            weeklyNotes={state.weeklyNotes}
            hasSeedTasks={hasSeedTasks}
            onToggleDone={toggleDone}
            onEditTask={(task) => setTaskModal({ open: true, task, prefill: null })}
            onQuickAddTask={handleQuickAddTask}
            onLoadDemoTasks={handleLoadDemoTasks}
            onClearSeedTasks={handleClearSeedTasks}
            onOpenBanner={() => setBannerModal(true)}
            onAddNote={handleAddNote}
            onDeleteNote={handleDeleteNote}
            onNavigateDay={(delta) => setSelectedDate((prev) => addDays(prev, delta))}
            locationLabel={userLocation.label}
          />
        ) : (
          <>
            {weekStripNode}
            <WeeklyView
              weekDays={weekDays}
              todayKey={todayKey}
              weekRangeLabel={weekRangeLabel}
              weeklyRows={weeklyRows}
              weekMobileMode={weekMobileMode}
              setWeekMobileMode={setWeekMobileMode}
              categoryFilter={categoryFilter}
              setCategoryFilter={setCategoryFilter}
              state={state}
              onSelectDay={(dd) => {
                setSelectedDate(dd);
                setActiveView('day');
              }}
              onToggleDoneForDate={toggleDoneForDate}
              onEditTask={(task) => setTaskModal({ open: true, task, prefill: null })}
              onCreatePrefillTask={(prefill) => setTaskModal({ open: true, task: null, prefill })}
              onOpenBannerForDay={(dd) => {
                setSelectedDate(dd);
                setBannerModal(true);
              }}
              onAddNote={handleAddNote}
              onDeleteNote={handleDeleteNote}
            />
          </>
        )}
      </main>

      <footer className="max-w-6xl mx-auto px-3 sm:px-6 pt-10 pb-4 flex items-center justify-center">
        <div
          dir="ltr"
          className="inline-flex items-center gap-2 font-mono-ay text-xs tracking-widest text-[#8E8D86]"
        >
          <JadwaliLogo size={20} />
          <span>
            Made By{' '}
            <a
              href="https://ammar-dev-protofolio.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#FF4F00] font-bold hover:underline"
            >
              Ammar Yasser
            </a>
          </span>
        </div>
      </footer>

      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        className="hidden"
        onChange={handleImportJSON}
      />

      {taskModal.open && (
        <TaskModal
          initialTask={taskModal.task}
          prefill={taskModal.prefill}
          defaultDate={selectedKey}
          onClose={() => setTaskModal({ open: false, task: null, prefill: null })}
          onSave={handleSaveTask}
          onDelete={handleDeleteTask}
        />
      )}

      {bannerModal && (
        <BannerModal
          initialBanner={activeBanner}
          dateLabel={`${DAY_NAMES[selectedDate.getDay()]} ${selectedDate.getDate()} ${MONTHS_AR[selectedDate.getMonth()]}`}
          onClose={() => setBannerModal(false)}
          onSave={handleSaveBanner}
        />
      )}

      {accountModal && (
        <AccountModal
          session={session}
          syncStatus={syncStatus}
          onAuthSuccess={handleAuthSuccess}
          onSignedOut={handleSignedOut}
          onManualSync={() => syncFromCloud(session, false)}
          onExportJSON={handleExportJSON}
          onImportJSON={() => fileInputRef.current?.click()}
          onClose={() => setAccountModal(false)}
          onToast={showToast}
        />
      )}

      {pendingImport && (
        <ImportConfirmModal
          taskCount={pendingImport.tasks.length}
          onExportFirst={handleExportJSON}
          onConfirm={() => {
            updateState(pendingImport);
            setPendingImport(null);
            showToast('تم استرجاع النسخة الاحتياطية بنجاح');
          }}
          onClose={() => setPendingImport(null)}
        />
      )}

      {exportModal && (
        <ExportStudioModal
          selectedDate={selectedDate}
          state={state}
          prayerTimes={prayerTimes}
          onClose={() => setExportModal(false)}
          onToast={showToast}
        />
      )}

      {remindersModal && (
        <RemindersModal
          notifPerm={notifPerm}
          onRequestNotif={handleRequestNotif}
          onTestNotif={handleTestNotif}
          installPrompt={installPrompt}
          onInstallApp={handleInstallApp}
          onClose={() => setRemindersModal(false)}
        />
      )}

      {syncConflict && (
        <SyncConflictModal
          conflict={syncConflict}
          isResolving={isResolvingConflict}
          onUseCloud={resolveConflictUseCloud}
          onUploadLocal={resolveConflictUploadLocal}
          onMerge={resolveConflictMerge}
          onClose={dismissSyncConflict}
        />
      )}

      {/* Compact corner "+" CTA on mobile with safe-area clearance */}
      <button
        type="button"
        onClick={() => setTaskModal({ open: true, task: null, prefill: null })}
        className="md:hidden fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] left-4 z-30 w-[52px] h-[52px] bg-[#FF4F00] hover:bg-[#FF5A1F] text-[#0A0A09] flex items-center justify-center border border-[#0A0A09] cursor-pointer"
        aria-label="إضافة مهمة جديدة"
        title="مهمة جديدة"
      >
        <Icon name="plus" size={22} />
      </button>

      <Toast toast={toast} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <PlannerApp />
    </ErrorBoundary>
  );
}