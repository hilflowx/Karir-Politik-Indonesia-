export type Language = 'id' | 'en';
export type ThemeMode = 'light' | 'dark';
export type Gender = 'male' | 'female';
export type AvatarHairStyle =
  | 'pendek'
  | 'textured_fade'
  | 'belah'
  | 'bergelombang'
  | 'panjang'
  | 'hijab'
  | 'cepuk'
  | 'afro';
export type AvatarOutfitStyle =
  | 'jaket'
  | 'jersey'
  | 'jersey_mu'
  | 'jersey_persib'
  | 'kemeja'
  | 'batik';
export type AvatarAccessory = 'none' | 'headphone' | 'kacamata' | 'peci' | 'udeng' | 'jam' | 'bros';
export type AvatarEyeStyle = 'bulat' | 'teduh' | 'tajam' | 'cerah';
export type AvatarLayerId = 'badan' | 'baju' | 'kepala' | 'mata' | 'rambut' | 'aksesori';

/**
 * Canonical layered avatar selection object shared across bust portraits
 * and full-body sprites at every age stage for full visual consistency.
 */
export interface AvatarLayers {
  kulit: string;
  rambut: AvatarHairStyle;
  warnaRambut: string;
  mata: AvatarEyeStyle;
  baju: AvatarOutfitStyle;
  warnaBaju: string;
  aksesori: AvatarAccessory;
}

export interface AvatarConfig {
  skinTone: string;
  hairColor: string;
  hairStyle: AvatarHairStyle;
  eyeStyle?: AvatarEyeStyle;
  outfitStyle?: AvatarOutfitStyle;
  outfitColor: string;
  accessory: AvatarAccessory;
  layers?: AvatarLayers;
  presetId?: string;
  headKey?: string;
}
export type Screen =
  | 'menu'
  | 'create'
  | 'game'
  | 'history'
  | 'leaderboard'
  | 'shop'
  | 'settings';

export type GameTab =
  | 'stage'
  | 'activities'
  | 'calendar'
  | 'profile'
  | 'family'
  | 'education'
  | 'career'
  | 'wealth'
  | 'social'
  | 'politics'
  | 'palace'
  | 'events'
  | 'cloud';

export type ProvinceGroup =
  | 'kota_besar'
  | 'padat_berkembang'
  | 'sumber_daya'
  | 'nusa_bali'
  | 'papua_maluku';

export type FamilyBackgroundId = 'biasa' | 'pedagang' | 'pns' | 'dinasti';

export interface Stats {
  kesehatan: number;
  kecerdasan: number;
  karisma: number;
  integritas: number;
  popularitas: number;
  jaringan: number;
}

export interface ProvinceData {
  id: number;
  name: string;
  region: string;
  group: ProvinceGroup;
  language: string;
  cities: string[];
  regencies: string[];
  modifiers: Partial<Stats> & { modalEkonomi?: number };
}

export interface PartyTemplate {
  id: string;
  name: string;
  shortName: string;
  status: string;
}

export type PartyIdeology = 'pancasila' | 'nasionalis' | 'religius' | 'kerakyatan';
export type PartyCouncilType = 'dewan_pembina' | 'dewan_syuro';
export type PartyDppRole = 'ketua_harian' | 'sekjen' | 'bendum';

export interface PartyCoverage {
  dpwPct: number; // Target UU Parpol: 100% provinsi
  dpdPct: number; // Target UU Parpol: 75% kabupaten/kota
  dpcPct: number; // Target UU Parpol: 50% kecamatan
}

export interface PartyState extends PartyTemplate {
  electability: number;
  treasury: number;
  cadreMachine: number;
  solidarity: number;
  relation: number;
  isPlayerFounded?: boolean;
  ideology?: PartyIdeology;
  colorHex?: string;
  councilType?: PartyCouncilType;
  verified?: boolean;
  coverage?: PartyCoverage;
  realCashJt?: number;
  foundedYear?: number;
  founderName?: string;
}

export type PartyRank =
  | 'none'
  | 'kader'
  | 'ranting'
  | 'cabang'
  | 'wilayah'
  | 'pusat'
  | 'ketum';

export type PropertyCategory = 'house' | 'commercial' | 'land' | 'vehicle';

export interface PropertyCatalogItem {
  id: string;
  nameId: string;
  nameEn: string;
  category: PropertyCategory;
  price: number;
  annualIncome: number;
  annualMaintenance: number;
  bonus: Partial<Stats>;
  ottRiskDelta?: number;
  mobilityBonus?: boolean;
  creditType: 'kpr' | 'vehicle' | 'cash';
}

export interface OwnedProperty {
  uid: string;
  catalogId: string;
  name: string;
  category: PropertyCategory;
  purchasePrice: number;
  annualIncome: number;
  annualMaintenance: number;
  financed: boolean;
}

export interface DebtItem {
  uid: string;
  type: 'kpr' | 'kendaraan' | 'usaha' | 'tidak_resmi';
  label: string;
  remainingPrincipal: number;
  annualPayment: number;
  yearsLeft: number;
  interestRate: number;
  linkedPropertyUid?: string;
}

export type BusinessTier = 'kecil' | 'menengah' | 'besar' | 'digital';
export type BusinessLegalForm = 'umkm' | 'pt_perorangan' | 'cv' | 'pt' | 'holding';

export interface HoldingUnit {
  name: string;
  categoryLabel: string;
  tier: BusinessTier;
  branchCount?: number;
  annualProfit?: number;
}

export interface OwnedBusiness {
  uid: string;
  name: string;
  tier: BusinessTier;
  categoryLabel: string;
  capital: number;
  annualProfit: number;
  riskLevel: number;
  legalForm?: BusinessLegalForm;
  nibRegistered?: boolean;
  subsidiaryCount?: number;
  holdingUnits?: HoldingUnit[];
  employees?: number;
  managedYear?: number;
  lastReturnPct?: number;
  lastCondition?: string;
  reputation?: number;
  morale?: number;
  compliance?: number;
  tenderYear?: number;
  branchCount?: number;
  crisisNote?: string;
}

export type InvestmentId =
  | 'emas'
  | 'reksadana_indeks'
  | 'saham_bluechip'
  | 'saham_teknologi'
  | 'kripto';

export type InvestmentRisk = 'sangat_rendah' | 'rendah' | 'menengah' | 'tinggi';

export interface InvestmentCatalogItem {
  id: InvestmentId;
  ticker: string;
  nameId: string;
  nameEn: string;
  risk: InvestmentRisk;
  riskLabelId: string;
  descId: string;
  minInvest: number; // Rp juta
  minReturnPct: number;
  maxReturnPct: number;
  dividendYieldPct: number; // annual yield paid to cash
  color: string;
  badgeBg: string;
  unitHint: string;
}

export interface InvestmentHolding {
  id: InvestmentId;
  investedCapital: number; // Rp juta
  currentValue: number; // Rp juta
  lastReturnPct: number;
}

export type MarketSentiment = 'bull' | 'neutral' | 'bear' | 'crisis';

export interface MarketState {
  year: number;
  sentiment: MarketSentiment;
  label: string;
  note: string;
  indices: Record<InvestmentId, number>; // normalized index starting at 100
  history: Record<InvestmentId, number[]>; // last up to 10 points
  lastChanges: Record<InvestmentId, number>; // % change last year
}

export type SchoolLevel = 'PAUD' | 'SD' | 'SMP' | 'SMA' | 'Universitas' | 'S2' | 'S3';

export interface SchoolOption {
  id: string;
  level: SchoolLevel;
  typeId: string;
  typeEn: string;
  minGrade: number;
  annualCost: number;
  graduationBonus: Partial<Stats> & { modalEkonomi?: number };
  networkTag?: string;
  networkPeerRole?: 'pejabat' | 'pengusaha' | 'diplomat' | 'tokoh';
  networkBonusOnEnroll?: number;
  descId?: string;
}

export type MajorCategoryId =
  | 'komputer_teknik'
  | 'hukum_politik'
  | 'kesehatan_sains'
  | 'ekonomi_sosial'
  | 'pendidikan_agama';

export interface MajorOption {
  id: string;
  nameId: string;
  nameEn: string;
  minGrade: number;
  bonus: Partial<Stats> & { modalEkonomi?: number };
  careerPathId: string;
  category?: MajorCategoryId;
}

export interface CampusOrgOption {
  id: string;
  nameId: string;
  nameEn: string;
  reqStat: 'grade' | keyof Stats;
  reqVal: number;
  bonus: Partial<Stats>;
  trackId: string;
}

export type ActivityCategory = 'akademik' | 'fisik' | 'kreatif' | 'sosial';

export interface EducationState {
  currentLevel: SchoolLevel | 'selesai' | 'prasekolah';
  currentSchoolId: string | null;
  lockedSchools?: Partial<Record<SchoolLevel, string>>;
  yearsInLevel: number;
  enrolledYear?: number;
  grade: number;
  majorId: string | null;
  majorLocked?: boolean;
  majorChanged: boolean;
  primaryOrgId: string | null;
  secondaryOrgId: string | null;
  completedLevels: SchoolLevel[];
  graduatedUniversity: boolean;
  graduatedS2?: boolean;
  graduatedS3?: boolean;
  highestDegree: string;
  degreePrefix?: string;
  degreeSuffix?: string;
  degreeHistory?: string[];
  tuitionFundedByParents?: boolean;
  parentTuitionContribution?: number;
  scholarshipApplied?: boolean;
  tuitionUnpaid?: boolean;
  tuitionOwed?: number;
}

export type WorkPathId =
  | 'none'
  | 'swasta'
  | 'pns'
  | 'pengusaha'
  | 'profesional'
  | 'lsm';

export type BureaucracyTrackId =
  | 'pns_daerah'
  | 'asn_kementerian'
  | 'asn_pppk'
  | 'asn_kemenkeu'
  | 'asn_diplomat'
  | 'asn_guru_nakes'
  | 'kejaksaan'
  | 'tni_polri'
  | 'tni_akmil'
  | 'tni_bintara'
  | 'tni_ad_akmil'
  | 'tni_ad_bintara'
  | 'tni_al_aal'
  | 'tni_al_bintara'
  | 'tni_au_aau'
  | 'tni_au_bintara'
  | 'polri_akpol'
  | 'polri_bintara'
  | 'yudikatif'
  | 'mahkamah_agung'
  | 'mahkamah_konstitusi'
  | 'komisi_yudisial'
  | 'bin'
  | 'lembaga'
  | 'kpk'
  | 'bpk'
  | 'bawaslu'
  | 'ombudsman'
  | 'bumn'
  | 'bumn_bank'
  | 'bumn_energi'
  | 'bumn_telko'
  | 'bumn_infra'
  | 'bumn_industri'
  | 'bumn_pangan'
  | 'bumn_wisata';

export interface CareerState {
  workPath: WorkPathId;
  workJobId?: string | null;
  workTitle: string;
  workSalary: number;
  yearsInJob: number;
  bureaucracyTrack: BureaucracyTrackId | null;
  bureaucracyRankIndex: number;
  politicalLevel: number;
  politicalTitle: string;
  politicalSalary: number;
  ministerialTitle: string | null;
  ministerialPerformance: number;
  mustResignToRun: boolean;
  partyId: string | null;
  partyRank: PartyRank;
  partyDppRole?: PartyDppRole | null;
  partyOfficeSinceYear?: number;
  partyLoyalty: number;
  partyActionThisYear: boolean;
  partyActionsUsedThisYear?: number;
  partyActionsYear?: number;
  partyActivityIdsThisYear?: string[];
  recommendedForOfficeLevel: number | null;
  hasPenaltyFromSwitch: boolean;
  resignedFromRestrictedRole: boolean;
  maharTotalPaid?: number;
  casesDoneThisYear?: number;
  casesYear?: number;
  casesResolvedIds?: string[];
  sideJobId?: string | null;
  sideJobTitle?: string;
  sideJobSalary?: number;
  jobSatisfaction?: number;
  jobPerformance?: number;
  workStress?: number;
  agencyReputation?: number;
  dutiesDoneThisYear?: number;
  dutiesYear?: number;
  tenureYears?: number;
  commandAssignment?: string;
  commandScope?: string;
  contractType?: 'PKWT' | 'PKWTT';
  privateRankIndex?: number;
  loyaltyScore?: number;
  baseJobSalary?: number;
  termStart?: number;
  termEnd?: number;
  presidentialTermsServed?: number;
  formerPresident?: boolean;
  rankYears?: number;
  jobStartYear?: number;
  lastPromotionYear?: number;
  serviceHistory?: ServiceHistoryEntry[];
  politicalHistory?: PoliticalHistoryEntry[];
}

export type ServiceExitStatus =
  | 'mengundurkan_diri'
  | 'purnawirawan'
  | 'pensiun'
  | 'mutasi'
  | 'promosi_kabinet'
  | 'selesai_jabatan';

export interface ServiceHistoryEntry {
  id: string;
  trackId?: BureaucracyTrackId | null;
  institution: string;
  group: 'tni_polri' | 'asn' | 'bumn' | 'hukum_lembaga' | 'swasta' | 'politik';
  lastTitle: string;
  startYear: number;
  endYear: number;
  yearsServed: number;
  exitStatus: ServiceExitStatus;
  retiredTitle?: string;
  note?: string;
}

export type PoliticalHistoryKind =
  | 'partai_gabung'
  | 'partai_pindah'
  | 'pemilu_menang'
  | 'pemilu_kalah'
  | 'dilantik_menteri'
  | 'jabat_presiden'
  | 'selesai_jabatan'
  | 'reshuffle'
  | 'mundur_politik';

export interface PoliticalHistoryEntry {
  id: string;
  year: number;
  age: number;
  kind: PoliticalHistoryKind;
  title: string;
  detail: string;
  officeLevel?: number;
  voteShare?: number;
  partyId?: string | null;
}

export type ChildSchoolTrack = 'negeri' | 'swasta' | 'unggulan' | 'internasional';

export interface PartnerCandidate {
  id: string;
  name: string;
  age: number;
  source: 'kampus' | 'kantor' | 'organisasi' | 'sosial' | 'keluarga';
  roleLabel: string;
  educationLabel?: string;
  compatibility?: number;
  bonusStat: 'karisma' | 'jaringan';
  bonusAmount: number;
  closeness: number;
  provinceName: string;
  religion?: ReligionId;
}

export interface SpouseState extends PartnerCandidate {
  weddingType: 'sederhana' | 'besar';
  yearsMarried: number;
  scrutiny: number;
}

export interface ChildState {
  id: string;
  name: string;
  gender: Gender;
  age: number;
  stats: Stats;
  schoolStatus: string;
  schoolTrack?: ChildSchoolTrack;
  annualCost?: number;
  notableEvent: string;
  avatar?: AvatarConfig;
  avatarSeed?: string;
}

export interface FamilyMember {
  relation: 'Ayah' | 'Ibu' | 'Saudara';
  name: string;
  age: number;
  alive: boolean;
  note: string;
  educationLabel?: string;
  occupationLabel?: string;
  gender?: Gender;
  avatar?: AvatarConfig;
  avatarSeed?: string;
  preserveProfile?: boolean;
}

export interface FamilyPoliticalOffice {
  memberKey: string;
  memberName: string;
  officeId: string;
  officeTitle: string;
  shortTitle: string;
  electedYear: number;
  termEnd: number;
  campaignBoostBonus: number;
  trustBonus: number;
}

export interface FamilyBusinessInfo {
  name: string;
  sector: string;
  tier: BusinessTier;
  capital: number;
  annualProfit: number;
  employees: number;
  inheritAge: number;
  description: string;
}

export interface FamilyState {
  background: FamilyBackgroundId;
  familyPressure: number;
  parentsAndSiblings: FamilyMember[];
  dating: PartnerCandidate | null;
  spouse: SpouseState | null;
  children: ChildState[];
  lastChildYear?: number;
  divorcePenaltyYears: number;
  legacyPoints: number;
  familyBusiness?: FamilyBusinessInfo;
  inheritedBusinessYear?: number;
  inheritedBusinessChoice?: 'ambil_alih' | 'kelola_bersama' | 'dividen';
  familySupportPaidYear?: number;
  familySupportStreak?: number;
}

export interface CoalitionMember {
  partyId: string;
  promisedSeats: number;
  keptPromise: boolean | null;
}

export interface ElectionState {
  id: string;
  type: 'pileg_dprd_kab' | 'pilkada_kab' | 'pileg_dprd_prov' | 'pilkada_prov' | 'pileg_dpr' | 'pilpres';
  targetLevel: number;
  title: string;
  basePopularity: number;
  winThreshold: number;
  lossPenalty: number;
  year: number;
  round: 1 | 2;
  independent: boolean;
  fundingSource: 'pribadi' | 'sumbangan' | 'mahar';
  campaignBoost: number;
  debateDone: boolean;
  fieldDone: boolean;
  adsDone: boolean;
  runningMateName: string | null;
  runningMateProvince: string | null;
  runningMateBoost: number;
  coalition: CoalitionMember[];
  rejectedCoalitionPartyIds?: string[];
  candidateElectability: number;
  stage?: ElectionStage;
  fieldCount?: number;
  adsCount?: number;
  donorRiskNote?: string;
  candidateCount?: number;
  promises?: CampaignPromise[];
  maneuversUsed?: string[];
  runoffFromRound1Vote?: number;
  runoffRivalName?: string;
}

export interface BudgetAllocation {
  pendidikan: number;
  kesehatan: number;
  infrastruktur: number;
  pertanian: number;
  bansos: number;
}

export interface DelayedEffect {
  id: string;
  triggerYear: number;
  label: string;
  description: string;
  statDelta: Partial<Stats>;
  cashDelta: number;
  approvalDelta: number;
  economyDelta: number;
  ottRiskDelta: number;
}

// Childhood & Teenage Realistic Development (0-17)
export type ChildhoodStage =
  | 'bayi'
  | 'balita'
  | 'sd_awal'
  | 'sd_akhir'
  | 'remaja_awal'
  | 'remaja_akhir'
  | 'dewasa';

export interface ChildDevStats {
  kreativitas: number;
  kepemimpinan: number;
  disiplin: number;
  kepercayaanDiri: number;
  pengetahuan: number;
  sosial: number;
}

export interface FriendEntry {
  id: string;
  name: string;
  role: 'teman' | 'sahabat' | 'mentor';
  gender: Gender;
  closeness: number; // 0..100
  metStage: ChildhoodStage;
  note: string;
}

export interface ChildhoodState {
  stage: ChildhoodStage;
  activitiesQuota: number;
  activitiesLeft: number;
  actionsTakenThisYear: string[];
  devStats: ChildDevStats;
  attendance: number; // 0..100
  homeworkScore: number; // 0..100
  allowance: number; // Rp ribu (for age 10-17 realistic pocket money)
  dreamJob: string;
  schoolTrack: 'umum' | 'smk' | 'pesantren' | null;
  schoolRole: string; // e.g. 'Anggota OSIS', 'Ketua OSIS'
  afterSchoolPlan: 'kuliah' | 'kerja' | 'pelatihan' | null;
  scholarshipEligible: boolean;
  achievements: string[];
  friends: FriendEntry[];
  /** Annual friendship interaction token quota (default 5/year) */
  friendTokensQuota?: number;
  friendTokensLeft?: number;
}

export interface RivalState {
  id: string;
  name: string;
  gender: Gender;
  partyId: string;
  suitColor: string;
  electability: number; // 1..40
  relation: number; // -100..100
  memories: string[]; // capped to last 5
}

export interface MiniGameMeta {
  debateWins: number;
  blitzBestScore: number;
  debateDoneElectionId: string | null;
  blitzDoneElectionId: string | null;
}

export interface AdultActivityMeta {
  quota: number;
  left: number;
  actionsTakenThisYear: string[];
}

export interface DynamicPresidentRecord {
  order: number;
  name: string;
  vicePresident: string;
  partyId: string;
  birthYear: number;
  termStart: number;
  termEnd: number;
  era: string;
  note: string;
  status: 'aktif' | 'selesai' | 'pensiun' | 'wafat';
  isPlayer?: boolean;
}

export interface PoliticianLifeState {
  id: string;
  name: string;
  partyId: string;
  birthYear: number;
  role: string;
  status: 'aktif' | 'pensiun' | 'wafat';
  termsServed: number;
  note?: string;
  endedYear?: number;
}

export type CabinetPresetId = 'ramping' | 'standar' | 'besar';

export interface PresidencyMeta {
  currentOrder: number;
  currentTermStart: number;
  currentTermEnd: number;
  history: DynamicPresidentRecord[];
  politicians: PoliticianLifeState[];
  customCabinet?: Record<string, string>;
  cabinetName?: string;
  cabinetPreset?: CabinetPresetId;
  mergedSectors?: Record<string, boolean>;
  cabinetConfirmedYear?: number;
  reshuffleHistory?: { year: number; role: string; oldName: string; newName: string }[];
  lastReshuffleYear?: number;
  lastPolicyYear?: number;
}

export interface NetWorthPoint {
  year: number;
  age: number;
  netWorth: number;
}

export interface ApprovalTrendPoint {
  year: number;
  age: number;
  approval: number;
  trust: number;
}

export interface AppointedDeputy {
  id: string;
  name: string;
  source: 'anak' | 'pasangan' | 'saudara' | 'orang_tua' | 'rival' | 'kader';
  title: string;
  relationLabel: string;
  appointedYear: number;
  gender: Gender;
  age: number;
}

export type OfficeProtocolTier = 'sederhana' | 'biasa' | 'atas';

export interface GovernanceMeta {
  legislatureChamber?: 'dpr_ri' | 'dpd_ri';
  selectedCommissionId?: string;
  completedPrograms?: { year: number; id: string; title: string; roleKey: string }[];
  diplomacyRelations?: Record<string, number>;
  attendedSummits?: {
    year: number;
    summitId: string;
    title: string;
    track?: 'sherpa' | 'finance' | 'bebas' | 'umum';
    topicTitle?: string;
    outcomeSummary?: string;
    partnerCountryIds?: string[];
  }[];
  programActionsUsed?: number;
  programActionsYear?: number;
  commissionActionsUsed?: number;
  commissionActionsYear?: number;
  diplomacyActionsUsed?: number;
  diplomacyActionsYear?: number;
  citizenActionsUsed?: number;
  citizenActionsYear?: number;
  deputy?: AppointedDeputy | null;
  trust?: number; // 0-100, default 60 on promotion/office change
  promotionDelayYears?: number; // Kader sanction: blocks promotion/election for 1 year
  lastSanctionMessage?: string | null;
  lastSanctionYear?: number;
  docChecksYear?: number;
  resolvedDocIds?: string[];
  officeProtocol?: OfficeProtocolTier;
  staffTeam?: Record<string, AppointedDeputy>;
}

export interface WorldMeta {
  childhood: ChildhoodState;
  rivals: RivalState[];
  regionalSupport: Record<string, number>; // provinceId string -> 0..100
  miniGames: MiniGameMeta;
  adultActivity?: AdultActivityMeta;
  presidency?: PresidencyMeta;
  governance?: GovernanceMeta;
  netWorthHistory?: NetWorthPoint[];
  approvalHistory?: ApprovalTrendPoint[];
  familyInteractions?: {
    year: number;
    usedKeys: string[];
  };
  familyOffices?: Record<string, FamilyPoliticalOffice>;
  familyOfficeAttempts?: {
    year: number;
    memberKeys: string[];
  };
  familyOfficeActions?: {
    year: number;
    usedKeys: string[];
  };
  dynastyScrutiny?: number;
  familyOpposition?: Record<
    string,
    {
      memberName: string;
      sinceYear: number;
      reason: string;
    }
  >;
  schoolRivals?: Record<
    string,
    { relation: number; rivalry: number; lastYear?: number; memory?: string }
  >;
  /** Annual rival interaction limit (default 3/year, resets each year) */
  rivalActionsQuota?: number;
  rivalActionsLeft?: number;
  familyActivity?: {
    year: number;
    keluarga: number;
    orangtua: number;
    anak: number;
    kencan: number;
  };
  campaignProvincesYear?: number;
  campaignProvincesUsed?: string[];
  annualSummarySeenYear?: number;
  campaignPromises?: CampaignPromise[];
  achievementsUnlocked?: string[];
  tutorialCompleted?: boolean;
  prevYearSnapshot?: YearSnapshot;
  lastYearEvents?: string[];
  donorPressureTriggered?: boolean;
  social?: SocialMeta;
}

// ==========================================
// Sosial & Amal: Yayasan, Panti, Hewan, Fasilitas, Ibadah
// ==========================================

export type FoundationFocus =
  | 'pendidikan'
  | 'kemanusiaan'
  | 'lingkungan'
  | 'keagamaan'
  | 'terpadu';

export type FoundationRoleId =
  | 'pembina'
  | 'ketua'
  | 'sekretaris'
  | 'bendahara'
  | 'pengawas';

export type FoundationOrgan = 'pembina' | 'pengurus' | 'pengawas';

export interface FoundationMemberAssignment {
  roleId: FoundationRoleId;
  name: string;
  sourceKey: string; // e.g. 'Ayah:...' / 'Ibu:...' / 'Pasangan:...' / 'pro:...'
  isFamily: boolean;
  relationLabel: string;
}

export interface FoundationState {
  established: boolean;
  name: string;
  focus: FoundationFocus;
  foundedYear: number;
  endowment: number; // Rp juta (dana abadi)
  transparency: number; // 0..100
  lastAuditYear?: number;
  totalDonated: number; // Rp juta kumulatif
  members: Partial<Record<FoundationRoleId, FoundationMemberAssignment>>;
  lastReport?: string;
}

export type FosterLevel = 'PAUD' | 'SD' | 'SMP' | 'SMA/SMK' | 'Kuliah' | 'Lulus';

export interface FosterChild {
  id: string;
  name: string;
  gender: Gender;
  age: number;
  level: FosterLevel;
  grade: number; // 40..100
  spirit: number; // 40..100
  dreamJob: string;
  majorChoice?: string;
  annualCost: number; // Rp juta
  sponsoredExtraYear?: number;
  visitedYear?: number;
  enteredYear: number;
  track: 'smk' | 'kuliah';
}

export interface FosterAlumni {
  id: string;
  name: string;
  gender: Gender;
  graduatedYear: number;
  finalEducation: string;
  careerTitle: string;
  impactNote: string;
}

export interface OrphanageState {
  opened: boolean;
  name: string;
  capacity: number;
  children: FosterChild[];
  alumni: FosterAlumni[];
  lastVisitYear?: number;
}

export interface AnimalShelterState {
  opened: boolean;
  name: string;
  capacity: number;
  animals: number;
  health: number; // 0..100
  cleanliness: number; // 0..100
  totalRescued: number;
  totalAdopted: number;
  lastVetYear?: number;
  lastAdoptionYear?: number;
}

export type FacilityCategory = 'gedung' | 'taman' | 'ibadah';

export type FacilityBlueprintId =
  | 'perpustakaan'
  | 'rumah_singgah'
  | 'klinik_gratis'
  | 'balai_latihan'
  | 'gedung_sekolah'
  | 'taman_baca'
  | 'taman_kota'
  | 'lapangan_warga'
  | 'masjid'
  | 'gereja'
  | 'pura'
  | 'vihara'
  | 'klenteng';

export interface SocialFacility {
  id: string;
  blueprintId: FacilityBlueprintId;
  category: FacilityCategory;
  name: string;
  level: 1 | 2 | 3;
  builtYear: number;
  annualMaintenance: number; // Rp juta
}

export type ReligionId =
  | 'islam'
  | 'kristen'
  | 'katolik'
  | 'hindu'
  | 'buddha'
  | 'konghucu'
  | 'netral';

export interface HajiQueueEntry {
  type: 'reguler' | 'khusus';
  portionNumber: string;
  registeredYear: number;
  yearsRemaining: number;
  depositPaid: number; // Rp juta
  balanceDue: number; // Rp juta
  withCompanion: boolean;
}

export interface PilgrimageRecord {
  id: string;
  packageId: string;
  title: string;
  year: number;
  age: number;
  companionNote: string;
  cost: number; // Rp juta
}

export interface SpiritualState {
  religion: ReligionId;
  hajiCompleted: boolean;
  hajiCount: number;
  umrahCount: number;
  pilgrimageCount: number;
  hajiQueue: HajiQueueEntry | null;
  history: PilgrimageRecord[];
  charityDoneYears: string[]; // `${year}:${actionId}`
  lastPilgrimageYear?: number;
  religionChangedReason?: string;
  religionChangedYear?: number;
}

export interface PublicActionHistoryEntry {
  id: string;
  actionId: string;
  title: string;
  year: number;
  age: number;
  outcome: 'damai_viral' | 'berhasil' | 'memanas';
  summary: string;
}

export interface PublicActionsState {
  year: number;
  used: number;
  actionIds: string[];
  civicReputation: number; // 0..100
  history: PublicActionHistoryEntry[];
}

export type CommunityContactRole = 'jurnalis' | 'aktivis' | 'tokoh_agama' | 'pengusaha' | 'akademisi';

export interface CommunityContact {
  id: string;
  name: string;
  gender: Gender;
  role: CommunityContactRole;
  orgLabel: string;
  closeness: number; // 0..100
  influence: number; // 1..100
  lastInteractedYear?: number;
  note: string;
}

export interface SocialMeta {
  foundation: FoundationState;
  orphanage: OrphanageState;
  animalShelter: AnimalShelterState;
  facilities: SocialFacility[];
  spiritual: SpiritualState;
  publicActions?: PublicActionsState;
  communityContacts?: CommunityContact[];
}

export interface EventChoice {
  id: string;
  label: string;
  summary: string;
  effectHint?: string;
  statDelta?: Partial<Stats>;
  devDelta?: Partial<ChildDevStats>;
  cashDelta?: number;
  modalEkonomiDelta?: number;
  approvalDelta?: number;
  trustDelta?: number;
  ottRiskDelta?: number;
  dirtyFundDelta?: number;
  loyaltyDelta?: number;
  closenessDelta?: number;
  gradeDelta?: number;
  achievement?: string;
  schoolRole?: string;
  afterSchoolPlan?: 'kuliah' | 'kerja' | 'pelatihan';
  dynastyScrutinyDelta?: number;
  familyPressureDelta?: number;
  inheritBusinessChoice?: 'ambil_alih' | 'kelola_bersama' | 'dividen';
  resignFamilyMemberKey?: string;
  setFamilyOpposition?: { memberKey: string; memberName: string; reason: string };
  clearFamilyOppositionKey?: string;
  delayedEffect?: Omit<DelayedEffect, 'id'>;
}

export type FamilyOfficeActionId =
  | 'koordinasi_anggaran'
  | 'konsolidasi_basis'
  | 'klarifikasi_isu';

export interface GameEvent {
  id: string;
  year: number;
  age: number;
  category:
    | 'childhood'
    | 'education'
    | 'family'
    | 'career'
    | 'policy'
    | 'crisis'
    | 'party'
    | 'election'
    | 'reshuffle';
  title: string;
  description: string;
  choices: EventChoice[];
  resolved?: boolean;
  chosenLabel?: string;
  isTierCrisis?: boolean;
  crisisTierLevel?: number;
}

export interface HistoryLogEntry {
  year: number;
  age: number;
  text: string;
  type: 'info' | 'good' | 'warn' | 'bad' | 'milestone';
}

export interface CareerActionRecord {
  year: number;
  age: number;
  type: string;
  officeLevel: number;
  delta?: number;
}

export interface GameState {
  id: string;
  status: 'active' | 'retired' | 'deceased' | 'imprisoned';
  endReason: string | null;
  generation: number;
  firstName: string;
  dynastyName: string;
  gender: Gender;
  avatar?: AvatarConfig;
  provinceId: number;
  provinceName: string;
  regencyName: string;
  regionalLanguage: string;
  age: number;
  year: number;
  stats: Stats;
  cash: number;
  modalEkonomi: number;
  dirtyFunds: number;
  /** Pernah melakukan kesalahan; membatasi statistik di bawah 100. */
  tainted?: boolean;
  ottRisk: number;
  ottCount: number;
  publicApproval: number;
  electionWins: number;
  electionLosses: number;
  hoaxPressure: number;
  legacyScoreBonus: number;
  education: EducationState;
  career: CareerState;
  family: FamilyState;
  properties: OwnedProperty[];
  debts: DebtItem[];
  businesses: OwnedBusiness[];
  investments?: InvestmentHolding[];
  market?: MarketState;
  parties: PartyState[];
  activeElection: ElectionState | null;
  budget: BudgetAllocation;
  budgetSetYear: number | null;
  delayedEffects: DelayedEffect[];
  pendingEvent: GameEvent | null;
  log: HistoryLogEntry[];
  actionRecords: CareerActionRecord[];
  lastNetCashFlow: number;
  lastIncome: number;
  lastExpenses: number;
  worldMeta?: WorldMeta;
}

export interface UserProfile {
  ownerId: string;
  displayName: string;
  coins: number;
  unlockedFrames: string[];
  activeFrame: string;
  hasConsultantPack: boolean;
  dynastyRenamesUsed: number;
  language: Language;
  theme: ThemeMode;
  soundEnabled: boolean;
  autoFillOnAdvance?: boolean;
  liteMode?: boolean;
}

export interface CareerHistoryRecord {
  id: string;
  characterName: string;
  dynastyName: string;
  provinceName: string;
  regencyName: string;
  finalOfficeTitle: string;
  finalOfficeLevel: number;
  endReason: string;
  finalAge: number;
  finalYear: number;
  finalNetWorth: number;
  verifiedScore: number;
  generation: number;
  partyName: string;
  electionWins: number;
  ottCount: number;
  createdAtMs: number;
  gameId?: string;
  endingTitle?: string;
  endingSummary?: string;
  achievements?: string[];
}

export interface LeaderboardRow {
  id: string;
  ownerId: string;
  playerDisplayName: string;
  characterName: string;
  dynastyName: string;
  officeTitle: string;
  officeLevel: number;
  provinceName: string;
  verifiedScore: number;
  weekKey: string;
  dayKey: string;
  generation: number;
  frameId: string;
}

export interface LocalScorePreview {
  verifiedScore: number;
  breakdown: {
    officeScore: number;
    electionScore: number;
    wealthScore: number;
    integrityScore: number;
    dynastyScore: number;
    longevityScore: number;
    ottPenalty: number;
  };
  rankTier: string;
  rewardCoins: number;
  calculatedAt: string;
  alreadyClaimed?: boolean;
  gameId: string;
}

export type ElectionStage = 'pendaftaran' | 'kampanye' | 'pemungutan_suara' | 'hasil';

export interface ElectionCalendarInfo {
  electionYear: number;
  yearsUntil: number;
  isElectionYear: boolean;
  cycleStart: number;
  stage: ElectionStage;
  stageLabel: string;
  canRegister: boolean;
  reason: string;
}

export type PromiseStatus = 'belum_dikerjakan' | 'berjalan' | 'selesai' | 'gagal';

export interface CampaignPromise {
  id: string;
  title: string;
  category: 'ekonomi' | 'pendidikan' | 'kesehatan' | 'infrastruktur' | 'integritas' | 'kesejahteraan';
  description: string;
  targetOfficeLevel: number;
  termStart?: number;
  termEnd?: number;
  metric: 'economy' | 'approval' | 'education_budget' | 'health_budget' | 'infra_budget' | 'bansos_budget' | 'integrity' | 'trust';
  targetValue: number;
  startValue: number;
  status: PromiseStatus;
  evaluatedYear?: number;
  progress?: number; // 0-100
  executedSteps?: number;
  requiredSteps?: number;
  lastExecutedYear?: number;
  programCost?: number; // Rp jt
  budgetTag?: string;
}

export interface YearSnapshot {
  year: number;
  age: number;
  cash: number;
  netWorth: number;
  investmentValue: number;
  officeTitle: string;
  officeLevel: number;
  educationLabel: string;
  familyCount: number;
  spouseName: string | null;
  publicApproval: number;
  integrity: number;
  karisma: number;
  jaringan: number;
  kesehatan: number;
  kecerdasan: number;
  achievementsCount: number;
  income: number;
  expenses: number;
  netCashFlow: number;
}

export interface SaveSlotMeta {
  slot: 1 | 2 | 3;
  exists: boolean;
  characterName?: string;
  dynastyName?: string;
  year?: number;
  age?: number;
  careerTitle?: string;
  netWorth?: number;
  savedAtMs?: number;
}

export interface SaveExportPayload {
  schemaVersion: 2;
  app: 'karier-politik-indonesia';
  exportedAt: string;
  gameState: GameState;
}

export interface AchievementDef {
  id: string;
  category: 'pendidikan' | 'karier' | 'politik' | 'kekayaan' | 'keluarga' | 'kepemimpinan' | 'khusus';
  title: string;
  description: string;
}

export interface CareerEndingResult {
  id: string;
  title: string;
  subtitle: string;
  summary: string;
  tone: 'emerald' | 'gold' | 'blue' | 'amber' | 'rose';
}

