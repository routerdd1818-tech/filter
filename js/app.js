import {
  PRESET_BRANDS,
  FILM_PRESETS,
  LIGHT_LEAKS,
  BLUR_MODES,
  FONT_STYLES,
  normalizeCustomPreset,
  getPresetById,
} from './presets.js';
import { parseExifFromFile } from './exif.js';
import { analyzeImage, extractPalette } from './analyzer.js';
import { parseCubeLut } from './lut.js';
import { saveDraft, loadDraft, clearDraft, saveLut, loadAllLuts, deleteLut } from './draft.js';
import { FilmEngine } from './engine.js';
import {
  STICKER_CATALOG,
  STICKER_COLORS,
  isEditableStickerType,
  hitTestSticker,
  renderStickerPreviewDataUrl,
} from './stickers.js';
import {
  ASPECT_OPTIONS,
  PAPER_THEMES,
  FREE_FRAME_STYLES,
  TEMPLATES,
  getTemplateById,
  defaultFreeItem,
  getCanvasDimensions,
  renderTemplate,
  sliceCarouselCanvas,
} from './templates.js';
import { createSamplePhotos } from './samples.js';

const PREFS_KEY = 'koma.prefs.v1';
const CUSTOM_PRESETS_KEY = 'koma.customPresets.v1';
const LEGACY_RECIPES_KEY = 'koma.recipes.v1';
const MAX_HISTORY = 30;

const engine = new FilmEngine();

const state = {
  photos: [], // { source, width, height, autoParams, exif, gradedCache, gradeKey, palette, draftBlob }
  presetId: 'fuji-sora',
  activeBrand: 'all',
  activeDialParam: 'exposure',
  customPresets: [],
  lutPresets: [], // loaded from IndexedDB
  editingPresetId: null,
  draftAutoSave: true,
  pendingDraft: null,
  tune: {
    autoEnabled: true,
    autoStrength: 0.75,
    filmStrength: 0.85,
    exposure: 0,
    warmth: 0,
    grain: 0.12,
    vignette: 0.18,
    halation: 0.0,
    leakMode: 0,
    leakStrength: 0.55,
    blurMode: 0,
    blurStrength: 0.40,
    dateStamp: false,
  },
  templateId: 'full',
  aspectId: '4:5',
  layoutAdjustOpen: false,
  layoutOpts: {
    paper: 'white',
    fontId: 'auto',
    freeFrame: 'white',
    marginScale: 50,
    gapScale: 50,
    cornerRadius: 0,
    duoDirection: 'horizontal',
    boothMode: '1x4',
    carouselSlices: 2,
    caption: '',
    pickedSlots: [0],
  },
  slotTransforms: {}, // { [slotIdx]: { zoom, panX, panY, rotation, fx, fy, scale, rot, z, expOffset, warmthOffset } }
  selectedSlot: 0,
  slotRects: [],
  stickers: [], // { id, typeId, x, y, scale, rotation, customText, color }
  selectedStickerId: null,
  stickerBoxes: [],
  comparing: false,
  replaceSlotIndex: null,
  exportMode: 'collage', // 'collage' | 'batch'
  exportFiles: [],
  exportUrls: [],
  history: [],
  historyIndex: -1,
};

// DOM References
const el = {
  stage: document.getElementById('stage'),
  stageCanvas: document.getElementById('stageCanvas'),
  canvasWrap: document.getElementById('canvasWrap'),
  stageBadge: document.getElementById('stageBadge'),
  emptyState: document.getElementById('emptyState'),
  draftBanner: document.getElementById('draftBanner'),
  draftBannerText: document.getElementById('draftBannerText'),
  btnRestoreDraft: document.getElementById('btnRestoreDraft'),
  btnClearDraftBanner: document.getElementById('btnClearDraftBanner'),

  slotBar: document.getElementById('slotBar'),
  slotLabel: document.getElementById('slotLabel'),
  btnSlotReplace: document.getElementById('btnSlotReplace'),
  btnSlotZoomOut: document.getElementById('btnSlotZoomOut'),
  btnSlotZoomIn: document.getElementById('btnSlotZoomIn'),
  btnSlotRotLeft: document.getElementById('btnSlotRotLeft'),
  btnSlotRotRight: document.getElementById('btnSlotRotRight'),
  btnSlotOrder: document.getElementById('btnSlotOrder'),
  btnSlotPickMark: document.getElementById('btnSlotPickMark'),
  btnSlotDelete: document.getElementById('btnSlotDelete'),
  btnSlotReset: document.getElementById('btnSlotReset'),

  btnUndo: document.getElementById('btnUndo'),
  btnRedo: document.getElementById('btnRedo'),
  btnPickPhotos: document.getElementById('btnPickPhotos'),
  btnCameraShoot: document.getElementById('btnCameraShoot'),
  btnEmptyShoot: document.getElementById('btnEmptyShoot'),
  btnEmptyPick: document.getElementById('btnEmptyPick'),
  btnLoadSamples: document.getElementById('btnLoadSamples'),
  btnCompare: document.getElementById('btnCompare'),
  btnExport: document.getElementById('btnExport'),

  lcdFilmBadge: document.getElementById('lcdFilmBadge'),
  lcdFilmText: document.getElementById('lcdFilmText'),
  evMeter: document.getElementById('evMeter'),
  evNeedle: document.getElementById('evNeedle'),
  evReadout: document.getElementById('evReadout'),
  shutterCurtain: document.getElementById('shutterCurtain'),

  fileInputMulti: document.getElementById('fileInputMulti'),
  fileInputSingle: document.getElementById('fileInputSingle'),
  fileInputCamera: document.getElementById('fileInputCamera'),
  fileInputPreset: document.getElementById('fileInputPreset'),

  btnAutoToggle: document.getElementById('btnAutoToggle'),
  autoStatusText: document.getElementById('autoStatusText'),
  sliderFilmStrength: document.getElementById('sliderFilmStrength'),
  valFilmStrength: document.getElementById('valFilmStrength'),
  btnNewPreset: document.getElementById('btnNewPreset'),
  btnImportPreset: document.getElementById('btnImportPreset'),
  brandStrip: document.getElementById('brandStrip'),
  presetStrip: document.getElementById('presetStrip'),

  qMenuGrid: document.getElementById('qMenuGrid'),
  dialParamTitle: document.getElementById('dialParamTitle'),
  dialReadout: document.getElementById('dialReadout'),
  btnDialZero: document.getElementById('btnDialZero'),
  dialWheelWrap: document.getElementById('dialWheelWrap'),
  dialTicks: document.getElementById('dialTicks'),
  cameraDialRange: document.getElementById('cameraDialRange'),

  blurPicker: document.getElementById('blurPicker'),
  leakPicker: document.getElementById('leakPicker'),
  chkDateStamp: document.getElementById('chkDateStamp'),
  chkDraftAutoSave: document.getElementById('chkDraftAutoSave'),
  btnResetTune: document.getElementById('btnResetTune'),

  aspectPicker: document.getElementById('aspectPicker'),
  btnToggleLayoutAdjust: document.getElementById('btnToggleLayoutAdjust'),
  selectFont: document.getElementById('selectFont'),
  layoutOptions: document.getElementById('layoutOptions'),
  layoutAdjustPanel: document.getElementById('layoutAdjustPanel'),
  sliderMargin: document.getElementById('sliderMargin'),
  valMargin: document.getElementById('valMargin'),
  sliderGap: document.getElementById('sliderGap'),
  valGap: document.getElementById('valGap'),
  sliderRadius: document.getElementById('sliderRadius'),
  valRadius: document.getElementById('valRadius'),
  sliderPhotoSize: document.getElementById('sliderPhotoSize'),
  valPhotoSize: document.getElementById('valPhotoSize'),
  sliderPhotoAngle: document.getElementById('sliderPhotoAngle'),
  valPhotoAngle: document.getElementById('valPhotoAngle'),
  lblSlotExp: document.getElementById('lblSlotExp'),
  sliderSlotExp: document.getElementById('sliderSlotExp'),
  valSlotExp: document.getElementById('valSlotExp'),
  lblSlotWarmth: document.getElementById('lblSlotWarmth'),
  sliderSlotWarmth: document.getElementById('sliderSlotWarmth'),
  valSlotWarmth: document.getElementById('valSlotWarmth'),
  btnResetLayoutAdjust: document.getElementById('btnResetLayoutAdjust'),
  templateStrip: document.getElementById('templateStrip'),

  btnAddTextBox: document.getElementById('btnAddTextBox'),
  stickerHint: document.getElementById('stickerHint'),
  stickerActiveSliders: document.getElementById('stickerActiveSliders'),
  sliderStickerSize: document.getElementById('sliderStickerSize'),
  valStickerSize: document.getElementById('valStickerSize'),
  sliderStickerAngle: document.getElementById('sliderStickerAngle'),
  valStickerAngle: document.getElementById('valStickerAngle'),
  btnClearStickers: document.getElementById('btnClearStickers'),
  stickerEditRow: document.getElementById('stickerEditRow'),
  inputStickerText: document.getElementById('inputStickerText'),
  stickerColorPicker: document.getElementById('stickerColorPicker'),
  stickerStrip: document.getElementById('stickerStrip'),

  exportDialog: document.getElementById('exportDialog'),
  exportTitle: document.getElementById('exportTitle'),
  exportModeRow: document.getElementById('exportModeRow'),
  btnExportModeCollage: document.getElementById('btnExportModeCollage'),
  btnExportModeBatch: document.getElementById('btnExportModeBatch'),
  exportPreviewGrid: document.getElementById('exportPreviewGrid'),
  exportMeta: document.getElementById('exportMeta'),
  btnCloseExport: document.getElementById('btnCloseExport'),
  btnShareFiles: document.getElementById('btnShareFiles'),
  btnDownloadFiles: document.getElementById('btnDownloadFiles'),

  presetDialog: document.getElementById('presetDialog'),
  presetDialogTitle: document.getElementById('presetDialogTitle'),
  presetForm: document.getElementById('presetForm'),
  btnClosePreset: document.getElementById('btnClosePreset'),
  btnExportPresetJson: document.getElementById('btnExportPresetJson'),
  cpName: document.getElementById('cpName'),
  cpTag: document.getElementById('cpTag'),
  cpIsBW: document.getElementById('cpIsBW'),
  cpExposure: document.getElementById('cpExposure'),
  cpContrast: document.getElementById('cpContrast'),
  cpSaturation: document.getElementById('cpSaturation'),
  cpWarmth: document.getElementById('cpWarmth'),
  cpHighlights: document.getElementById('cpHighlights'),
  cpShadows: document.getElementById('cpShadows'),
  cpBlackPoint: document.getElementById('cpBlackPoint'),
  cpFade: document.getElementById('cpFade'),
  cpGrain: document.getElementById('cpGrain'),
  cpVignette: document.getElementById('cpVignette'),
  vCpExposure: document.getElementById('vCpExposure'),
  vCpContrast: document.getElementById('vCpContrast'),
  vCpSaturation: document.getElementById('vCpSaturation'),
  vCpWarmth: document.getElementById('vCpWarmth'),
  vCpHighlights: document.getElementById('vCpHighlights'),
  vCpShadows: document.getElementById('vCpShadows'),
  vCpBlackPoint: document.getElementById('vCpBlackPoint'),
  vCpFade: document.getElementById('vCpFade'),
  vCpGrain: document.getElementById('vCpGrain'),
  vCpVignette: document.getElementById('vCpVignette'),

  toast: document.getElementById('toast'),
};

let toastTimer = null;
function showToast(msg) {
  el.toast.textContent = msg;
  el.toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.toast.hidden = true;
  }, 2200);
}

function getAllCustomAndLuts() {
  return [...state.lutPresets, ...state.customPresets];
}

function getActivePreset() {
  return getPresetById(state.presetId, getAllCustomAndLuts());
}

function getActiveLut() {
  const p = getActivePreset();
  return p && p.isLut && p.rgba ? p : null;
}

function getSelectedSticker() {
  if (!state.selectedStickerId) return null;
  return state.stickers.find((s) => s.id === state.selectedStickerId) || null;
}

// --- Undo / Redo History ---
function captureSnapshot() {
  return JSON.stringify({
    presetId: state.presetId,
    tune: state.tune,
    templateId: state.templateId,
    aspectId: state.aspectId,
    layoutOpts: state.layoutOpts,
    slotTransforms: state.slotTransforms,
    stickers: state.stickers,
  });
}

function updateUndoRedoButtons() {
  const hasPhotos = state.photos.length > 0;
  el.btnUndo.hidden = !hasPhotos;
  el.btnRedo.hidden = !hasPhotos;
  el.btnUndo.disabled = state.historyIndex <= 0;
  el.btnRedo.disabled = state.historyIndex >= state.history.length - 1;
}

function pushHistory() {
  if (!state.photos.length) return;
  const snap = captureSnapshot();
  if (state.historyIndex >= 0 && state.history[state.historyIndex] === snap) {
    updateUndoRedoButtons();
    return;
  }
  state.history = state.history.slice(0, state.historyIndex + 1);
  state.history.push(snap);
  if (state.history.length > MAX_HISTORY) {
    state.history.shift();
  }
  state.historyIndex = state.history.length - 1;
  updateUndoRedoButtons();
  scheduleDraftSave();
}

function applySnapshot(snapStr) {
  try {
    const snap = JSON.parse(snapStr);
    state.presetId = snap.presetId;
    state.tune = { ...state.tune, ...snap.tune };
    state.templateId = snap.templateId;
    state.aspectId = snap.aspectId;
    state.layoutOpts = { ...state.layoutOpts, ...snap.layoutOpts };
    state.slotTransforms = snap.slotTransforms || {};
    state.stickers = snap.stickers || [];
    if (state.selectedStickerId && !state.stickers.some((s) => s.id === state.selectedStickerId)) {
      state.selectedStickerId = null;
    }
    syncControlsFromState();
    renderPresetStrip();
    renderTemplateStrip();
    renderAspectPicker();
    renderLayoutOptions();
    scheduleRender();
    scheduleDraftSave();
  } catch {
    // Ignore malformed snapshot
  }
}

function undo() {
  if (state.historyIndex <= 0) return;
  state.historyIndex--;
  applySnapshot(state.history[state.historyIndex]);
  updateUndoRedoButtons();
  showToast('已復原一步');
}

function redo() {
  if (state.historyIndex >= state.history.length - 1) return;
  state.historyIndex++;
  applySnapshot(state.history[state.historyIndex]);
  updateUndoRedoButtons();
  showToast('已重做一步');
}

// --- IndexedDB Draft Auto-Save & Recovery ---
let draftSaveTimer = null;
function scheduleDraftSave() {
  if (!state.draftAutoSave || !state.photos.length) return;
  clearTimeout(draftSaveTimer);
  draftSaveTimer = setTimeout(() => {
    persistDraftNow().catch(() => {});
  }, 850);
}

async function canvasToDraftBlob(canvas) {
  const maxDraft = 1280;
  const scale = Math.min(1, maxDraft / Math.max(canvas.width, canvas.height));
  let target = canvas;
  if (scale < 1) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(canvas.width * scale));
    c.height = Math.max(1, Math.round(canvas.height * scale));
    c.getContext('2d').drawImage(canvas, 0, 0, c.width, c.height);
    target = c;
  }
  return new Promise((resolve) => target.toBlob(resolve, 'image/jpeg', 0.84));
}

async function persistDraftNow() {
  if (!state.draftAutoSave || !state.photos.length) return;
  const photoBlobs = [];
  const exifs = [];
  for (const p of state.photos) {
    if (!p.draftBlob) {
      p.draftBlob = await canvasToDraftBlob(p.source);
    }
    photoBlobs.push(p.draftBlob);
    exifs.push(p.exif);
  }
  await saveDraft({
    savedAt: Date.now(),
    photoCount: photoBlobs.length,
    photoBlobs,
    exifs,
    snapshot: captureSnapshot(),
  });
}

async function checkPendingDraft() {
  const draft = await loadDraft();
  if (draft && Array.isArray(draft.photoBlobs) && draft.photoBlobs.length > 0) {
    state.pendingDraft = draft;
    el.draftBannerText.textContent = `發現上次草稿（${draft.photoBlobs.length} 張照片）`;
    el.draftBanner.hidden = false;
  } else {
    state.pendingDraft = null;
    el.draftBanner.hidden = true;
  }
}

async function restorePendingDraft() {
  const draft = state.pendingDraft;
  if (!draft || !draft.photoBlobs?.length) return;
  showToast('正在恢復草稿…');
  try {
    const restored = [];
    for (let i = 0; i < draft.photoBlobs.length; i++) {
      const blob = draft.photoBlobs[i];
      const item = await decodeImageFile(blob, draft.exifs?.[i] || null);
      item.draftBlob = blob;
      restored.push(item);
    }
    state.photos = restored;
    state.pendingDraft = null;
    el.draftBanner.hidden = true;
    state.history = [];
    state.historyIndex = -1;
    if (draft.snapshot) {
      applySnapshot(draft.snapshot);
    }
    pushHistory();
    triggerShutterBlink();
    showToast(`已恢復 ${restored.length} 張草稿`);
  } catch (err) {
    console.error('Draft restore failed:', err);
    showToast('草稿恢復失敗');
  }
}

// --- Persistence (localStorage prefs & custom presets) ---
function loadStorage() {
  try {
    const rawCustom = localStorage.getItem(CUSTOM_PRESETS_KEY);
    if (rawCustom) {
      const list = JSON.parse(rawCustom);
      if (Array.isArray(list)) {
        state.customPresets = list.map((item) => normalizeCustomPreset(item)).filter(Boolean);
      }
    }

    const rawLegacy = localStorage.getItem(LEGACY_RECIPES_KEY);
    if (rawLegacy) {
      const oldList = JSON.parse(rawLegacy);
      if (Array.isArray(oldList) && oldList.length) {
        for (const old of oldList) {
          const base = getPresetById(old.presetId);
          const merged = normalizeCustomPreset({
            ...base,
            id: `custom-mig-${old.id || Date.now()}`,
            name: old.name,
            tag: '自訂底片檔',
            exposure: (base.exposure || 0) + (old.tune?.exposure || 0),
            warmth: (base.warmth || 0) + (old.tune?.warmth || 0),
            grain: old.tune?.grain ?? base.grain,
            vignette: old.tune?.vignette ?? base.vignette,
            halation: old.tune?.halation ?? base.halation,
            leakMode: old.tune?.leakMode || 0,
            leakStrength: old.tune?.leakStrength || 0.55,
          });
          if (merged && !state.customPresets.some((p) => p.id === merged.id)) {
            state.customPresets.push(merged);
          }
        }
        saveCustomPresets();
      }
      localStorage.removeItem(LEGACY_RECIPES_KEY);
    }

    const rawPrefs = localStorage.getItem(PREFS_KEY);
    if (rawPrefs) {
      const p = JSON.parse(rawPrefs);
      if (p.presetId) state.presetId = p.presetId;
      if (p.aspectId) state.aspectId = p.aspectId;
      if (p.templateId) state.templateId = p.templateId;
      if (p.fontId) state.layoutOpts.fontId = p.fontId;
      if (typeof p.autoEnabled === 'boolean') state.tune.autoEnabled = p.autoEnabled;
      if (typeof p.autoStrength === 'number') state.tune.autoStrength = p.autoStrength;
      if (typeof p.filmStrength === 'number') state.tune.filmStrength = p.filmStrength;
      if (typeof p.draftAutoSave === 'boolean') state.draftAutoSave = p.draftAutoSave;
    }
  } catch {
    // Ignore storage access errors
  }
}

function savePrefs() {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify({
      presetId: state.presetId,
      aspectId: state.aspectId,
      templateId: state.templateId,
      fontId: state.layoutOpts.fontId,
      autoEnabled: state.tune.autoEnabled,
      autoStrength: state.tune.autoStrength,
      filmStrength: state.tune.filmStrength,
      draftAutoSave: state.draftAutoSave,
    }));
  } catch {
    // Ignore
  }
}

function saveCustomPresets() {
  try {
    localStorage.setItem(CUSTOM_PRESETS_KEY, JSON.stringify(state.customPresets));
  } catch {
    showToast('無法儲存至本機空間');
  }
}

// --- Image Loading ---
async function decodeImageFile(file, existingExif = null) {
  const exif = existingExif || await parseExifFromFile(file);
  let source;
  let width;
  let height;

  if (typeof createImageBitmap === 'function') {
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const maxWork = 2800;
    const scale = Math.min(1, maxWork / Math.max(bmp.width, bmp.height));
    width = Math.max(1, Math.round(bmp.width * scale));
    height = Math.max(1, Math.round(bmp.height * scale));
    const c = document.createElement('canvas');
    c.width = width;
    c.height = height;
    c.getContext('2d').drawImage(bmp, 0, 0, width, height);
    bmp.close();
    source = c;
  } else {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((resolve, reject) => {
        const i = new Image();
        i.onload = () => resolve(i);
        i.onerror = reject;
        i.src = url;
      });
      const maxWork = 2800;
      const scale = Math.min(1, maxWork / Math.max(img.naturalWidth, img.naturalHeight));
      width = Math.max(1, Math.round(img.naturalWidth * scale));
      height = Math.max(1, Math.round(img.naturalHeight * scale));
      const c = document.createElement('canvas');
      c.width = width;
      c.height = height;
      c.getContext('2d').drawImage(img, 0, 0, width, height);
      source = c;
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  const autoParams = analyzeImage(source);
  return {
    source,
    width,
    height,
    autoParams,
    exif,
    gradedCache: null,
    gradeKey: '',
    palette: null,
    draftBlob: null,
  };
}

function getEffectiveTuneForSlot(slotIdx) {
  const tr = state.slotTransforms[slotIdx];
  const expOff = tr?.expOffset || 0;
  const warmOff = tr?.warmthOffset || 0;
  if (expOff === 0 && warmOff === 0) return state.tune;
  return {
    ...state.tune,
    exposure: state.tune.exposure + expOff,
    warmth: state.tune.warmth + warmOff,
  };
}

function buildGradeKey(bypass, slotIdx) {
  const t = getEffectiveTuneForSlot(slotIdx);
  const p = getActivePreset();
  return [
    p.id,
    p.isLut ? p.size : 0,
    p.exposure || 0,
    p.contrast || 0,
    p.saturation || 0,
    p.warmth || 0,
    p.blackPoint || 0,
    p.fade || 0,
    p.isBW ? 1 : 0,
    bypass ? 1 : 0,
    t.autoEnabled ? 1 : 0,
    Math.round(t.autoStrength * 100),
    Math.round(t.filmStrength * 100),
    Math.round(t.exposure * 100),
    Math.round(t.warmth * 100),
    Math.round(t.grain * 100),
    Math.round(t.vignette * 100),
    Math.round(t.halation * 100),
    t.leakMode,
    Math.round(t.leakStrength * 100),
    t.blurMode,
    Math.round(t.blurStrength * 100),
  ].join('|');
}

function getGradedPreview(photo, bypass, slotIdx) {
  const key = buildGradeKey(bypass, slotIdx);
  if (photo.gradedCache && photo.gradeKey === key) {
    return photo.gradedCache;
  }
  const preset = getActivePreset();
  const lut = getActiveLut();
  const effectiveTune = getEffectiveTuneForSlot(slotIdx);
  photo.gradedCache = engine.renderToCanvas(photo.source, photo.autoParams, preset, effectiveTune, {
    maxDim: 1200,
    bypass,
    lut,
    targetCanvas: photo.gradedCache || undefined,
  });
  photo.gradeKey = key;
  photo.palette = null;
  return photo.gradedCache;
}

// --- Rendering Loop ---
let renderQueued = false;
function scheduleRender() {
  if (renderQueued) return;
  renderQueued = true;
  requestAnimationFrame(() => {
    renderQueued = false;
    renderStage();
  });
}

function triggerShutterBlink() {
  if (!el.shutterCurtain) return;
  el.shutterCurtain.classList.add('is-flash');
  setTimeout(() => el.shutterCurtain.classList.remove('is-flash'), 110);
}

function updateCameraTelemetry() {
  const preset = getActivePreset();
  if (el.lcdFilmBadge) {
    el.lcdFilmBadge.textContent = preset.isLut ? 'LUT' : (preset.badge || 'USR');
  }
  if (el.lcdFilmText) {
    el.lcdFilmText.textContent = preset.shortName || preset.name;
  }
  const hasPhotos = state.photos.length > 0;
  if (el.evMeter) el.evMeter.hidden = !hasPhotos;
  if (!hasPhotos) return;

  const auto = state.photos[0]?.autoParams;
  const autoExp = state.tune.autoEnabled && auto ? auto.exposure * state.tune.autoStrength : 0;
  const tr0 = state.slotTransforms[state.selectedSlot];
  const slotExp = tr0?.expOffset || 0;
  const totalEv = Math.max(-2, Math.min(2, (state.tune.exposure + slotExp) * 2 + (preset.exposure || 0) + autoExp));
  const pct = ((totalEv + 2) / 4) * 100;
  if (el.evNeedle) el.evNeedle.style.left = `${pct.toFixed(1)}%`;
  if (el.evReadout) {
    const sign = totalEv > 0.04 ? '+' : '';
    el.evReadout.textContent = `EV ${sign}${totalEv.toFixed(1)}`;
  }
}

function renderStage() {
  const hasPhotos = state.photos.length > 0;
  el.emptyState.hidden = hasPhotos;
  el.canvasWrap.hidden = !hasPhotos;
  el.btnCompare.hidden = !hasPhotos;
  el.btnExport.disabled = !hasPhotos;
  updateUndoRedoButtons();
  updateCameraTelemetry();

  if (!hasPhotos) {
    el.slotBar.hidden = true;
    return;
  }

  const tpl = getTemplateById(state.templateId);
  const preset = getActivePreset();
  const bypass = state.comparing;
  el.stageBadge.hidden = !bypass;

  const { w, h } = getCanvasDimensions(state.templateId, state.aspectId, state.photos[0], state.layoutOpts, false);
  if (el.stageCanvas.width !== w || el.stageCanvas.height !== h) {
    el.stageCanvas.width = w;
    el.stageCanvas.height = h;
  }

  const gradedCanvases = [];
  for (let i = 0; i < tpl.slots; i++) {
    const p = state.photos[i];
    gradedCanvases.push(p ? getGradedPreview(p, bypass, i) : null);
  }

  let palette = null;
  if (state.templateId === 'palette' && state.photos[0] && gradedCanvases[0]) {
    if (!state.photos[0].palette) {
      state.photos[0].palette = extractPalette(gradedCanvases[0], 5);
    }
    palette = state.photos[0].palette;
  }

  const ctx = el.stageCanvas.getContext('2d');
  const { slotRects, stickerBoxes } = renderTemplate(ctx, w, h, {
    templateId: state.templateId,
    gradedCanvases,
    slotTransforms: state.slotTransforms,
    preset,
    exif: state.photos[0]?.exif,
    palette,
    layoutOpts: state.layoutOpts,
    dateStampEnabled: state.tune.dateStamp,
    selectedSlot: state.selectedSlot,
    stickers: state.stickers,
    selectedStickerId: state.selectedStickerId,
    isExport: false,
  });
  state.slotRects = slotRects;
  state.stickerBoxes = stickerBoxes;
  updateSlotBar();
  syncLayoutAdjustSliders();
  syncStickerControls();
}

function ensureTransform(idx) {
  if (!state.slotTransforms[idx]) {
    const def = defaultFreeItem(idx, Math.max(1, Math.min(6, state.photos.length)));
    state.slotTransforms[idx] = {
      zoom: 1,
      panX: 0,
      panY: 0,
      rotation: 0,
      fx: def.fx,
      fy: def.fy,
      scale: def.scale,
      rot: def.rot,
      z: def.z,
      expOffset: 0,
      warmthOffset: 0,
    };
  }
  return state.slotTransforms[idx];
}

function updateSlotBar() {
  if (!state.photos.length) {
    el.slotBar.hidden = true;
    return;
  }

  const activeSticker = getSelectedSticker();
  if (activeSticker) {
    el.slotBar.hidden = false;
    el.slotLabel.textContent = activeSticker.typeId === 'text-box' ? '文字' : '貼圖';
    el.btnSlotReplace.hidden = true;
    el.btnSlotPickMark.hidden = true;
    el.btnSlotReset.hidden = true;
    el.btnSlotDelete.hidden = false;
    el.btnSlotOrder.hidden = false;
    el.btnSlotOrder.textContent = '置頂';
    return;
  }

  const tpl = getTemplateById(state.templateId);
  const isFreestyle = state.templateId === 'freestyle';
  const tr = state.slotTransforms[state.selectedSlot];
  const hasEdits = tr && (
    Math.abs((tr.zoom || 1) - 1) > 0.01 ||
    Math.abs(tr.rotation || 0) > 0.5 ||
    Math.abs(tr.expOffset || 0) > 0.01 ||
    Math.abs(tr.warmthOffset || 0) > 0.01
  );
  const showBar = tpl.slots > 1 || isFreestyle || hasEdits;
  el.slotBar.hidden = !showBar;
  if (!showBar) return;

  const maxSlots = isFreestyle ? Math.max(1, Math.min(6, state.photos.length)) : tpl.slots;
  const idx = Math.max(0, Math.min(state.selectedSlot, maxSlots - 1));
  state.selectedSlot = idx;

  el.slotLabel.textContent = maxSlots > 1 ? `圖 ${idx + 1}/${maxSlots}` : '照片';
  el.btnSlotReplace.hidden = false;
  el.btnSlotDelete.hidden = true;
  el.btnSlotReset.hidden = false;

  if (isFreestyle && maxSlots > 1) {
    el.btnSlotOrder.hidden = false;
    el.btnSlotOrder.textContent = '置頂';
  } else if (tpl.slots > 1) {
    el.btnSlotOrder.hidden = false;
    el.btnSlotOrder.textContent = '交換';
  } else {
    el.btnSlotOrder.hidden = true;
  }

  const isContact = state.templateId === 'contact-sheet';
  el.btnSlotPickMark.hidden = !isContact;
  if (isContact) {
    const picked = (state.layoutOpts.pickedSlots || []).includes(idx);
    el.btnSlotPickMark.classList.toggle('is-active', picked);
    el.btnSlotPickMark.textContent = picked ? '去紅筆' : '紅筆';
  }
}

function syncLayoutAdjustSliders() {
  const o = state.layoutOpts;
  el.sliderMargin.value = String(Math.round(o.marginScale));
  el.valMargin.textContent = String(Math.round(o.marginScale));
  el.sliderGap.value = String(Math.round(o.gapScale));
  el.valGap.textContent = String(Math.round(o.gapScale));
  el.sliderRadius.value = String(Math.round(o.cornerRadius));
  el.valRadius.textContent = String(Math.round(o.cornerRadius));

  const idx = state.selectedSlot;
  const tr = state.slotTransforms[idx];
  const isFreestyle = state.templateId === 'freestyle';

  el.lblSlotExp.textContent = `圖${idx + 1}曝光`;
  el.lblSlotWarmth.textContent = `圖${idx + 1}色溫`;
  const sExp = Math.round((tr?.expOffset || 0) * 100);
  const sWarm = Math.round((tr?.warmthOffset || 0) * 100);
  el.sliderSlotExp.value = String(sExp);
  el.valSlotExp.textContent = String(sExp);
  el.sliderSlotWarmth.value = String(sWarm);
  el.valSlotWarmth.textContent = String(sWarm);

  if (isFreestyle) {
    const def = defaultFreeItem(idx, Math.max(1, Math.min(6, state.photos.length)));
    const sizePct = Math.round(((tr?.scale ?? def.scale) * (tr?.zoom || 1)) * 150);
    const angleDeg = Math.round((tr?.rot ?? def.rot) + (tr?.rotation || 0));
    el.sliderPhotoSize.value = String(Math.max(60, Math.min(220, sizePct)));
    el.valPhotoSize.textContent = `${Math.max(60, Math.min(220, sizePct))}`;
    el.sliderPhotoAngle.value = String(Math.max(-45, Math.min(45, angleDeg)));
    el.valPhotoAngle.textContent = `${Math.max(-45, Math.min(45, angleDeg))}°`;
  } else {
    const zoomPct = Math.round((tr?.zoom || 1) * 100);
    const rotDeg = Math.round(tr?.rotation || 0);
    el.sliderPhotoSize.value = String(Math.max(60, Math.min(220, zoomPct)));
    el.valPhotoSize.textContent = `${Math.max(60, Math.min(220, zoomPct))}`;
    el.sliderPhotoAngle.value = String(Math.max(-45, Math.min(45, rotDeg)));
    el.valPhotoAngle.textContent = `${rotDeg}°`;
  }
}

function renderStickerColorPicker(active) {
  el.stickerColorPicker.innerHTML = '';
  STICKER_COLORS.forEach((c) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = `sticker-color-dot ${active && active.color === c.id ? 'is-active' : ''}`;
    dot.style.background = c.id;
    dot.title = c.name;
    dot.addEventListener('click', () => {
      const cur = getSelectedSticker();
      if (!cur) return;
      cur.color = c.id;
      renderStickerColorPicker(cur);
      scheduleRender();
      pushHistory();
    });
    el.stickerColorPicker.appendChild(dot);
  });
}

function syncStickerControls() {
  const active = getSelectedSticker();
  const hasAny = state.stickers.length > 0;
  el.btnClearStickers.hidden = !hasAny;
  el.stickerHint.hidden = Boolean(active);
  el.stickerActiveSliders.hidden = !active;
  el.stickerEditRow.hidden = !active;

  if (active) {
    const sz = Math.round((active.scale || 1) * 100);
    const ang = Math.round(active.rotation || 0);
    el.sliderStickerSize.value = String(Math.max(40, Math.min(220, sz)));
    el.valStickerSize.textContent = String(sz);
    el.sliderStickerAngle.value = String(Math.max(-180, Math.min(180, ang)));
    el.valStickerAngle.textContent = `${ang}°`;

    const canEditText = isEditableStickerType(active.typeId);
    el.inputStickerText.hidden = !canEditText;
    if (canEditText && document.activeElement !== el.inputStickerText) {
      el.inputStickerText.value = active.customText || '';
    }
    renderStickerColorPicker(active);
  }
}

// --- UI Builders ---
function renderBrandStrip() {
  if (!el.brandStrip) return;
  el.brandStrip.innerHTML = '';
  PRESET_BRANDS.forEach((b) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `brand-tab ${state.activeBrand === b.id ? 'is-active' : ''}`;
    btn.dataset.brand = b.id;
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', String(state.activeBrand === b.id));
    let label = b.name;
    if (b.id === 'custom') {
      const n = state.lutPresets.length + state.customPresets.length;
      if (n > 0) label = `${b.name} ${n}`;
    }
    btn.textContent = label;
    btn.addEventListener('click', () => {
      state.activeBrand = b.id;
      renderBrandStrip();
      renderPresetStrip();
      el.presetStrip.scrollLeft = 0;
    });
    el.brandStrip.appendChild(btn);
  });
}

function renderPresetStrip() {
  el.presetStrip.innerHTML = '';
  const brand = state.activeBrand;
  const showCustom = brand === 'all' || brand === 'custom';

  // 1. Imported .cube 3D LUTs
  if (showCustom) {
    state.lutPresets.forEach((p) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `preset-card ${state.presetId === p.id ? 'is-active' : ''}`;
      card.dataset.presetId = p.id;
      card.innerHTML = `
        <div class="preset-swatch">${p.swatches.map((c) => `<span style="background:${c}"></span>`).join('')}</div>
        <div class="preset-top-row"><span class="sim-badge">LUT</span><span class="preset-tag">${p.size}³</span></div>
        <div class="preset-name">${escapeHtml(p.name)}</div>
      `;
      const actions = document.createElement('div');
      actions.className = 'recipe-actions';
      const delBtn = document.createElement('span');
      delBtn.className = 'recipe-btn';
      delBtn.textContent = '×';
      delBtn.title = '刪除 LUT';
      delBtn.addEventListener('click', async (ev) => {
        ev.stopPropagation();
        state.lutPresets = state.lutPresets.filter((item) => item.id !== p.id);
        await deleteLut(p.id);
        if (state.presetId === p.id) selectPreset('fuji-sora');
        renderBrandStrip();
        renderPresetStrip();
        showToast(`已刪除「${p.name}」`);
      });
      actions.appendChild(delBtn);
      card.appendChild(actions);
      card.addEventListener('click', () => selectPreset(p.id));
      el.presetStrip.appendChild(card);
    });

    // 2. User-created custom JSON presets
    state.customPresets.forEach((p) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `preset-card ${state.presetId === p.id ? 'is-active' : ''}`;
      card.dataset.presetId = p.id;
      card.innerHTML = `
        <div class="preset-swatch">${p.swatches.map((c) => `<span style="background:${c}"></span>`).join('')}</div>
        <div class="preset-top-row"><span class="sim-badge">USR</span><span class="preset-tag">${escapeHtml(p.tag || '自訂')}</span></div>
        <div class="preset-name">${escapeHtml(p.name)}</div>
      `;

      const actions = document.createElement('div');
      actions.className = 'recipe-actions';

      const editBtn = document.createElement('span');
      editBtn.className = 'recipe-btn';
      editBtn.textContent = '✎';
      editBtn.title = '編輯或匯出';
      editBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        openPresetDialog(p);
      });

      const delBtn = document.createElement('span');
      delBtn.className = 'recipe-btn';
      delBtn.textContent = '×';
      delBtn.title = '刪除';
      delBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        state.customPresets = state.customPresets.filter((item) => item.id !== p.id);
        if (state.presetId === p.id) selectPreset('fuji-sora');
        saveCustomPresets();
        renderBrandStrip();
        renderPresetStrip();
        showToast(`已刪除「${p.name}」`);
      });

      actions.appendChild(editBtn);
      actions.appendChild(delBtn);
      card.appendChild(actions);
      card.addEventListener('click', () => selectPreset(p.id));
      el.presetStrip.appendChild(card);
    });
  }

  // 3. Built-in 30 camera & film presets filtered by brand
  if (brand !== 'custom') {
    const list = brand === 'all'
      ? FILM_PRESETS
      : FILM_PRESETS.filter((p) => p.brand === brand);
    list.forEach((p) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `preset-card ${state.presetId === p.id ? 'is-active' : ''}`;
      card.dataset.presetId = p.id;
      card.innerHTML = `
        <div class="preset-swatch">${p.swatches.map((c) => `<span style="background:${c}"></span>`).join('')}</div>
        <div class="preset-top-row"><span class="sim-badge">${p.badge || 'SIM'}</span><span class="preset-tag">${p.tag}</span></div>
        <div class="preset-name">${p.name}</div>
      `;
      card.addEventListener('click', () => selectPreset(p.id));
      el.presetStrip.appendChild(card);
    });
  } else if (state.lutPresets.length === 0 && state.customPresets.length === 0) {
    const empty = document.createElement('button');
    empty.type = 'button';
    empty.className = 'preset-empty-card';
    empty.textContent = '尚無自訂色調，點此建立或匯入 .cube';
    empty.addEventListener('click', () => openPresetDialog(null));
    el.presetStrip.appendChild(empty);
  }
}

function selectPreset(id, recordHistory = true) {
  const preset = getPresetById(id, getAllCustomAndLuts());
  state.presetId = preset.id;
  state.tune.exposure = 0;
  state.tune.warmth = 0;
  state.tune.grain = preset.grain ?? 0.14;
  state.tune.vignette = preset.vignette ?? 0.16;
  state.tune.halation = preset.halation ?? 0;
  state.tune.blurMode = preset.blurMode || 0;
  state.tune.blurStrength = preset.blurStrength ?? 0.40;
  if (preset.isCustom) {
    state.tune.leakMode = preset.leakMode || 0;
    state.tune.leakStrength = preset.leakStrength ?? 0.55;
  }
  syncControlsFromState();
  renderPresetStrip();
  savePrefs();
  scheduleRender();
  if (recordHistory) pushHistory();
}

function renderStickerStrip() {
  el.stickerStrip.innerHTML = '';
  STICKER_CATALOG.forEach((item) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sticker-card';
    btn.dataset.stickerType = item.id;
    const imgUrl = renderStickerPreviewDataUrl(item.id);
    btn.innerHTML = `
      <img class="sticker-thumb" src="${imgUrl}" alt="${item.name}">
      <span class="sticker-name">${item.name}</span>
    `;
    btn.addEventListener('click', () => addSticker(item.id));
    el.stickerStrip.appendChild(btn);
  });
}

function addSticker(typeId, opts = {}) {
  if (!state.photos.length) {
    showToast('請先選擇照片或載入示範圖');
    return;
  }
  const offset = (state.stickers.length % 5) * 0.045;
  const st = {
    id: `st-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    typeId,
    x: 0.5 + (state.stickers.length % 2 === 0 ? offset : -offset),
    y: 0.44 + offset * 0.7,
    scale: opts.scale || 1.0,
    rotation: opts.rotation ?? (typeId === 'text-box' ? 0 : (state.stickers.length % 2 === 0 ? -6 : 5)),
    customText: opts.customText || '',
    color: opts.color || (typeId === 'text-box' ? '#FAF8F4' : null),
  };
  state.stickers.push(st);
  state.selectedStickerId = st.id;
  scheduleRender();
  pushHistory();
  if (typeId === 'text-box') {
    setTimeout(() => el.inputStickerText.focus(), 40);
  }
}

// --- Fujifilm Q-Menu + Tactile Knurled Dial ---
const QMENU_PARAMS = [
  { id: 'exposure', code: 'EV', label: '曝光', key: 'exposure', min: -100, max: 100, def: 0, format: (v) => `${v > 0 ? '+' : ''}${(v / 50).toFixed(1)}` },
  { id: 'warmth', code: 'WB', label: '色溫', key: 'warmth', min: -100, max: 100, def: 0, format: (v) => `${v > 0 ? '+' : ''}${Math.round(v)}` },
  { id: 'grain', code: 'GRAIN', label: '顆粒', key: 'grain', min: 0, max: 100, def: 14, format: (v) => String(Math.round(v)) },
  { id: 'vignette', code: 'VIG', label: '暗角', key: 'vignette', min: 0, max: 100, def: 16, format: (v) => String(Math.round(v)) },
  { id: 'halation', code: 'HALO', label: '紅暈', key: 'halation', min: 0, max: 100, def: 0, format: (v) => String(Math.round(v)) },
  { id: 'autoStrength', code: 'AUTO', label: '校色', key: 'autoStrength', min: 0, max: 100, def: 75, format: (v) => String(Math.round(v)) },
  { id: 'blur', code: 'BLUR', label: '柔焦', key: 'blurStrength', modeKey: 'blurMode', modes: BLUR_MODES, min: 0, max: 100, def: 40, format: (v, m) => (m === 0 ? '關' : `${BLUR_MODES[m]?.name || ''} ${Math.round(v)}`) },
  { id: 'leak', code: 'LEAK', label: '漏光', key: 'leakStrength', modeKey: 'leakMode', modes: LIGHT_LEAKS, min: 0, max: 100, def: 55, format: (v, m) => (m === 0 ? '關' : `${LIGHT_LEAKS[m]?.name || ''} ${Math.round(v)}`) },
];

function getActiveDialParam() {
  return QMENU_PARAMS.find((p) => p.id === state.activeDialParam) || QMENU_PARAMS[0];
}

function buildDialTicks() {
  if (!el.dialTicks) return;
  el.dialTicks.innerHTML = '';
  const total = 41; // -20..+20 ticks
  for (let i = 0; i < total; i++) {
    const tick = document.createElement('span');
    const isCenter = i === 20;
    const isMajor = i % 5 === 0;
    tick.className = `dial-tick${isCenter ? ' is-center' : isMajor ? ' is-major' : ''}`;
    el.dialTicks.appendChild(tick);
  }
}

function renderQMenuGrid() {
  if (!el.qMenuGrid) return;
  el.qMenuGrid.innerHTML = '';
  QMENU_PARAMS.forEach((p) => {
    const raw = Math.round((state.tune[p.key] || 0) * 100);
    const modeVal = p.modeKey ? state.tune[p.modeKey] : null;
    const isModified = p.modeKey ? modeVal > 0 : Math.abs(raw - p.def) > 1;
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = `qmenu-tile ${state.activeDialParam === p.id ? 'is-active' : ''} ${isModified ? 'is-modified' : ''}`;
    tile.dataset.dialParam = p.id;
    tile.setAttribute('role', 'option');
    tile.setAttribute('aria-selected', String(state.activeDialParam === p.id));
    tile.innerHTML = `
      <span class="qmenu-code">${p.code}</span>
      <span class="qmenu-val">${p.format(raw, modeVal)}</span>
    `;
    tile.addEventListener('click', () => {
      state.activeDialParam = p.id;
      renderQMenuGrid();
      syncDialConsole();
    });
    el.qMenuGrid.appendChild(tile);
  });
}

function syncDialConsole() {
  const p = getActiveDialParam();
  const raw = Math.round((state.tune[p.key] || 0) * 100);
  const modeVal = p.modeKey ? state.tune[p.modeKey] : null;

  if (el.dialParamTitle) el.dialParamTitle.textContent = `${p.label} ${p.code}`;
  if (el.dialReadout) el.dialReadout.textContent = p.format(raw, modeVal);
  if (el.blurPicker) el.blurPicker.hidden = p.id !== 'blur';
  if (el.leakPicker) el.leakPicker.hidden = p.id !== 'leak';

  if (el.cameraDialRange) {
    el.cameraDialRange.min = String(p.min);
    el.cameraDialRange.max = String(p.max);
    const displayVal = p.modeKey && modeVal === 0 ? 0 : raw;
    el.cameraDialRange.value = String(displayVal);

    // Move precision ruler ticks smoothly under stationary center amber needle
    const ratio = (displayVal - p.min) / Math.max(1, p.max - p.min); // 0..1
    const offsetPx = (0.5 - ratio) * 180;
    if (el.dialTicks) {
      el.dialTicks.style.transform = `translateX(${offsetPx.toFixed(1)}px)`;
    }
  }
}

function renderBlurPicker() {
  el.blurPicker.innerHTML = '';
  BLUR_MODES.forEach((b) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `pill-btn ${state.tune.blurMode === b.id ? 'is-active' : ''}`;
    btn.textContent = b.name;
    btn.addEventListener('click', () => {
      state.tune.blurMode = b.id;
      if (b.id > 0 && state.tune.blurStrength < 0.05) state.tune.blurStrength = 0.40;
      renderBlurPicker();
      renderQMenuGrid();
      syncDialConsole();
      scheduleRender();
      pushHistory();
    });
    el.blurPicker.appendChild(btn);
  });
}

function renderLeakPicker() {
  el.leakPicker.innerHTML = '';
  LIGHT_LEAKS.forEach((l) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `pill-btn ${state.tune.leakMode === l.id ? 'is-active' : ''}`;
    btn.textContent = l.name;
    btn.addEventListener('click', () => {
      state.tune.leakMode = l.id;
      if (l.id > 0 && state.tune.leakStrength < 0.05) state.tune.leakStrength = 0.55;
      renderLeakPicker();
      renderQMenuGrid();
      syncDialConsole();
      scheduleRender();
      pushHistory();
    });
    el.leakPicker.appendChild(btn);
  });
}

function renderFontPicker() {
  const tpl = getTemplateById(state.templateId);
  const showFont = tpl.options.includes('font') || state.stickers.length > 0;
  el.selectFont.hidden = !showFont;
  if (!showFont) return;

  el.selectFont.innerHTML = '';
  const autoOpt = document.createElement('option');
  autoOpt.value = 'auto';
  autoOpt.textContent = '字體：預設';
  el.selectFont.appendChild(autoOpt);

  FONT_STYLES.forEach((f) => {
    const opt = document.createElement('option');
    opt.value = f.id;
    opt.textContent = f.name;
    el.selectFont.appendChild(opt);
  });
  el.selectFont.value = state.layoutOpts.fontId || 'auto';
}

function renderAspectPicker() {
  el.aspectPicker.innerHTML = '';
  const isCarousel = state.templateId === 'carousel-split';
  ASPECT_OPTIONS.forEach((a) => {
    if (a.id === 'original' && state.templateId !== 'full') return;
    if (isCarousel) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `pill-btn ${state.aspectId === a.id ? 'is-active' : ''}`;
    btn.textContent = a.label;
    btn.addEventListener('click', () => {
      state.aspectId = a.id;
      savePrefs();
      renderAspectPicker();
      scheduleRender();
      pushHistory();
    });
    el.aspectPicker.appendChild(btn);
  });

  if (isCarousel) {
    [2, 3].forEach((n) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `pill-btn ${state.layoutOpts.carouselSlices === n ? 'is-active' : ''}`;
      btn.textContent = `${n} 連 4:5`;
      btn.addEventListener('click', () => {
        state.layoutOpts.carouselSlices = n;
        renderAspectPicker();
        scheduleRender();
        pushHistory();
      });
      el.aspectPicker.appendChild(btn);
    });
  }
  renderFontPicker();
}

function renderLayoutOptions() {
  el.layoutOptions.innerHTML = '';
  const tpl = getTemplateById(state.templateId);

  if (tpl.options.includes('paper') && tpl.papers) {
    tpl.papers.forEach((pid) => {
      const p = PAPER_THEMES[pid];
      if (!p) return;
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = `color-dot ${state.layoutOpts.paper === pid ? 'is-active' : ''}`;
      dot.style.background = p.card;
      dot.title = p.label;
      dot.addEventListener('click', () => {
        state.layoutOpts.paper = pid;
        renderLayoutOptions();
        scheduleRender();
        pushHistory();
      });
      el.layoutOptions.appendChild(dot);
    });
  }

  if (tpl.options.includes('freeFrame')) {
    const curIdx = FREE_FRAME_STYLES.findIndex((f) => f.id === state.layoutOpts.freeFrame);
    const cur = FREE_FRAME_STYLES[curIdx >= 0 ? curIdx : 0];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pill-btn is-active';
    btn.textContent = `框：${cur.label}`;
    btn.addEventListener('click', () => {
      const next = FREE_FRAME_STYLES[((curIdx >= 0 ? curIdx : 0) + 1) % FREE_FRAME_STYLES.length];
      state.layoutOpts.freeFrame = next.id;
      renderLayoutOptions();
      scheduleRender();
      pushHistory();
    });
    el.layoutOptions.appendChild(btn);
  }

  if (tpl.options.includes('direction')) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pill-btn is-active';
    btn.textContent = state.layoutOpts.duoDirection === 'vertical' ? '上下拼' : '左右拼';
    btn.addEventListener('click', () => {
      state.layoutOpts.duoDirection = state.layoutOpts.duoDirection === 'vertical' ? 'horizontal' : 'vertical';
      renderLayoutOptions();
      scheduleRender();
      pushHistory();
    });
    el.layoutOptions.appendChild(btn);
  }

  if (tpl.options.includes('boothMode')) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pill-btn is-active';
    btn.textContent = state.layoutOpts.boothMode === '2x2' ? '2×2 格' : '1×4 條';
    btn.addEventListener('click', () => {
      state.layoutOpts.boothMode = state.layoutOpts.boothMode === '2x2' ? '1x4' : '2x2';
      renderLayoutOptions();
      scheduleRender();
      pushHistory();
    });
    el.layoutOptions.appendChild(btn);
  }

  if (tpl.options.includes('caption')) {
    const inp = document.createElement('input');
    inp.type = 'text';
    inp.className = 'caption-input';
    inp.placeholder = tpl.id === 'cinema-stack' ? '選填電影字幕…' : '自訂底字…';
    inp.maxLength = 28;
    inp.value = state.layoutOpts.caption;
    inp.addEventListener('input', () => {
      state.layoutOpts.caption = inp.value;
      scheduleRender();
    });
    inp.addEventListener('change', () => pushHistory());
    el.layoutOptions.appendChild(inp);
  }
}

function renderTemplateStrip() {
  el.templateStrip.innerHTML = '';
  TEMPLATES.forEach((tpl) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `template-card ${state.templateId === tpl.id ? 'is-active' : ''}`;
    card.dataset.templateId = tpl.id;
    card.innerHTML = `
      <svg class="template-icon" viewBox="0 0 34 40" aria-hidden="true">${tpl.icon}</svg>
      <div class="template-name">${tpl.name}</div>
      <div class="template-count">${tpl.badge}</div>
    `;
    card.addEventListener('click', () => {
      state.templateId = tpl.id;
      state.selectedStickerId = null;
      if (tpl.id !== 'full' && state.aspectId === 'original') {
        state.aspectId = '4:5';
      }
      if (tpl.papers && !tpl.papers.includes(state.layoutOpts.paper)) {
        state.layoutOpts.paper = tpl.papers[0];
      }
      state.selectedSlot = 0;
      savePrefs();
      renderTemplateStrip();
      renderAspectPicker();
      renderLayoutOptions();
      scheduleRender();
      pushHistory();
    });
    el.templateStrip.appendChild(card);
  });
}

function toggleLayoutAdjust(forceState = null) {
  state.layoutAdjustOpen = forceState !== null ? forceState : !state.layoutAdjustOpen;
  el.btnToggleLayoutAdjust.classList.toggle('is-active', state.layoutAdjustOpen);
  el.layoutAdjustPanel.hidden = !state.layoutAdjustOpen;
  el.templateStrip.hidden = state.layoutAdjustOpen;
  if (state.layoutAdjustOpen) syncLayoutAdjustSliders();
}

function syncControlsFromState() {
  const t = state.tune;
  el.btnAutoToggle.classList.toggle('is-active', t.autoEnabled);
  el.btnAutoToggle.setAttribute('aria-pressed', String(t.autoEnabled));
  el.autoStatusText.textContent = t.autoEnabled ? '開' : '關';

  el.sliderFilmStrength.value = String(Math.round(t.filmStrength * 100));
  el.valFilmStrength.textContent = String(Math.round(t.filmStrength * 100));
  el.chkDateStamp.checked = Boolean(t.dateStamp);
  el.chkDraftAutoSave.checked = Boolean(state.draftAutoSave);
  renderBlurPicker();
  renderLeakPicker();
  renderQMenuGrid();
  syncDialConsole();
}

// --- Custom Preset Studio & .cube 3D LUT Import ---
function setCpField(input, valEl, val) {
  const rounded = Math.round(val);
  input.value = String(rounded);
  valEl.textContent = String(rounded);
}

function openPresetDialog(existing = null) {
  const base = existing || getActivePreset();
  state.editingPresetId = existing ? existing.id : null;
  el.presetDialogTitle.textContent = existing ? '編輯底片設定檔' : '新增底片設定檔';
  el.cpName.value = existing ? existing.name : '';
  el.cpTag.value = existing ? existing.tag : '自訂底片檔';
  el.cpIsBW.checked = Boolean(base.isBW);

  const exp = existing ? (base.exposure || 0) : ((base.exposure || 0) + state.tune.exposure);
  const warm = existing ? (base.warmth || 0) : ((base.warmth || 0) + state.tune.warmth);
  const grain = existing ? (base.grain ?? 0.16) : state.tune.grain;
  const vig = existing ? (base.vignette ?? 0.18) : state.tune.vignette;

  setCpField(el.cpExposure, el.vCpExposure, exp * 100);
  setCpField(el.cpContrast, el.vCpContrast, (base.contrast || 0) * 100);
  setCpField(el.cpSaturation, el.vCpSaturation, (base.isBW ? 0 : (base.saturation || 0)) * 100);
  setCpField(el.cpWarmth, el.vCpWarmth, warm * 100);
  setCpField(el.cpHighlights, el.vCpHighlights, (base.highlights || 0) * 100);
  setCpField(el.cpShadows, el.vCpShadows, (base.shadows || 0) * 100);
  setCpField(el.cpBlackPoint, el.vCpBlackPoint, (base.blackPoint || 0) * 100);
  setCpField(el.cpFade, el.vCpFade, (base.fade || 0) * 100);
  setCpField(el.cpGrain, el.vCpGrain, grain * 100);
  setCpField(el.cpVignette, el.vCpVignette, vig * 100);

  el.presetDialog.showModal();
  el.cpName.focus();
}

function readPresetFormPayload() {
  const base = state.editingPresetId
    ? getPresetById(state.editingPresetId, state.customPresets)
    : getActivePreset();

  return normalizeCustomPreset({
    id: state.editingPresetId || undefined,
    name: el.cpName.value || '未命名底片',
    tag: el.cpTag.value || '自訂底片檔',
    isBW: el.cpIsBW.checked,
    exposure: Number(el.cpExposure.value) / 100,
    contrast: Number(el.cpContrast.value) / 100,
    saturation: Number(el.cpSaturation.value) / 100,
    warmth: Number(el.cpWarmth.value) / 100,
    tint: base.tint || 0,
    highlights: Number(el.cpHighlights.value) / 100,
    shadows: Number(el.cpShadows.value) / 100,
    blackPoint: Number(el.cpBlackPoint.value) / 100,
    fade: Number(el.cpFade.value) / 100,
    grain: Number(el.cpGrain.value) / 100,
    vignette: Number(el.cpVignette.value) / 100,
    halation: state.tune.halation,
    clarity: base.clarity || 0,
    shadowTint: base.shadowTint,
    highlightTint: base.highlightTint,
    matrix: base.matrix,
    leakMode: state.tune.leakMode,
    leakStrength: state.tune.leakStrength,
    blurMode: state.tune.blurMode,
    blurStrength: state.tune.blurStrength,
  });
}

function exportPresetAsJson() {
  const payload = readPresetFormPayload();
  if (!payload) {
    showToast('請先輸入底片名稱');
    return;
  }
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `koma-preset-${payload.name.replace(/[^\w\u4e00-\u9fff-]+/g, '_')}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast('已匯出 JSON 設定檔');
}

async function handleImportPresetFile(file) {
  if (!file) return;
  try {
    const text = await file.text();
    const isCube = /\.cube$/i.test(file.name) || /LUT_3D_SIZE/i.test(text);

    if (isCube) {
      const parsedLut = parseCubeLut(text, file.name);
      if (!parsedLut) {
        showToast('無法解析 .cube 3D LUT 檔案');
        return;
      }
      const shortName = parsedLut.title.toUpperCase().slice(0, 10) || '3D LUT';
      const record = {
        id: `lut-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        isLut: true,
        name: parsedLut.title,
        shortName,
        filmCode: `LUT ${shortName}`,
        tag: `3D LUT ${parsedLut.size}³`,
        size: parsedLut.size,
        rgba: parsedLut.rgba,
        swatches: parsedLut.swatches,
        grain: 0.10,
        vignette: 0.12,
        halation: 0,
      };
      await saveLut(record);
      state.lutPresets.unshift(record);
      selectPreset(record.id);
      showToast(`已匯入 3D LUT「${record.name}」`);
      return;
    }

    const parsed = JSON.parse(text);
    const items = Array.isArray(parsed) ? parsed : [parsed];
    const valid = items.map((item) => normalizeCustomPreset(item)).filter(Boolean);
    if (!valid.length) {
      showToast('設定檔格式無效或缺少名稱');
      return;
    }
    valid.forEach((p) => {
      const idx = state.customPresets.findIndex((x) => x.id === p.id);
      if (idx >= 0) state.customPresets[idx] = p;
      else state.customPresets.unshift(p);
    });
    saveCustomPresets();
    selectPreset(valid[0].id);
    showToast(`已匯入 ${valid.length} 個底片設定檔`);
  } catch {
    showToast('無法解析設定檔（支援 .json / .cube）');
  }
}

// --- Photo Intake (up to 12 photos for Batch Export + up to 6 in Collage) ---
async function handleMultiFiles(fileList, startIndex = 0) {
  const files = Array.from(fileList || []).slice(0, 12);
  if (!files.length) return;
  showToast('正在自動分析光影與色溫…');

  const decoded = [];
  for (const f of files) {
    try {
      decoded.push(await decodeImageFile(f));
    } catch (err) {
      console.error('Decode error:', err);
    }
  }
  if (!decoded.length) {
    showToast('無法讀取所選圖片');
    return;
  }

  if (startIndex === 0) {
    state.photos = decoded;
    state.slotTransforms = {};
    state.history = [];
    state.historyIndex = -1;
    const currentTpl = getTemplateById(state.templateId);
    if (decoded.length > 1 && currentTpl.slots < Math.min(6, decoded.length)) {
      if (decoded.length === 2) state.templateId = 'cinema-stack';
      else if (decoded.length === 3) state.templateId = 'editorial-trio';
      else if (decoded.length <= 5) state.templateId = 'photo-booth';
      else state.templateId = 'contact-sheet';
      if (state.aspectId === 'original') state.aspectId = '4:5';
      renderTemplateStrip();
      renderAspectPicker();
      renderLayoutOptions();
    }
  } else {
    decoded.forEach((item, offset) => {
      state.photos[startIndex + offset] = item;
      delete state.slotTransforms[startIndex + offset];
    });
  }

  state.selectedSlot = Math.min(startIndex, Math.max(0, state.photos.length - 1));
  state.selectedStickerId = null;
  triggerShutterBlink();
  scheduleRender();
  pushHistory();
  const hasRealExif = decoded[0]?.exif?.hasExif;
  showToast(hasRealExif ? `已載入 ${decoded.length} 張並讀取 EXIF` : `已完成 ${decoded.length} 張自動調色`);
}

async function handleSingleReplace(file) {
  if (!file || state.replaceSlotIndex == null) return;
  try {
    const item = await decodeImageFile(file);
    state.photos[state.replaceSlotIndex] = item;
    delete state.slotTransforms[state.replaceSlotIndex];
    state.replaceSlotIndex = null;
    scheduleRender();
    pushHistory();
    showToast('已更換格位照片');
  } catch {
    showToast('無法讀取圖片');
  }
}

function loadSampleDemo() {
  const samples = createSamplePhotos();
  state.photos = samples.map((s) => ({
    source: s.canvas,
    width: s.canvas.width,
    height: s.canvas.height,
    autoParams: analyzeImage(s.canvas),
    exif: s.exif,
    gradedCache: null,
    gradeKey: '',
    palette: null,
    draftBlob: null,
  }));
  state.slotTransforms = {};
  state.selectedSlot = 0;
  state.selectedStickerId = null;
  state.history = [];
  state.historyIndex = -1;
  scheduleRender();
  pushHistory();
  showToast('已載入 4 張示範照片，可切換底片與拼貼體驗');
}

// --- Unified Canvas Pointer, Pinch Zoom & Two-Finger Rotate Gestures ---
function clientToCanvas(clientX, clientY) {
  const rect = el.stageCanvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return { cx: -1, cy: -1, rect };
  return {
    cx: ((clientX - rect.left) / rect.width) * el.stageCanvas.width,
    cy: ((clientY - rect.top) / rect.height) * el.stageCanvas.height,
    rect,
  };
}

function hitTestSlotCoords(cx, cy) {
  for (let i = state.slotRects.length - 1; i >= 0; i--) {
    const s = state.slotRects[i];
    const midX = s.x + s.w / 2;
    const midY = s.y + s.h / 2;
    const dx = cx - midX;
    const dy = cy - midY;
    const ang = -(s.angle || 0);
    const rx = dx * Math.cos(ang) - dy * Math.sin(ang);
    const ry = dx * Math.sin(ang) + dy * Math.cos(ang);
    if (Math.abs(rx) <= s.w / 2 && Math.abs(ry) <= s.h / 2) {
      return s.index;
    }
  }
  return -1;
}

function setupStageGestures() {
  const pointers = new Map();
  let dragMoved = false;
  let lastSingle = null;
  let lastPinchDist = null;
  let lastPinchAngle = null;
  let dragTarget = null;

  el.stageCanvas.addEventListener('pointerdown', (e) => {
    if (!state.photos.length) return;
    el.stageCanvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointers.size === 1) {
      dragMoved = false;
      const { cx, cy } = clientToCanvas(e.clientX, e.clientY);
      const hitStId = hitTestSticker(cx, cy, state.stickerBoxes);
      if (hitStId) {
        state.selectedStickerId = hitStId;
        dragTarget = { type: 'sticker', id: hitStId };
        scheduleRender();
      } else {
        state.selectedStickerId = null;
        const hitSlot = hitTestSlotCoords(cx, cy);
        if (hitSlot >= 0) {
          state.selectedSlot = hitSlot;
          dragTarget = { type: 'slot', index: hitSlot };
        } else {
          dragTarget = null;
        }
        scheduleRender();
      }
      lastSingle = { x: e.clientX, y: e.clientY };
    } else if (pointers.size === 2) {
      const [p1, p2] = Array.from(pointers.values());
      lastPinchDist = Math.hypot(p1.x - p2.x, p1.y - p2.y);
      lastPinchAngle = Math.atan2(p2.y - p1.y, p2.x - p1.x);
    }
  });

  el.stageCanvas.addEventListener('pointermove', (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const rect = el.stageCanvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    if (pointers.size === 1 && lastSingle && dragTarget) {
      const dx = e.clientX - lastSingle.x;
      const dy = e.clientY - lastSingle.y;
      if (Math.hypot(dx, dy) > 3) dragMoved = true;
      lastSingle = { x: e.clientX, y: e.clientY };

      if (dragTarget.type === 'sticker') {
        const st = state.stickers.find((s) => s.id === dragTarget.id);
        if (st) {
          st.x = Math.max(0.04, Math.min(0.96, st.x + dx / rect.width));
          st.y = Math.max(0.04, Math.min(0.96, st.y + dy / rect.height));
          scheduleRender();
        }
      } else if (dragTarget.type === 'slot' && state.photos[dragTarget.index]) {
        const tr = ensureTransform(dragTarget.index);
        if (state.templateId === 'freestyle') {
          tr.fx = Math.max(0.08, Math.min(0.92, tr.fx + dx / rect.width));
          tr.fy = Math.max(0.08, Math.min(0.92, tr.fy + dy / rect.height));
        } else {
          const sensitivity = 0.008 / Math.max(1, tr.zoom * 0.7);
          tr.panX = Math.max(-1, Math.min(1, tr.panX + dx * sensitivity));
          tr.panY = Math.max(-1, Math.min(1, tr.panY + dy * sensitivity));
        }
        scheduleRender();
      }
    } else if (pointers.size === 2 && lastPinchDist && dragTarget) {
      dragMoved = true;
      const [p1, p2] = Array.from(pointers.values());
      const dist = Math.hypot(p1.x - p2.x, p1.y - p2.y);
      const ang = Math.atan2(p2.y - p1.y, p2.x - p1.x);

      // Gentle damping factor (0.85) for smooth tactile iPhone pinch & rotate
      const rawRatio = dist / Math.max(10, lastPinchDist);
      const dampedRatio = 1 + (rawRatio - 1) * 0.85;
      let dAng = ((ang - (lastPinchAngle ?? ang)) * 180) / Math.PI;
      if (dAng > 180) dAng -= 360;
      if (dAng < -180) dAng += 360;
      const dampedDeg = dAng * 0.85;

      lastPinchDist = dist;
      lastPinchAngle = ang;

      if (dragTarget.type === 'sticker') {
        const st = state.stickers.find((s) => s.id === dragTarget.id);
        if (st) {
          st.scale = Math.max(0.35, Math.min(2.6, (st.scale || 1) * dampedRatio));
          st.rotation = Math.max(-180, Math.min(180, (st.rotation || 0) + dampedDeg));
          scheduleRender();
        }
      } else if (dragTarget.type === 'slot' && state.photos[dragTarget.index]) {
        const tr = ensureTransform(dragTarget.index);
        if (state.templateId === 'freestyle') {
          tr.scale = Math.max(0.24, Math.min(1.4, tr.scale * dampedRatio));
          tr.rot = Math.max(-45, Math.min(45, (tr.rot || 0) + dampedDeg));
        } else {
          tr.zoom = Math.max(0.6, Math.min(3, tr.zoom * dampedRatio));
        }
        scheduleRender();
      }
    }
  });

  const endPointer = (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.delete(e.pointerId);
    if (pointers.size === 0) {
      if (dragMoved) {
        pushHistory();
      } else if (dragTarget?.type === 'slot' && !state.photos[dragTarget.index]) {
        state.replaceSlotIndex = dragTarget.index;
        el.fileInputSingle.value = '';
        el.fileInputSingle.click();
      }
      lastSingle = null;
      lastPinchDist = null;
      lastPinchAngle = null;
    }
  };

  el.stageCanvas.addEventListener('pointerup', endPointer);
  el.stageCanvas.addEventListener('pointercancel', endPointer);
}

// --- High-Res Export (Collage / Seamless Carousel / Batch Multi-Photo) ---
async function buildExportResult(mode) {
  cleanupExportUrls();
  state.exportMode = mode;
  el.btnExportModeCollage.classList.toggle('is-active', mode === 'collage');
  el.btnExportModeBatch.classList.toggle('is-active', mode === 'batch');

  const preset = getActivePreset();
  const lut = getActiveLut();
  const stamp = Date.now().toString().slice(-5);
  let canvases = [];
  let filenames = [];

  if (mode === 'batch') {
    for (let i = 0; i < state.photos.length; i++) {
      const p = state.photos[i];
      const effTune = getEffectiveTuneForSlot(i);
      const graded = engine.renderToCanvas(p.source, p.autoParams, preset, effTune, {
        maxDim: 2400,
        bypass: false,
        lut,
      });
      // Render through 'full' template so optical date stamp is applied consistently
      const out = document.createElement('canvas');
      out.width = graded.width;
      out.height = graded.height;
      renderTemplate(out.getContext('2d'), out.width, out.height, {
        templateId: 'full',
        gradedCanvases: [graded],
        slotTransforms: {},
        preset,
        exif: p.exif,
        palette: null,
        layoutOpts: { ...state.layoutOpts, marginScale: 50, cornerRadius: 0 },
        dateStampEnabled: state.tune.dateStamp,
        selectedSlot: -1,
        stickers: [],
        selectedStickerId: null,
        isExport: true,
      });
      canvases.push(out);
      const num = String(i + 1).padStart(2, '0');
      filenames.push(`koma-${num}-${preset.id}-${stamp}.jpg`);
    }
  } else {
    const tpl = getTemplateById(state.templateId);
    const { w, h, slices } = getCanvasDimensions(state.templateId, state.aspectId, state.photos[0], state.layoutOpts, true);

    const gradedHigh = [];
    for (let i = 0; i < tpl.slots; i++) {
      const p = state.photos[i];
      if (!p) {
        gradedHigh.push(null);
      } else {
        gradedHigh.push(
          engine.renderToCanvas(p.source, p.autoParams, preset, getEffectiveTuneForSlot(i), {
            maxDim: 2400,
            bypass: false,
            lut,
          })
        );
      }
    }

    let palette = null;
    if (state.templateId === 'palette' && gradedHigh[0]) {
      palette = extractPalette(gradedHigh[0], 5);
    }

    const outCanvas = document.createElement('canvas');
    outCanvas.width = w;
    outCanvas.height = h;
    renderTemplate(outCanvas.getContext('2d'), w, h, {
      templateId: state.templateId,
      gradedCanvases: gradedHigh,
      slotTransforms: state.slotTransforms,
      preset,
      exif: state.photos[0]?.exif,
      palette,
      layoutOpts: state.layoutOpts,
      dateStampEnabled: state.tune.dateStamp,
      selectedSlot: -1,
      stickers: state.stickers,
      selectedStickerId: null,
      isExport: true,
    });

    canvases = slices > 1 ? sliceCarouselCanvas(outCanvas, slices) : [outCanvas];
    filenames = canvases.map((_, idx) => {
      const num = String(idx + 1).padStart(2, '0');
      return canvases.length > 1
        ? `koma-${num}-${preset.id}-${stamp}.jpg`
        : `koma-${preset.id}-${stamp}.jpg`;
    });
  }

  const files = [];
  const urls = [];
  let totalBytes = 0;

  for (let i = 0; i < canvases.length; i++) {
    const blob = await new Promise((resolve) => canvases[i].toBlob(resolve, 'image/jpeg', 0.92));
    files.push(new File([blob], filenames[i], { type: 'image/jpeg' }));
    urls.push(URL.createObjectURL(blob));
    totalBytes += blob.size;
  }

  state.exportFiles = files;
  state.exportUrls = urls;

  el.exportTitle.textContent = mode === 'batch'
    ? `整批單張同色（${canvases.length} 張）`
    : (canvases.length > 1 ? `匯出無縫輪播（${canvases.length} 張）` : '暗房沖印成品');

  el.exportPreviewGrid.innerHTML = '';
  urls.forEach((url, idx) => {
    const img = document.createElement('img');
    img.src = url;
    img.alt = `匯出成品 ${idx + 1}`;
    el.exportPreviewGrid.appendChild(img);
  });

  const cw = canvases[0].width;
  const ch = canvases[0].height;
  const kb = Math.round(totalBytes / 1024);
  el.exportMeta.textContent = canvases.length > 1
    ? `共 ${canvases.length} 張（首張 ${cw}×${ch}px）· 共 ${kb} KB`
    : `${cw} × ${ch} px · ${kb} KB · JPEG`;

  const canNativeShare = Boolean(navigator.canShare && navigator.canShare({ files }));
  el.btnShareFiles.hidden = !canNativeShare;
}

async function handleExport(initialMode = 'collage') {
  if (!state.photos.length) return;
  el.btnExport.disabled = true;
  showToast('正在高畫質算圖…');

  try {
    el.exportModeRow.hidden = state.photos.length < 2;
    el.btnExportModeBatch.textContent = `整批單張同色（${state.photos.length} 張）`;
    await buildExportResult(initialMode);
    if (!el.exportDialog.open) {
      el.exportDialog.showModal();
    }
  } catch (err) {
    console.error('Export failed:', err);
    showToast('匯出失敗，請重試');
  } finally {
    el.btnExport.disabled = !state.photos.length;
  }
}

function cleanupExportUrls() {
  state.exportUrls.forEach((u) => URL.revokeObjectURL(u));
  state.exportUrls = [];
  state.exportFiles = [];
}

function downloadExportFiles() {
  state.exportFiles.forEach((file, idx) => {
    setTimeout(() => {
      const a = document.createElement('a');
      a.href = state.exportUrls[idx];
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
    }, idx * 140);
  });
  showToast(state.exportFiles.length > 1 ? `已開始下載 ${state.exportFiles.length} 張圖片` : '已開始下載');
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[ch]));
}

// --- Wire Events ---
function bindEvents() {
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;
      document.querySelectorAll('.tab-btn').forEach((b) => {
        const active = b.dataset.tab === tab;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      document.querySelectorAll('.tab-panel').forEach((panel) => {
        panel.hidden = panel.id !== `panel-${tab}`;
      });
    });
  });

  // Undo / Redo buttons & keyboard shortcuts
  el.btnUndo.addEventListener('click', undo);
  el.btnRedo.addEventListener('click', redo);
  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
      if (document.activeElement && ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
      e.preventDefault();
      if (e.shiftKey) redo();
      else undo();
    }
  });

  // Draft recovery banner
  el.btnRestoreDraft.addEventListener('click', restorePendingDraft);
  el.btnClearDraftBanner.addEventListener('click', async () => {
    await clearDraft();
    state.pendingDraft = null;
    el.draftBanner.hidden = true;
    showToast('已清除暫存草稿');
  });

  const triggerMulti = () => {
    el.fileInputMulti.value = '';
    el.fileInputMulti.click();
  };
  const triggerCamera = () => {
    el.fileInputCamera.value = '';
    el.fileInputCamera.click();
  };
  el.btnPickPhotos.addEventListener('click', triggerMulti);
  el.btnEmptyPick.addEventListener('click', triggerMulti);
  el.btnCameraShoot.addEventListener('click', triggerCamera);
  el.btnEmptyShoot.addEventListener('click', triggerCamera);
  el.btnLoadSamples.addEventListener('click', () => {
    loadSampleDemo();
    triggerShutterBlink();
  });

  el.fileInputMulti.addEventListener('change', (e) => handleMultiFiles(e.target.files, 0));
  el.fileInputCamera.addEventListener('change', (e) => handleMultiFiles(e.target.files, 0));
  el.fileInputSingle.addEventListener('change', (e) => handleSingleReplace(e.target.files?.[0]));
  el.fileInputPreset.addEventListener('change', (e) => handleImportPresetFile(e.target.files?.[0]));

  el.btnCompare.addEventListener('pointerdown', () => {
    state.comparing = true;
    el.btnCompare.classList.add('is-active');
    scheduleRender();
  });
  const endCompare = () => {
    if (!state.comparing) return;
    state.comparing = false;
    el.btnCompare.classList.remove('is-active');
    scheduleRender();
  };
  el.btnCompare.addEventListener('pointerup', endCompare);
  el.btnCompare.addEventListener('pointerleave', endCompare);
  el.btnCompare.addEventListener('pointercancel', endCompare);

  el.btnAutoToggle.addEventListener('click', () => {
    state.tune.autoEnabled = !state.tune.autoEnabled;
    syncControlsFromState();
    savePrefs();
    scheduleRender();
    pushHistory();
  });

  const bindSlider = (input, label, key, scale = 0.01) => {
    input.addEventListener('input', () => {
      const raw = Number(input.value);
      label.textContent = String(raw);
      state.tune[key] = raw * scale;
      if (key === 'filmStrength' || key === 'autoStrength') savePrefs();
      scheduleRender();
    });
    input.addEventListener('change', () => pushHistory());
  };
  bindSlider(el.sliderFilmStrength, el.valFilmStrength, 'filmStrength');

  // Tactile Knurled Camera Dial interaction
  el.cameraDialRange.addEventListener('input', () => {
    const p = getActiveDialParam();
    const raw = Number(el.cameraDialRange.value);
    if (p.modeKey) {
      if (raw === 0) {
        state.tune[p.modeKey] = 0;
      } else if (state.tune[p.modeKey] === 0) {
        state.tune[p.modeKey] = 1;
      }
      if (p.id === 'blur') renderBlurPicker();
      if (p.id === 'leak') renderLeakPicker();
    }
    state.tune[p.key] = raw * 0.01;
    if (p.key === 'autoStrength') savePrefs();
    renderQMenuGrid();
    syncDialConsole();
    scheduleRender();
  });
  el.cameraDialRange.addEventListener('change', () => pushHistory());

  const resetActiveDialParam = () => {
    const p = getActiveDialParam();
    const preset = getActivePreset();
    if (p.modeKey) {
      state.tune[p.modeKey] = 0;
      state.tune[p.key] = p.def * 0.01;
      if (p.id === 'blur') renderBlurPicker();
      if (p.id === 'leak') renderLeakPicker();
    } else if (p.key === 'grain') {
      state.tune.grain = preset.grain ?? 0.14;
    } else if (p.key === 'vignette') {
      state.tune.vignette = preset.vignette ?? 0.16;
    } else if (p.key === 'halation') {
      state.tune.halation = preset.halation ?? 0;
    } else {
      state.tune[p.key] = p.def * 0.01;
    }
    renderQMenuGrid();
    syncDialConsole();
    scheduleRender();
    pushHistory();
  };

  el.btnDialZero.addEventListener('click', resetActiveDialParam);
  el.dialWheelWrap.addEventListener('dblclick', resetActiveDialParam);

  el.chkDateStamp.addEventListener('change', () => {
    state.tune.dateStamp = el.chkDateStamp.checked;
    scheduleRender();
    pushHistory();
  });

  el.chkDraftAutoSave.addEventListener('change', async () => {
    state.draftAutoSave = el.chkDraftAutoSave.checked;
    savePrefs();
    if (!state.draftAutoSave) {
      await clearDraft();
      showToast('已關閉並清除本機草稿');
    } else {
      scheduleDraftSave();
      showToast('已開啟草稿自動暫存');
    }
  });

  el.selectFont.addEventListener('change', () => {
    state.layoutOpts.fontId = el.selectFont.value;
    savePrefs();
    scheduleRender();
    pushHistory();
  });

  el.btnResetTune.addEventListener('click', () => {
    const preset = getActivePreset();
    state.tune.autoEnabled = true;
    state.tune.autoStrength = 0.75;
    state.tune.filmStrength = 0.85;
    state.tune.exposure = 0;
    state.tune.warmth = 0;
    state.tune.grain = preset.grain ?? 0.14;
    state.tune.vignette = preset.vignette ?? 0.16;
    state.tune.halation = preset.halation ?? 0;
    state.tune.leakMode = 0;
    state.tune.leakStrength = 0.55;
    state.tune.blurMode = 0;
    state.tune.blurStrength = 0.40;
    state.tune.dateStamp = false;
    syncControlsFromState();
    scheduleRender();
    pushHistory();
    showToast('已重設撥盤');
  });

  // Template Adjustment & Per-Slot Tone Panel
  el.btnToggleLayoutAdjust.addEventListener('click', () => toggleLayoutAdjust());

  el.sliderMargin.addEventListener('input', () => {
    state.layoutOpts.marginScale = Number(el.sliderMargin.value);
    el.valMargin.textContent = el.sliderMargin.value;
    scheduleRender();
  });
  el.sliderMargin.addEventListener('change', () => pushHistory());

  el.sliderGap.addEventListener('input', () => {
    state.layoutOpts.gapScale = Number(el.sliderGap.value);
    el.valGap.textContent = el.sliderGap.value;
    scheduleRender();
  });
  el.sliderGap.addEventListener('change', () => pushHistory());

  el.sliderRadius.addEventListener('input', () => {
    state.layoutOpts.cornerRadius = Number(el.sliderRadius.value);
    el.valRadius.textContent = el.sliderRadius.value;
    scheduleRender();
  });
  el.sliderRadius.addEventListener('change', () => pushHistory());

  el.sliderPhotoSize.addEventListener('input', () => {
    const val = Number(el.sliderPhotoSize.value);
    el.valPhotoSize.textContent = String(val);
    const tr = ensureTransform(state.selectedSlot);
    if (state.templateId === 'freestyle') {
      tr.scale = val / 150;
      tr.zoom = 1;
    } else {
      tr.zoom = val / 100;
    }
    scheduleRender();
  });
  el.sliderPhotoSize.addEventListener('change', () => pushHistory());

  el.sliderPhotoAngle.addEventListener('input', () => {
    const deg = Number(el.sliderPhotoAngle.value);
    el.valPhotoAngle.textContent = `${deg}°`;
    const tr = ensureTransform(state.selectedSlot);
    if (state.templateId === 'freestyle') {
      tr.rot = deg;
      tr.rotation = 0;
    } else {
      tr.rotation = deg;
    }
    scheduleRender();
  });
  el.sliderPhotoAngle.addEventListener('change', () => pushHistory());

  el.sliderSlotExp.addEventListener('input', () => {
    const val = Number(el.sliderSlotExp.value);
    el.valSlotExp.textContent = String(val);
    const tr = ensureTransform(state.selectedSlot);
    tr.expOffset = val / 100;
    scheduleRender();
  });
  el.sliderSlotExp.addEventListener('change', () => pushHistory());

  el.sliderSlotWarmth.addEventListener('input', () => {
    const val = Number(el.sliderSlotWarmth.value);
    el.valSlotWarmth.textContent = String(val);
    const tr = ensureTransform(state.selectedSlot);
    tr.warmthOffset = val / 100;
    scheduleRender();
  });
  el.sliderSlotWarmth.addEventListener('change', () => pushHistory());

  el.btnResetLayoutAdjust.addEventListener('click', () => {
    state.layoutOpts.marginScale = 50;
    state.layoutOpts.gapScale = 50;
    state.layoutOpts.cornerRadius = 0;
    delete state.slotTransforms[state.selectedSlot];
    syncLayoutAdjustSliders();
    scheduleRender();
    pushHistory();
    showToast('已重設版面與單格');
  });

  // Sticker Panel: Free Text Box, Size, Angle, Custom Text, Clear
  el.btnAddTextBox.addEventListener('click', () => {
    addSticker('text-box', { customText: 'KOMA 35MM', color: '#FAF8F4', rotation: 0 });
  });

  el.inputStickerText.addEventListener('input', () => {
    const active = getSelectedSticker();
    if (!active) return;
    active.customText = el.inputStickerText.value;
    scheduleRender();
  });
  el.inputStickerText.addEventListener('change', () => pushHistory());

  el.sliderStickerSize.addEventListener('input', () => {
    const active = getSelectedSticker();
    if (!active) return;
    const val = Number(el.sliderStickerSize.value);
    active.scale = val / 100;
    el.valStickerSize.textContent = String(val);
    scheduleRender();
  });
  el.sliderStickerSize.addEventListener('change', () => pushHistory());

  el.sliderStickerAngle.addEventListener('input', () => {
    const active = getSelectedSticker();
    if (!active) return;
    const deg = Number(el.sliderStickerAngle.value);
    active.rotation = deg;
    el.valStickerAngle.textContent = `${deg}°`;
    scheduleRender();
  });
  el.sliderStickerAngle.addEventListener('change', () => pushHistory());

  el.btnClearStickers.addEventListener('click', () => {
    state.stickers = [];
    state.selectedStickerId = null;
    scheduleRender();
    pushHistory();
    showToast('已清空全部貼圖');
  });

  // Slot / Sticker Contextual Bar Buttons
  el.btnSlotReplace.addEventListener('click', () => {
    state.replaceSlotIndex = state.selectedSlot;
    el.fileInputSingle.value = '';
    el.fileInputSingle.click();
  });
  el.btnSlotZoomIn.addEventListener('click', () => {
    const st = getSelectedSticker();
    if (st) {
      st.scale = Math.min(2.6, Number(((st.scale || 1) + 0.15).toFixed(2)));
    } else {
      const tr = ensureTransform(state.selectedSlot);
      if (state.templateId === 'freestyle') tr.scale = Math.min(1.4, Number((tr.scale + 0.08).toFixed(2)));
      else tr.zoom = Math.min(3, Number((tr.zoom + 0.15).toFixed(2)));
    }
    scheduleRender();
    pushHistory();
  });
  el.btnSlotZoomOut.addEventListener('click', () => {
    const st = getSelectedSticker();
    if (st) {
      st.scale = Math.max(0.35, Number(((st.scale || 1) - 0.15).toFixed(2)));
    } else {
      const tr = ensureTransform(state.selectedSlot);
      if (state.templateId === 'freestyle') tr.scale = Math.max(0.24, Number((tr.scale - 0.08).toFixed(2)));
      else tr.zoom = Math.max(0.6, Number((tr.zoom - 0.15).toFixed(2)));
    }
    scheduleRender();
    pushHistory();
  });
  el.btnSlotRotLeft.addEventListener('click', () => {
    const st = getSelectedSticker();
    if (st) {
      st.rotation = Math.max(-180, (st.rotation || 0) - 10);
    } else {
      const tr = ensureTransform(state.selectedSlot);
      if (state.templateId === 'freestyle') tr.rot = Math.max(-45, (tr.rot || 0) - 5);
      else tr.rotation = Math.max(-45, (tr.rotation || 0) - 5);
    }
    scheduleRender();
    pushHistory();
  });
  el.btnSlotRotRight.addEventListener('click', () => {
    const st = getSelectedSticker();
    if (st) {
      st.rotation = Math.min(180, (st.rotation || 0) + 10);
    } else {
      const tr = ensureTransform(state.selectedSlot);
      if (state.templateId === 'freestyle') tr.rot = Math.min(45, (tr.rot || 0) + 5);
      else tr.rotation = Math.min(45, (tr.rotation || 0) + 5);
    }
    scheduleRender();
    pushHistory();
  });
  el.btnSlotOrder.addEventListener('click', () => {
    const st = getSelectedSticker();
    if (st) {
      state.stickers = state.stickers.filter((x) => x.id !== st.id);
      state.stickers.push(st);
      scheduleRender();
      pushHistory();
      return;
    }
    if (state.templateId === 'freestyle') {
      let maxZ = 1;
      Object.values(state.slotTransforms).forEach((t) => {
        if (t && (t.z || 0) > maxZ) maxZ = t.z;
      });
      const tr = ensureTransform(state.selectedSlot);
      tr.z = maxZ + 1;
      scheduleRender();
      pushHistory();
      showToast('已將照片移至最上層');
    } else {
      const tpl = getTemplateById(state.templateId);
      if (tpl.slots > 1) {
        const a = state.selectedSlot;
        const b = (a + 1) % tpl.slots;
        const tmp = state.photos[a];
        state.photos[a] = state.photos[b];
        state.photos[b] = tmp;
        state.selectedSlot = b;
        scheduleRender();
        pushHistory();
        showToast(`已對調格位 ${a + 1} 與 ${b + 1}`);
      }
    }
  });
  el.btnSlotDelete.addEventListener('click', () => {
    if (!state.selectedStickerId) return;
    state.stickers = state.stickers.filter((x) => x.id !== state.selectedStickerId);
    state.selectedStickerId = null;
    scheduleRender();
    pushHistory();
  });
  el.btnSlotPickMark.addEventListener('click', () => {
    const idx = state.selectedSlot;
    const set = new Set(state.layoutOpts.pickedSlots || []);
    if (set.has(idx)) set.delete(idx);
    else set.add(idx);
    state.layoutOpts.pickedSlots = Array.from(set);
    updateSlotBar();
    scheduleRender();
    pushHistory();
  });
  el.btnSlotReset.addEventListener('click', () => {
    delete state.slotTransforms[state.selectedSlot];
    scheduleRender();
    pushHistory();
  });

  // Custom Preset Studio & .cube LUT Import
  el.btnNewPreset.addEventListener('click', () => openPresetDialog(null));
  el.btnImportPreset.addEventListener('click', () => {
    el.fileInputPreset.value = '';
    el.fileInputPreset.click();
  });
  el.btnClosePreset.addEventListener('click', () => el.presetDialog.close());
  el.btnExportPresetJson.addEventListener('click', exportPresetAsJson);

  const cpPairs = [
    [el.cpExposure, el.vCpExposure],
    [el.cpContrast, el.vCpContrast],
    [el.cpSaturation, el.vCpSaturation],
    [el.cpWarmth, el.vCpWarmth],
    [el.cpHighlights, el.vCpHighlights],
    [el.cpShadows, el.vCpShadows],
    [el.cpBlackPoint, el.vCpBlackPoint],
    [el.cpFade, el.vCpFade],
    [el.cpGrain, el.vCpGrain],
    [el.cpVignette, el.vCpVignette],
  ];
  cpPairs.forEach(([inp, valEl]) => {
    inp.addEventListener('input', () => {
      valEl.textContent = inp.value;
    });
  });

  el.presetForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const payload = readPresetFormPayload();
    if (!payload) {
      showToast('請輸入有效的底片名稱');
      return;
    }
    const existingIdx = state.customPresets.findIndex((x) => x.id === payload.id);
    if (existingIdx >= 0) state.customPresets[existingIdx] = payload;
    else state.customPresets.unshift(payload);
    saveCustomPresets();
    selectPreset(payload.id);
    el.presetDialog.close();
    showToast(`已儲存底片檔「${payload.name}」`);
  });

  // Export dialog & Collage / Batch toggle
  el.btnExport.addEventListener('click', () => handleExport('collage'));
  el.btnExportModeCollage.addEventListener('click', () => handleExport('collage'));
  el.btnExportModeBatch.addEventListener('click', () => handleExport('batch'));
  el.btnCloseExport.addEventListener('click', () => {
    el.exportDialog.close();
    cleanupExportUrls();
  });
  el.btnDownloadFiles.addEventListener('click', downloadExportFiles);
  el.btnShareFiles.addEventListener('click', async () => {
    try {
      await navigator.share({
        files: state.exportFiles,
        title: 'Koma 底片成品',
      });
    } catch (err) {
      if (err && err.name !== 'AbortError') {
        downloadExportFiles();
      }
    }
  });

  setupStageGestures();
}

// --- Boot ---
async function init() {
  loadStorage();
  try {
    state.lutPresets = await loadAllLuts();
  } catch {
    state.lutPresets = [];
  }

  const initialPreset = getActivePreset();
  state.presetId = initialPreset.id;
  state.tune.grain = initialPreset.grain ?? 0.14;
  state.tune.vignette = initialPreset.vignette ?? 0.16;
  state.tune.halation = initialPreset.halation ?? 0;

  buildDialTicks();
  syncControlsFromState();
  renderBrandStrip();
  renderPresetStrip();
  renderTemplateStrip();
  renderStickerStrip();
  renderAspectPicker();
  renderLayoutOptions();
  updateCameraTelemetry();
  bindEvents();
  checkPendingDraft();

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

init();

window.__KOMA_TEST__ = {
  state,
  engine,
  loadSampleDemo,
  selectPreset,
  renderStage,
  undo,
  redo,
  getTemplates: () => TEMPLATES,
  getPresets: () => FILM_PRESETS,
  analyzeImage,
  extractPalette,
};
