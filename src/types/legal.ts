export type CourtLevel =
  | "Supreme Court"
  | "Court of Appeal"
  | "High Court"
  | "ELRC"
  | "ELC"
  | "Magistrates' Court"
  | "EACJ";

export type PracticeArea =
  | "Constitutional & Judicial Review"
  | "Commercial & Corporate"
  | "Employment & Labour"
  | "Environment & Land"
  | "Family & Succession"
  | "Criminal Defence"
  | "Tech, Data & IP"
  | "Cross-Border EAC Trade";

export type EacCountry =
  | "Kenya"
  | "Uganda"
  | "Tanzania"
  | "Rwanda"
  | "Burundi"
  | "South Sudan";

export interface ConstitutionArticle {
  id: string;
  country: EacCountry;
  constitutionTitle: string;
  chapter: string;
  part: string;
  article: string;
  text: string;
  topics: string[];
}

export interface SeniorCounselRecord {
  id: string;
  rollNo: number;
  name: string;
  admissionNumber: string;
  gender: string;
  status: string;
  cohort: string;
  rank: string;
  sourceUrl: string;
}

export interface LegalAidInstitution {
  id: string;
  name: string;
  category: "Statutory Legal Aid" | "Public Interest Legal Aid";
  headOfficeCounty: string;
  address: string;
  phones: string[];
  tollFree?: string;
  email: string;
  website: string;
  services: string;
}

export interface RegisteredAdvocate {
  id: string;
  name: string;
  lskNumber: string;
  firm: string;
  county: string;
  practiceAreas: PracticeArea[];
  courts: CourtLevel[];
  languages: string[];
  contactPhone: string;
  contactEmail: string;
  proBonoAvailable: boolean;
  bio: string;
  registeredAt: string;
}

export interface CaseDiaryEntry {
  id: string;
  caseNumber: string;
  title: string;
  court: string;
  station: string;
  courtLevel: CourtLevel;
  matterType: PracticeArea;
  nextDate: string;
  nextTime: string;
  stage: "Mention" | "Hearing" | "Ruling" | "Judgment" | "Pre-Trial" | "Filing";
  advocateName: string;
  clientName: string;
  clientPhone: string;
  clientPortalShared: boolean;
  ctsStatus: "E-Filed & Verified" | "Pending Assessment" | "Awaiting Service";
  notes: string;
}

export interface LegalPrecedent {
  id: string;
  citation: string;
  caseName: string;
  court: CourtLevel;
  year: number;
  topics: string[];
  statutes: string[];
  holding: string;
  principle: string;
  kenyaLawSearchUrl: string;
}

export interface DocumentTemplate {
  id: string;
  title: string;
  category: "Pleading" | "Constitutional" | "Commercial" | "Employment" | "Conveyancing";
  courtOrForum: string;
  description: string;
  defaultParties: string;
  defaultFacts: string;
}
