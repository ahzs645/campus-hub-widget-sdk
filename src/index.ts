// === Widget Registry ===
export {
  defineWidget,
  registerWidgetModule,
  type RegisterWidgetModuleOptions,
  getWidgetLabel,
  getWidgetManifest,
  getAllWidgetManifests,
  getWidgetOptionsLoader,
  getWidgetRegistrationKind,
  registerWidget,
  getWidget,
  getAllWidgets,
  getWidgetComponent,
  buildWidgetInitialProps,
  registerWidgetLoader,
  getWidgetLoader,
  getAllWidgetLoaders,
  type WidgetManifestEntry,
  type WidgetModule,
  type WidgetDefinition,
  type WidgetComponentProps,
  type WidgetOptionsProps,
  type WidgetDefaultPropsFactory,
  type SourceType,
  type SourceBinding,
  type LinkedSource,
} from './lib/widget-registry';

export {
  WidgetOptionsSurfaceProvider,
  useWidgetOptionsSurface,
  HostRendersPreviewProvider,
  useHostRendersPreview,
  shouldHideGalleryControl,
  MediaPickerProvider,
  useMediaPicker,
  SourcePickerProvider,
  useSourcePicker,
  useSourceDisabledReason,
  NestedWidgetEditorProvider,
  useNestedWidgetEditor,
  type WidgetOptionsSurface,
  type GalleryControlMetadata,
  type MediaPickRequest,
  type SourcePickRequest,
  type SourcePickerFn,
  type SourceDisabledReasonFn,
  type NestedWidgetEditRequest,
  type NestedWidgetEditorFn,
} from './lib/widget-options-surface';

export {
  getSourceReference,
  getSourceReferences,
  matchSourceToBindings,
  applySourceBinding,
  removeSourceBinding,
  detachChangedSourceReferences,
  type SourceReference,
  type SourceBindingMatch,
} from './lib/source-bindings';

export {
  WidgetPreviewProvider,
  useWidgetPreview,
  buildWidgetPreviewProps,
} from './lib/widget-preview';

// === Data Utilities ===
export {
  fetchJsonWithCache,
  fetchTextWithCache,
  buildCacheKey,
  buildProxyUrl,
  getCorsProxyUrl,
  isEntryFresh,
  type CacheEntry,
  type FetchCacheOptions,
} from './lib/data-cache';

export {
  parseICal,
  parseRss,
  type RssItem,
  type ICalEvent,
} from './lib/feeds';

export {
  fetchFormattedRss,
  fetchRemoteFeed,
  type RssFormatter,
  type FormattedRssContent,
  type RemoteFeedItem,
  type RemoteFeedResult,
} from './lib/feed-sources';

// === Source Capabilities ===
export {
  analyzeSourcePayload,
  describeCapabilities,
  meetsRequirement,
  formatLabel,
  type SourceCapabilities,
  type SourceRequirement,
  type SourceFormat,
  type AnalyzeInput,
} from './lib/source-capabilities';

// === Runtime Visibility Conditions ===
export {
  VISIBILITY_SIGNAL_KEY_MAX_LENGTH,
  VISIBILITY_SIGNAL_KEY_PATTERN,
  evaluateVisibilityCondition,
  isVisibilityScalar,
  isVisibilitySignalKey,
  normalizeVisibilityCondition,
  parseVisibilityScalar,
  type SimpleVisibilityCondition,
  type VisibilityScalar,
  type VisibilitySignal,
} from './lib/visibility-condition';

export {
  getSourceAdapter,
  resolveSourceAdapter,
  normalizeSourcePayload,
  parseRockGymProOccupancy,
  parseUNBCRooftopWeather,
  parseUNBCReleases,
  type NormalizedSourceItem,
  type NormalizedSourceResult,
  type NormalizedOccupancy,
  type NormalizedWeatherObservation,
  type SourceAdapter,
  type SourceAdapterInput,
  type SourceAdapterOptions,
  type SourceImageQuality,
} from './lib/source-adapters';

export {
  DEFAULT_GROUP_FITNESS_URL,
  WEEKDAY_NAMES,
  getTodayWeekday,
  isWeekdayName,
  parseGroupFitnessSchedule,
  type GroupFitnessRow,
  type GroupFitnessSection,
  type GroupFitnessViewMode,
  type ParsedGroupFitnessSchedule,
  type WeekdayName,
} from './lib/group-fitness-source';

export {
  CAFETERIA_DAY_NAMES,
  DEFAULT_CAFETERIA_MENU_URL,
  categoriseCafeteriaHtml,
  categorizeDanaSections,
  createEmptyCafeteriaMenu,
  extractDanaIframeUrls,
  getCafeteriaMenuStatus,
  hasCafeteriaMenuContent,
  loadCafeteriaSource,
  normalizeCafeteriaPayload,
  parseDanaMenuHtml,
  type CafeteriaMealSection,
  type CafeteriaMenuItem,
  type CafeteriaMenuStatus,
  type LoadCafeteriaSourceOptions,
  type NormalizedCafeteriaSource,
  type ParsedCafeteriaMenu,
} from './lib/cafeteria-source';

export {
  normalizeClubsPayload,
  parseClubsFromApi,
  parseClubsFromHtml,
  type ClubItem,
} from './lib/club-source';

export {
  normalizeConfessionsPayload,
  parseConfessionsFromMarkup,
  type ConfessionItem,
  type RawConfession,
} from './lib/confessions-source';

export {
  createDefaultLibCalPreviewRequest,
  createLibCalAvailabilityFormData,
  DEFAULT_LIBCAL_AVAILABILITY_URL,
  normalizeLibCalGridResponse,
  type LibCalAvailabilityQuery,
  type LibCalGridResponse,
  type LibCalSlot,
} from './lib/libcal-source';

export {
  parseGeoMetWeather,
  type GeoMetWeatherObservation,
} from './lib/geomet-weather-source';

export {
  extractRadioNowPlaying,
  type RadioNowPlaying,
} from './lib/radio-source';

// === Video Utilities ===
export {
  detectVideoSource,
  extractVideoId as extractVideoIdFromUrl,
  getVideoThumbnailUrl,
  fetchOEmbed,
  type VideoSource,
  type VideoMeta,
} from './lib/video-utils';

// === Hooks ===
export { useFitScale, useAdaptiveFitScale } from './hooks/useFitScale';
export { useTextResize } from './hooks/useTextResize';
export { useLoopingAutoScroll } from './hooks/useLoopingAutoScroll';
export { useTransitionSettled } from './hooks/useTransitionSettled';
export { useWakeLock } from './hooks/useWakeLock';
export { useEvents, useEventsState, formatDate, formatTime, type CalendarEvent, type EventsState, type UseEventsOptions } from './hooks/useEvents';

// === Icon Names ===
export type { IconName } from './lib/icon-names';

// === Components ===
export { default as AppIcon } from './components/AppIcon';

// === UI Form Components ===
export { default as FormInput } from './components/ui/FormInput';
export { default as FormSelect } from './components/ui/FormSelect';
export { default as FormSwitch } from './components/ui/FormSwitch';
export { default as FormStepper } from './components/ui/FormStepper';

// === Declarative Options Schema (ported from TRMNL custom_fields) ===
export { default as SchemaOptionsForm } from './components/SchemaOptionsForm';
export {
  defaultsFromSchema,
  requiredFields,
  isFieldVisible,
  isFieldValueMissing,
  type WidgetFieldType,
  type WidgetFieldOption,
  type WidgetFieldCondition,
  type WidgetOptionsField,
  type WidgetOptionsSchema,
} from './lib/options-schema';

// === Primitives (reusable themed UI building blocks for widgets) ===
export {
  ThemedContainer,
  ThemedText,
  ThemedCard,
  Badge,
  ProgressBar,
  DotIndicator,
  SectionHeader,
  ScrollableList,
  PulsingDot,
  IconText,
  OptionsPanel,
  OptionsSection,
  OptionsPreview,
  PillIndicator,
  MarqueeText,
  DarkContainer,
  FadeOverlay,
  Skeleton,
  StatDisplay,
  type WidgetTheme,
} from './components/primitives';

// === Display Widget Components ===
export { DISPLAY_WIDGET_COMPONENTS, preloadDisplayWidgetComponent } from './lib/display-widget-components';

// === Dot Matrix ===
export { DotMatrixText, textToChars, FONT, type DotChar } from './lib/dot-matrix';

// === Remote Widgets ===
export {
  REMOTE_WIDGET_FORMAT_VERSION,
  REMOTE_WIDGET_RUNTIME_VERSION,
  REMOTE_WIDGET_RUNTIME_GLOBAL,
  REMOTE_WIDGET_EXTERNALS,
  validateRemoteWidgetManifest,
  type RemoteWidgetManifest,
} from './lib/remote-widget-manifest';

export {
  installRemoteWidgetRuntime,
  loadRemoteWidgetBundle,
  type RemoteWidgetRuntime,
  type LoadRemoteWidgetBundleOptions,
} from './lib/remote-widgets';

// === Signaling ===
// Types are declared here, not re-exported from the engine, so a widget
// package can typecheck and build with only the SDK installed.
export {
  createSignalingClient,
  registerSignalingImplementation,
  hasSignalingImplementation,
  type SignalingClientFactory,
  type CreateSignalingClientOptions,
  type SignalingClient,
  type SignalingConfig,
  type SignalingEventCallback,
  type SignalingRole,
} from './lib/signaling';

export {
  DARK_SURFACE,
  contrastRatio,
  inkStyle,
  mixColors,
  normalizeCounterTheme,
  normalizeWidgetAppearance,
  readableText,
  themeForTone,
  themeTone,
  widgetSurfaceStyle,
  widgetTheme,
  type ThemeTone,
  type WidgetAppearance,
} from './lib/appearance';
