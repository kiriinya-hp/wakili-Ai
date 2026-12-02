import type {
  DocumentTemplate,
  LegalAidInstitution,
  LegalPrecedent,
  PracticeArea,
  SeniorCounselRecord,
} from "@/types/legal";
import seniorCounselRaw from "@/data/lsk-senior-counsel.json";

export const KENYA_COUNTIES: string[] = [
  "Baringo",
  "Bomet",
  "Bungoma",
  "Busia",
  "Elgeyo-Marakwet",
  "Embu",
  "Garissa",
  "Homa Bay",
  "Isiolo",
  "Kajiado",
  "Kakamega",
  "Kericho",
  "Kiambu",
  "Kilifi",
  "Kirinyaga",
  "Kisii",
  "Kisumu",
  "Kitui",
  "Kwale",
  "Laikipia",
  "Lamu",
  "Machakos",
  "Makueni",
  "Mandera",
  "Marsabit",
  "Meru",
  "Migori",
  "Mombasa",
  "Murang'a",
  "Nairobi",
  "Nakuru",
  "Nandi",
  "Narok",
  "Nyamira",
  "Nyandarua",
  "Nyeri",
  "Samburu",
  "Siaya",
  "Taita-Taveta",
  "Tana River",
  "Tharaka-Nithi",
  "Trans Nzoia",
  "Turkana",
  "Uasin Gishu",
  "Vihiga",
  "Wajir",
  "West Pokot",
  "EAC Regional (Arusha / Kampala / Kigali)",
];

export const PRACTICE_AREAS: PracticeArea[] = [
  "Constitutional & Judicial Review",
  "Commercial & Corporate",
  "Employment & Labour",
  "Environment & Land",
  "Family & Succession",
  "Criminal Defence",
  "Tech, Data & IP",
  "Cross-Border EAC Trade",
];

// Official Law Society of Kenya (LSK) Senior Counsel Roll
// Source: https://lsk.or.ke/about-us/organisational-structure/senior-counsel/
export const LSK_SENIOR_COUNSEL: SeniorCounselRecord[] =
  seniorCounselRaw as SeniorCounselRecord[];

// Verified Public & Statutory Legal Aid Bodies in Kenya
export const LEGAL_AID_INSTITUTIONS: LegalAidInstitution[] = [
  {
    id: "aid-nlas",
    name: "National Legal Aid Service (NLAS)",
    category: "Statutory Legal Aid",
    headOfficeCounty: "Nairobi",
    address: "9th Floor, KCS House, Mama Ngina Street, P.O. Box 45597-00100, Nairobi",
    phones: ["+254 110 149 935", "+254 110 149 938"],
    tollFree: "0800 720 640",
    email: "info@nlas.go.ke",
    website: "https://www.nlas.go.ke",
    services:
      "Statutory state-funded legal aid, legal awareness, and court representation referrals under the Legal Aid Act, 2016.",
  },
  {
    id: "aid-kituo",
    name: "Kituo Cha Sheria (Legal Advice Centre)",
    category: "Public Interest Legal Aid",
    headOfficeCounty: "Nairobi",
    address: "Ole Odume Road, Off Argwings Kodhek Road, P.O. Box 7483-00300, Nairobi",
    phones: ["+254 20 3874191", "+254 734 874221", "+254 727 773991"],
    email: "info@kituochasheria.or.ke",
    website: "https://www.kituochasheria.or.ke",
    services:
      "Public interest litigation, housing/land rights, labour rights, and refugee/migrant legal assistance.",
  },
  {
    id: "aid-fida",
    name: "Federation of Women Lawyers (FIDA Kenya)",
    category: "Public Interest Legal Aid",
    headOfficeCounty: "Nairobi",
    address: "Amboseli Road, Off Gitanga Road, Lavington, Nairobi (Branches in Mombasa & Kisumu)",
    phones: ["+254 722 509760", "+254 710 607241", "+254 724 256659", "+254 111 819990"],
    email: "info@fidakenya.org",
    website: "https://www.fidakenya.org",
    services:
      "Free legal aid, family law, succession, gender-based violence protection, and mediation services for women and children.",
  },
];

// Official Kenyan Judiciary & Law Portals
export const OFFICIAL_PORTALS = [
  {
    name: "LSK Public Advocate Search",
    url: "https://online.lsk.or.ke/search-advocate",
    description: "Verify an Advocate's current-year Practising Certificate status directly with the Law Society of Kenya.",
  },
  {
    name: "Judiciary Advocates Management System (JAMS)",
    url: "https://jams.court.go.ke/",
    description: "Official Judiciary portal maintaining the statutory Roll of Advocates and Senior Counsel.",
  },
  {
    name: "Kenya Law (NCLR)",
    url: "https://new.kenyalaw.org/",
    description: "Official repository of the Constitution, Acts of Parliament, Bills, and eKLR Judgments.",
  },
  {
    name: "Judiciary Daily Causelist",
    url: "https://causelist.court.go.ke/",
    description: "Real-time daily court schedules filtered by Court Station, Division, Date, and Judicial Officer.",
  },
  {
    name: "Judiciary e-Filing & CTS (eCitizen)",
    url: "https://judiciary.ecitizen.go.ke/",
    description: "Official digital court filing, fee assessment, case self-search, and order verification.",
  },
];

// Verified Landmark Kenyan Case Law (citations and holdings verified against public records)
export const KENYA_PRECEDENTS: LegalPrecedent[] = [
  {
    id: "prec-mumo",
    citation: "[2013] eKLR (reaffirming Anarita Karimi Njeru v Republic [1979] eKLR)",
    caseName: "Mumo Matemu v Trusted Society of Human Rights Alliance & 5 Others",
    court: "Court of Appeal",
    year: 2013,
    topics: ["constitutional petition", "pleading precision", "bill of rights", "article 22", "anarita"],
    statutes: ["Constitution of Kenya 2010 Art. 22, 23, 258"],
    holding:
      "Reaffirmed Anarita Karimi Njeru: a petitioner alleging violation of constitutional rights must plead with a reasonable degree of precision the specific constitutional provisions alleged to be infringed and the manner of infringement, without turning precision into rigid technicality.",
    principle:
      "Map every factual grievance explicitly to specific Articles of the Constitution of Kenya 2010 and specify the reliefs sought under Article 23.",
    kenyaLawSearchUrl:
      "https://new.kenyalaw.org/search/?q=Mumo+Matemu+Trusted+Society",
  },
  {
    id: "prec-kenfreight",
    citation: "[2019] eKLR (Supreme Court Petition No. 37 of 2018)",
    caseName: "Kenfreight (E.A.) Limited v Benson K. Nguti",
    court: "Supreme Court",
    year: 2019,
    topics: ["unfair termination", "employment", "section 41", "section 45", "section 49", "dismissal", "labour"],
    statutes: ["Employment Act, 2007 (ss. 41, 43, 45, 49)"],
    holding:
      "Even where an employer invokes a contractual termination clause or payment in lieu of notice, termination is unfair unless the employer proves both valid/fair substantive reasons and fair procedural hearing under Section 41.",
    principle:
      "Compensatory awards of up to 12 months' gross salary under Section 49(1)(c) are discretionary and must be reasoned against Section 49(4) factors.",
    kenyaLawSearchUrl:
      "https://new.kenyalaw.org/search/?q=Kenfreight+Benson+Nguti",
  },
  {
    id: "prec-dina",
    citation: "[2023] KESC 30 (KLR) (Supreme Court Petition No. 8 (E010) of 2021)",
    caseName: "Dina Management Limited v County Government of Mombasa & 5 others",
    court: "Supreme Court",
    year: 2023,
    topics: ["land", "title", "indefeasibility", "bona fide purchaser", "article 40", "public land", "root of title"],
    statutes: ["Constitution of Kenya 2010 Art. 40(6)", "Land Registration Act, 2012 (s. 26)"],
    holding:
      "Article 40(6) does not protect title to property found to have been unlawfully or unprocedurally acquired; the bona fide purchaser doctrine does not cure a defective root of title.",
    principle:
      "Conveyancing due diligence in Kenya requires tracing the historical root of title (e.g., PDP, letter of allotment, green card) rather than relying solely on holding a certificate of title.",
    kenyaLawSearchUrl:
      "https://new.kenyalaw.org/search/?q=Dina+Management+County+Government+Mombasa",
  },
  {
    id: "prec-cck",
    citation: "Supreme Court Petition No. 14 of 2014 (consolidated with Petitions 14A, 14B, 14C of 2014)",
    caseName: "Communications Commission of Kenya & 5 Others v Royal Media Services Limited & 5 Others",
    court: "Supreme Court",
    year: 2014,
    topics: ["media", "licensing", "intellectual property", "article 33", "article 34", "regulator", "spectrum"],
    statutes: ["Constitution of Kenya 2010 Art. 33, 34, 40"],
    holding:
      "Addressed the constitutional balance between independent regulation of scarce public frequency spectrum under Article 34(3), broadcast signal distributor licensing, intellectual property, and media freedoms.",
    principle:
      "Foundational Supreme Court authority on regulatory licensing, Article 34 media independence, and constitutional statutory interpretation.",
    kenyaLawSearchUrl:
      "https://new.kenyalaw.org/search/?q=Communications+Commission+Royal+Media+Services",
  },
  {
    id: "prec-muruatetu",
    citation: "[2017] eKLR / [2017] KESC 2 (KLR) (Supreme Court Petition Nos. 15 & 16 of 2015)",
    caseName: "Francis Karioko Muruatetu & Wilson Thirimbu Mwangi v Republic",
    court: "Supreme Court",
    year: 2017,
    topics: ["criminal", "sentencing", "death penalty", "mandatory sentence", "penal code", "section 204", "article 50", "mitigation"],
    statutes: ["Constitution of Kenya 2010 Art. 26, 28, 29, 50(2)", "Penal Code Cap. 63 s. 204"],
    holding:
      "Declared the mandatory nature of the death sentence under Section 204 of the Penal Code unconstitutional for stripping courts of sentencing discretion and failing to consider mitigation; Muruatetu II (2021) clarified its direct binding scope to murder under s. 204.",
    principle:
      "Trial courts must receive mitigation and exercise individualized sentencing discretion in murder convictions rather than imposing an automatic death sentence.",
    kenyaLawSearchUrl:
      "https://new.kenyalaw.org/search/?q=Francis+Karioko+Muruatetu+Republic",
  },
  {
    id: "prec-kisumu-106b",
    citation: "[2015] eKLR (Court of Appeal)",
    caseName: "County Assembly of Kisumu & 2 Others v Kisumu County Assembly Service Board & 6 Others",
    court: "Court of Appeal",
    year: 2015,
    topics: ["electronic evidence", "section 106b", "certificate", "whatsapp", "email", "digital", "affidavit", "evidence act"],
    statutes: ["Evidence Act Cap. 80 s. 106B"],
    holding:
      "Confirmed that a Section 106B certificate is mandatory for admissibility of electronic records because digital data is susceptible to manipulation, though the statute does not prescribe a rigid form and affidavit averments meeting s. 106B(4) elements can suffice.",
    principle:
      "Always accompany digital printouts, emails, CCTV, or WhatsApp exports with a compliant Section 106B(4) certificate or equivalent affidavit averments.",
    kenyaLawSearchUrl:
      "https://new.kenyalaw.org/search/?q=County+Assembly+of+Kisumu+106B",
  },
  {
    id: "prec-ramogi",
    citation: "[2020] eKLR (Court of Appeal — 5-Judge Bench)",
    caseName: "William Odhiambo Ramogi & 3 Others v Attorney General & 4 Others",
    court: "Court of Appeal",
    year: 2020,
    topics: ["exhaustion", "judicial review", "fair administrative action", "section 9", "article 47", "alternative remedy"],
    statutes: ["Fair Administrative Action Act, 2015 s. 9", "Constitution Art. 47"],
    holding:
      "Confirmed the doctrine of exhaustion preserves institutional competence and administrative efficiency; litigants must utilize statutory internal appeal mechanisms before approaching court unless formal exemption is warranted.",
    principle:
      "Before filing a High Court judicial review or constitutional petition challenging an agency, exhaust statutory appeals or apply formally for exemption under FAAA s. 9(4).",
    kenyaLawSearchUrl:
      "https://new.kenyalaw.org/search/?q=William+Odhiambo+Ramogi+Attorney+General",
  },
  {
    id: "prec-fleur",
    citation: "[2018] eKLR (Court of Appeal)",
    caseName: "Fleur Investments Limited v Commissioner of Domestic Taxes",
    court: "Court of Appeal",
    year: 2018,
    topics: ["exhaustion", "tax", "fair administrative action", "section 9(4)", "exceptional circumstances", "futility", "mala fide"],
    statutes: ["Fair Administrative Action Act, 2015 s. 9(4)"],
    holding:
      "Held that where an administrative agency has pre-judged an issue, acted in bad faith (mala fide), or rendered the internal appeal illusory or futile, a party is excused from exhausting internal remedies.",
    principle:
      "Establish concrete facts of agency bias, pre-judgment, or illusory remedy when seeking exemption under Section 9(4) FAAA.",
    kenyaLawSearchUrl:
      "https://new.kenyalaw.org/search/?q=Fleur+Investments+Commissioner+Domestic+Taxes",
  },
  {
    id: "prec-united-millers",
    citation: "[2019] eKLR (Civil Appeal 273 of 2019 / High Court)",
    caseName: "Republic v Kenya Bureau of Standards & 4 Others ex parte United Millers Limited",
    court: "High Court",
    year: 2019,
    topics: ["exhaustion", "judicial review", "section 9(2)", "fair administrative action", "kebs", "regulatory"],
    statutes: ["Fair Administrative Action Act, 2015 s. 9(2)"],
    holding:
      "Reinforced that Section 9(2) of the Fair Administrative Action Act is mandatory; an applicant cannot bypass statutory review channels solely to seek faster judicial review relief.",
    principle:
      "Statutory appeal channels must be invoked first unless exceptional circumstances are formally pleaded and proved under s. 9(4).",
    kenyaLawSearchUrl:
      "https://new.kenyalaw.org/search/?q=United+Millers+Kenya+Bureau+of+Standards",
  },
];

export const DOCUMENT_TEMPLATES: DocumentTemplate[] = [
  {
    id: "tpl-demand",
    title: "Demand Letter & Statutory Notice (Civil / Commercial)",
    category: "Commercial",
    courtOrForum: "Pre-Action / Civil Procedure Act",
    description:
      "Draft structure for a formal 14-day pre-action demand notice for review and completion by Counsel.",
    defaultParties: "[Claimant Name] vs. [Recipient / Debtor Name]",
    defaultFacts:
      "[Insert invoice/contract reference, dates of default, exact principal sum in KES, and contractual interest terms]",
  },
  {
    id: "tpl-petition",
    title: "Constitutional Petition (Art. 22 & 23, Mutunga Rules)",
    category: "Constitutional",
    courtOrForum: "High Court of Kenya (Constitutional & Human Rights Division)",
    description:
      "Structured Constitutional Petition template linking facts to Articles of the Constitution of Kenya 2010.",
    defaultParties: "[Petitioner Name] vs. [Respondent Authority & Attorney General]",
    defaultFacts:
      "[Insert exact date of administrative/state action, Articles of the Constitution violated (e.g. Art. 40, 47, 50), and specific declarations/orders sought]",
  },
  {
    id: "tpl-motion",
    title: "Notice of Motion (Order 40 Civil Procedure Rules)",
    category: "Pleading",
    courtOrForum: "High Court / Environment & Land Court (ELC)",
    description:
      "Interlocutory application skeleton for temporary injunction / conservatory orders pending suit.",
    defaultParties: "[Applicant / Plaintiff] vs. [Respondent / Defendant]",
    defaultFacts:
      "[Insert parcel LR/Title number or contract subject matter, imminent threat/irreparable harm, and urgency grounds]",
  },
  {
    id: "tpl-elrc",
    title: "Statement of Claim (Unfair Termination — ELRC)",
    category: "Employment",
    courtOrForum: "Employment & Labour Relations Court (ELRC)",
    description:
      "Pleading skeleton grounded in Sections 41, 43, 45 & 49 of the Employment Act, 2007.",
    defaultParties: "[Claimant Employee] vs. [Respondent Employer]",
    defaultFacts:
      "[Insert date of employment, gross monthly salary in KES, date and manner of termination, and unpaid terminal dues]",
  },
  {
    id: "tpl-sale",
    title: "Agreement for Sale of Land (Law Society Conditions)",
    category: "Conveyancing",
    courtOrForum: "Land Registration Act, 2012 / LSK Conditions of Sale",
    description:
      "Standard conveyancing outline incorporating deposit, completion documents, and consent checklists.",
    defaultParties: "[Vendor Full Name] and [Purchaser Full Name]",
    defaultFacts:
      "[Insert Title/LR Number, acreage/size, purchase price in KES, 10% deposit terms, completion period, and LCB/spousal consent status]",
  },
];
