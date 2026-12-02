export interface KenyanStatuteEntry {
  id: string;
  actTitle: string;
  citation: string;
  category:
    | "Courts & Jurisdiction"
    | "Limitation & Notices"
    | "Employment & Labour"
    | "Land & Conveyancing"
    | "Administrative & Judicial Review"
    | "Evidence & Procedure"
    | "Succession & Family"
    | "Data & Regional Trade";
  keySections: string[];
  summary: string;
  practicalRules: string[];
  deadlinesOrThresholds: string[];
  synonyms: string[];
  kenyaLawSearchUrl: string;
}

export const KENYA_STATUTES: KenyanStatuteEntry[] = [
  {
    id: "stat-mca-2015",
    actTitle: "Magistrates' Courts Act, 2015",
    citation: "Act No. 26 of 2015, Section 7",
    category: "Courts & Jurisdiction",
    keySections: ["Section 7 (Civil Pecuniary Jurisdiction)", "Section 9 (Employment & Land within limits)"],
    summary:
      "Establishes the civil monetary (pecuniary) jurisdiction limits for each rank of Magistrate in Kenya based on the value of the subject matter in dispute.",
    practicalRules: [
      "Chief Magistrate: up to KES 20,000,000.",
      "Senior Principal Magistrate: up to KES 15,000,000.",
      "Principal Magistrate: up to KES 10,000,000.",
      "Senior Resident Magistrate: up to KES 7,000,000.",
      "Resident Magistrate: up to KES 5,000,000.",
      "Claims exceeding KES 20,000,000 are filed in the High Court (or ELC/ELRC as applicable).",
    ],
    deadlinesOrThresholds: ["KES 5M (RM)", "KES 7M (SRM)", "KES 10M (PM)", "KES 15M (SPM)", "KES 20M (CM)"],
    synonyms: ["pecuniary", "jurisdiction", "magistrate", "limit", "amount", "million", "high court"],
    kenyaLawSearchUrl: "https://new.kenyalaw.org/search/?q=Magistrates+Courts+Act+2015",
  },
  {
    id: "stat-scc",
    actTitle: "Small Claims Court Act",
    citation: "Cap. 10A (as amended 2020), Sections 12 & 34",
    category: "Courts & Jurisdiction",
    keySections: ["Section 12(1) & (3) (Jurisdiction & KES 1M Cap)", "Section 34(1) & (2) (60-Day Disposal & 3-Day Judgment)"],
    summary:
      "Fast-track subordinate court for civil claims up to KES 1,000,000 covering contracts for supply of goods/services, money held and received, movable property, personal injury, and set-offs.",
    practicalRules: [
      "Maximum pecuniary jurisdiction is KES 1,000,000 (s. 12(3)).",
      "Proceedings are to be heard day-to-day and determined within 60 days from filing so far as practicable (s. 34(1)).",
      "Judgment is delivered on the same day or within 3 days of concluding the hearing (s. 34(2)).",
    ],
    deadlinesOrThresholds: ["Max KES 1,000,000", "60 days target determination", "3 days judgment delivery"],
    synonyms: ["small claims", "debt", "invoice", "unpaid", "fast track", "1 million", "goods", "services"],
    kenyaLawSearchUrl: "https://new.kenyalaw.org/search/?q=Small+Claims+Court+Act",
  },
  {
    id: "stat-limitation-cap22",
    actTitle: "Limitation of Actions Act",
    citation: "Cap. 22, Sections 4, 7, 13, 23 & 38",
    category: "Limitation & Notices",
    keySections: ["Section 4(1)(a) (6 yrs Contract)", "Section 4(2) (3 yrs Tort / 12 mos Defamation)", "Sections 7, 13, 38 (12 yrs Land & Adverse Possession)", "Section 23 (Acknowledgment)"],
    summary:
      "Sets mandatory statutory limitation periods for private civil suits in Kenya; time-barred actions are dismissed unless statutory exceptions apply.",
    practicalRules: [
      "Simple contracts: 6 years from date of breach (s. 4(1)(a)).",
      "Torts (negligence, nuisance, breach of statutory duty): 3 years from accrual (s. 4(2)).",
      "Libel and slander (defamation): 12 months from publication (s. 4(2) proviso).",
      "Recovery of land / adverse possession: 12 years continuous open, peaceful possession without permission (ss. 7, 13, 38).",
      "Written acknowledgment of debt or part-payment restarts the limitation clock (s. 23).",
    ],
    deadlinesOrThresholds: ["6 years (Contract)", "3 years (Tort)", "12 months (Defamation)", "12 years (Land)"],
    synonyms: ["time barred", "limitation", "deadline", "contract", "tort", "defamation", "libel", "adverse possession", "debt"],
    kenyaLawSearchUrl: "https://new.kenyalaw.org/search/?q=Limitation+of+Actions+Act+Cap+22",
  },
  {
    id: "stat-gov-notices",
    actTitle: "Public Authorities Limitation Act & Government Proceedings Act",
    citation: "Cap. 39 & Cap. 40 (Sections 13A & 21)",
    category: "Limitation & Notices",
    keySections: ["Cap. 39 (12-Month Tort Limit vs Public Authorities)", "Cap. 40 s. 13A (30-Day Notice to AG)", "Cap. 40 s. 21 (Certificate of Order Execution)"],
    summary:
      "Governs suits against the National Government, County Governments, and statutory public authorities, compressing tort limitation and requiring prior notice and special decree execution.",
    practicalRules: [
      "Tortious claims against Government or public authorities generally face a compressed 12-month limitation (Cap. 39).",
      "Before suing the Government, serve a mandatory 30 days' written notice of intention to sue on the Attorney General (Cap. 40 s. 13A).",
      "Government property cannot be directly attached/auctioned; decrees are enforced via a Certificate of Order under Cap. 40 s. 21.",
    ],
    deadlinesOrThresholds: ["12 months (Tort vs Public Authority)", "30 days written notice to AG", "Certificate of Order (s. 21)"],
    synonyms: ["government", "attorney general", "county", "public authority", "suing state", "execution", "mandamus", "notice to sue"],
    kenyaLawSearchUrl: "https://new.kenyalaw.org/search/?q=Government+Proceedings+Act+Cap+40",
  },
  {
    id: "stat-employment-2007",
    actTitle: "Employment Act, 2007",
    citation: "Cap. 226 (No. 11 of 2007), Sections 41, 43, 45, 47, 49 & 90",
    category: "Employment & Labour",
    keySections: [
      "Section 41 (Notification & Disciplinary Hearing)",
      "Section 43 (Proof of Valid Reason)",
      "Section 45 (Unfair Termination)",
      "Section 49 (Remedies up to 12 Months' Gross Pay)",
      "Section 90 (3-Year Limitation / 12-Month Continuing Injury)",
    ],
    summary:
      "Governs employment contracts in Kenya, mandating both substantive justification and procedural fairness before termination for misconduct, poor performance, or incapacity.",
    practicalRules: [
      "Section 41 requires explaining reasons in a language the employee understands, allowing a colleague or union representative, and hearing representations before termination.",
      "Under Sections 43 & 45, the employer must prove valid, fair reasons AND fair procedure.",
      "Section 49 provides reinstatement, re-engagement, or compensation up to 12 months' gross salary plus terminal dues.",
      "Section 90 bars civil employment suits filed after 3 years (or 12 months after cessation of a continuing injury).",
    ],
    deadlinesOrThresholds: ["Max 12 months gross pay (s. 49)", "3 years court limitation (s. 90)", "12 months continuing injury"],
    synonyms: ["fired", "sacked", "dismissed", "dismissal", "termination", "salary", "elrc", "labour", "work", "redundancy", "show cause", "hearing"],
    kenyaLawSearchUrl: "https://new.kenyalaw.org/search/?q=Employment+Act+2007",
  },
  {
    id: "stat-faaa-2015",
    actTitle: "Fair Administrative Action Act, 2015 & Order 53 CPR",
    citation: "Act No. 4 of 2015, Section 9; Civil Procedure Rules Order 53 Rule 2",
    category: "Administrative & Judicial Review",
    keySections: [
      "FAAA s. 4 (Expeditious, Lawful, Reasonable, Fair Action & Written Reasons)",
      "FAAA s. 9(2)-(3) (Mandatory Exhaustion of Internal Remedies)",
      "FAAA s. 9(4) (Exceptional Circumstances Exemption)",
      "Order 53 Rule 2 (6-Month Limit for Certiorari Leave)",
    ],
    summary:
      "Operationalizes Article 47 of the Constitution of Kenya 2010 and enforces the doctrine of exhaustion of statutory/internal appeal mechanisms before judicial review.",
    practicalRules: [
      "Under s. 9(2), courts cannot review administrative action unless internal appeal/review remedies are exhausted.",
      "Under s. 9(4), the court may exempt an applicant upon formal application in exceptional circumstances in the interest of justice (e.g., futile/biased tribunal).",
      "Under Order 53 Rule 2, leave to seek an order of certiorari must be sought within 6 months of the impugned decision.",
    ],
    deadlinesOrThresholds: ["Exhaust internal remedies first (s. 9(2))", "6 months max for Certiorari leave (Order 53 r. 2)"],
    synonyms: ["judicial review", "certiorari", "mandamus", "prohibition", "license", "tender", "exhaustion", "article 47", "administrative", "tribunal"],
    kenyaLawSearchUrl: "https://new.kenyalaw.org/search/?q=Fair+Administrative+Action+Act+2015",
  },
  {
    id: "stat-land-2012",
    actTitle: "Land Act, 2012, Land Control Act (Cap. 302) & Law of Contract Act (Cap. 23)",
    citation: "Land Act ss. 90 & 96; Cap. 302 ss. 6, 8, 22; Cap. 23 s. 3(3)",
    category: "Land & Conveyancing",
    keySections: [
      "Land Act s. 90 (3-Month Statutory Default Notice)",
      "Land Act s. 96 (40-Day Notice to Sell)",
      "Land Control Act s. 8 (6-Month LCB Consent Window)",
      "Law of Contract Act s. 3(3) (Written, Signed & Attested Land Contracts)",
    ],
    summary:
      "Regulates enforceability of land contracts, agricultural Land Control Board consents, and mandatory bank realization notices before auctioning charged property.",
    practicalRules: [
      "No suit lies on a land sale/disposition contract unless it is in writing, signed by all parties, and attested by a witness present at signing (Cap. 23 s. 3(3)).",
      "Agricultural land transactions require an application for Land Control Board consent within 6 months of agreement; otherwise the deal is void (Cap. 302 ss. 6, 8, 22).",
      "Before exercising statutory power of sale on a charge, a lender must serve a s. 90 notice (at least 3 months to rectify) followed by a s. 96 Notice to Sell (at least 40 days before sale).",
    ],
    deadlinesOrThresholds: ["3 months default notice (s. 90)", "40 days notice to sell (s. 96)", "6 months LCB consent (Cap. 302)"],
    synonyms: ["land", "shamba", "plot", "title", "auction", "bank", "mortgage", "charge", "sale agreement", "lcb", "conveyancing", "elc", "lease"],
    kenyaLawSearchUrl: "https://new.kenyalaw.org/search/?q=Land+Act+2012+section+90",
  },
  {
    id: "stat-evidence-106b",
    actTitle: "Evidence Act",
    citation: "Cap. 80, Sections 78A & 106B",
    category: "Evidence & Procedure",
    keySections: [
      "Section 106B(2) (4 Conditions for Computer Output)",
      "Section 106B(4) (Mandatory Electronic Evidence Certificate)",
      "Section 78A (Admissibility & Weight of Electronic Messages)",
    ],
    summary:
      "Governs the admissibility of digital and electronic records—including WhatsApp chats, emails, SMS, CCTV, digital photos, and system printouts—in Kenyan courts.",
    practicalRules: [
      "Do not file raw screenshots or printouts alone; accompany them with a Section 106B(4) Certificate (or an affidavit containing the same statutory particulars).",
      "The certificate must identify the electronic record, describe how it was produced, give particulars of the device, verify the 4 operational conditions under s. 106B(2), and be signed by the person operating/controlling the device.",
    ],
    deadlinesOrThresholds: ["Signed s. 106B(4) Certificate required"],
    synonyms: ["whatsapp", "screenshot", "email", "cctv", "sms", "audio", "video", "electronic", "digital", "evidence", "printout", "photo"],
    kenyaLawSearchUrl: "https://new.kenyalaw.org/search/?q=Evidence+Act+106B",
  },
  {
    id: "stat-succession-cap160",
    actTitle: "Law of Succession Act",
    citation: "Cap. 160, Sections 26 & 71",
    category: "Succession & Family",
    keySections: ["Section 26 (Provision for Dependants)", "Section 71 (Confirmation of Grant after 6 Months)"],
    summary:
      "Governs testate and intestate administration of deceased persons' estates in Kenya, dependant protection, and court confirmation before asset distribution.",
    practicalRules: [
      "Holders of Grants of Probate or Letters of Administration must apply for Confirmation of Grant after 6 months (unless shortened by court) before distributing capital estate assets (s. 71).",
      "Dependants omitted or inadequately provided for by a will or intestacy may apply to court for reasonable provision under s. 26.",
    ],
    deadlinesOrThresholds: ["6 months before Confirmation of Grant (s. 71)"],
    synonyms: ["succession", "probate", "will", "estate", "deceased", "inheritance", "administration", "dependant", "family"],
    kenyaLawSearchUrl: "https://new.kenyalaw.org/search/?q=Law+of+Succession+Act+Cap+160",
  },
  {
    id: "stat-data-2019",
    actTitle: "Data Protection Act, 2019",
    citation: "Act No. 24 of 2019 (ODPC Regulation)",
    category: "Data & Regional Trade",
    keySections: ["Lawful Processing & Consent", "Data Subject Rights", "ODPC Registration of Data Controllers & Processors"],
    summary:
      "Safeguards the constitutional right to privacy (Article 31) by regulating personal data collection, processing, cross-border transfers, and mandatory ODPC registration.",
    practicalRules: [
      "Data controllers and processors meeting regulatory thresholds must register with the Office of the Data Protection Commissioner (ODPC).",
      "Personal data (IDs, KRA PINs, phone numbers, biometrics) requires a clear lawful basis, purpose limitation, and data subject rights notice.",
    ],
    deadlinesOrThresholds: ["ODPC Registration & Privacy Notice Compliance"],
    synonyms: ["data", "privacy", "odpc", "personal information", "breach", "fintech", "consent", "article 31"],
    kenyaLawSearchUrl: "https://new.kenyalaw.org/search/?q=Data+Protection+Act+2019",
  },
  {
    id: "stat-eac-treaty",
    actTitle: "Treaty for the Establishment of the East African Community",
    citation: "EAC Treaty, Article 30(2)",
    category: "Data & Regional Trade",
    keySections: ["Article 27 (Jurisdiction of EACJ)", "Article 30(2) (Strict 2-Month Reference Limitation)"],
    summary:
      "Establishes the East African Court of Justice (EACJ) for references challenging Partner State or Community actions as violating the EAC Treaty.",
    practicalRules: [
      "Private legal or natural persons must file a reference within 2 months (60 days) of the enactment, publication, directive, decision, action, or knowledge thereof (Art. 30(2)).",
      "EACJ enforces the 2-month limit strictly and has generally declined extending it via 'continuing violation' arguments.",
    ],
    deadlinesOrThresholds: ["Strict 2 months (60 days) from act/knowledge"],
    synonyms: ["eac", "eacj", "arusha", "uganda", "tanzania", "rwanda", "burundi", "south sudan", "cross-border", "treaty", "customs"],
    kenyaLawSearchUrl: "https://new.kenyalaw.org/search/?q=East+African+Court+of+Justice+Article+30",
  },
  {
    id: "stat-children-matrimonial",
    actTitle: "Children Act, 2022 & Matrimonial Property Act, 2013",
    citation: "Children Act 2022 (ss. 8, 30, 32); Matrimonial Property Act 2013 (ss. 2, 7, 9)",
    category: "Succession & Family",
    keySections: [
      "Children Act s. 8 (Best Interests of the Child Paramount)",
      "Children Act ss. 30 & 32 (Equal Parental Responsibility)",
      "Matrimonial Property Act ss. 2, 7, 9 (Monetary & Non-Monetary Contribution)",
    ],
    summary:
      "Governs child custody, maintenance, parental responsibility, and division of matrimonial property upon dissolution of marriage in Kenya.",
    practicalRules: [
      "Best interests of the child are the primary and paramount consideration in all matters concerning a child (Children Act s. 8; Constitution Art. 53).",
      "Both parents hold equal parental responsibility regardless of marital status or separation (Children Act ss. 30 & 32); duties may be formalized via a Parental Responsibility Agreement.",
      "Under Matrimonial Property Act s. 7, ownership vests according to contribution; under ss. 2 & 9, contribution expressly includes non-monetary input (domestic work, home management, child care, companionship, family business/farm work).",
    ],
    deadlinesOrThresholds: ["Equal Parental Responsibility (ss. 30, 32)", "Non-Monetary Contribution Recognized (ss. 2, 7, 9)"],
    synonyms: ["divorce", "custody", "child", "children", "maintenance", "upkeep", "parent", "marriage", "matrimonial", "spouse", "wife", "husband", "alimony"],
    kenyaLawSearchUrl: "https://new.kenyalaw.org/search/?q=Children+Act+2022+Matrimonial+Property+Act",
  },
  {
    id: "stat-cap301-bprt",
    actTitle: "Landlord and Tenant (Shops, Hotels and Catering Establishments) Act",
    citation: "Cap. 301, Sections 2, 4, 6, 7 & 12 (BPRT)",
    category: "Land & Conveyancing",
    keySections: [
      "Section 2 (Controlled Tenancy <= 5 Years or Oral)",
      "Section 4(4) (Mandatory 2-Month Form A Notice)",
      "Sections 6 & 12 (Reference to Business Premises Rent Tribunal)",
    ],
    summary:
      "Protects commercial tenants in controlled tenancies (unwritten or <= 5 years or with <5-year break clause) from arbitrary lockouts, rent hikes, or unilateral eviction.",
    practicalRules: [
      "A landlord cannot terminate a controlled tenancy or alter terms/rent without issuing statutory Form A giving at least 2 months' notice grounded on s. 7 grounds.",
      "The tenant has 1 month to notify disagreement and file a Reference at the Business Premises Rent Tribunal (BPRT), which automatically suspends the notice pending Tribunal determination.",
      "Self-help lockouts or unlawful distress outside statutory procedure expose landlords to Tribunal injunctions and damages.",
    ],
    deadlinesOrThresholds: ["2 months Form A notice (s. 4(4))", "1 month tenant response", "BPRT Reference suspends notice"],
    synonyms: ["rent", "tenant", "landlord", "shop", "commercial lease", "lockout", "evict", "bprt", "controlled tenancy", "business premises"],
    kenyaLawSearchUrl: "https://new.kenyalaw.org/search/?q=Cap+301+Business+Premises+Rent+Tribunal",
  },
  {
    id: "stat-insolvency-2015",
    actTitle: "Insolvency Act, 2015",
    citation: "Act No. 18 of 2015, Section 384(1)(a)",
    category: "Courts & Jurisdiction",
    keySections: ["Section 384(1)(a) (KES 100,000 Debt Threshold & 21-Day Statutory Demand)"],
    summary:
      "Governs corporate rescue, administration, liquidation, and individual bankruptcy in Kenya, including statutory demands for unpaid corporate debts.",
    practicalRules: [
      "If a company owes a liquidated sum of KES 100,000 or more, a creditor may serve a formal Statutory Demand at the company's registered office (s. 384(1)(a)).",
      "The company has 21 days from service to pay, secure, or compound the debt (or apply to set aside a disputed debt); otherwise it is deemed unable to pay its debts for liquidation proceedings.",
    ],
    deadlinesOrThresholds: ["Min KES 100,000 debt", "21 days statutory demand window"],
    synonyms: ["insolvency", "winding up", "liquidation", "bankruptcy", "statutory demand", "company debt", "creditor", "21 days"],
    kenyaLawSearchUrl: "https://new.kenyalaw.org/search/?q=Insolvency+Act+2015+384",
  },
  {
    id: "stat-cpc-bail",
    actTitle: "Criminal Procedure Code (Cap. 75) & Constitutional Bail Rights",
    citation: "Cap. 75; Constitution of Kenya 2010, Articles 49 & 50",
    category: "Evidence & Procedure",
    keySections: [
      "Constitution Art. 49(1)(f) (24-Hour Production in Court)",
      "Constitution Art. 49(1)(h) (Right to Bail/Bond Unless Compelling Reasons)",
      "Constitution Art. 49(2) (No Remand for <= 6-Month / Fine-Only Offences)",
    ],
    summary:
      "Regulates arrest, police cash bail, court bond terms, plea taking, trial safeguards, and sentencing in Kenyan criminal proceedings.",
    practicalRules: [
      "An arrested person must be brought before court as soon as reasonably possible, and not later than 24 hours after arrest (or end of next court day if weekend/holiday) (Art. 49(1)(f)).",
      "Every accused/arrested person has a constitutional right to reasonable bail or bond pending charge or trial unless the prosecution proves compelling reasons (Art. 49(1)(h)).",
      "A person shall NOT be remanded in custody for an offence punishable by fine only or imprisonment of not more than 6 months (Art. 49(2)).",
    ],
    deadlinesOrThresholds: ["24-hour court production", "Bail as constitutional right (Art. 49(1)(h))", "No remand for <= 6m / fine-only offences"],
    synonyms: ["arrest", "police", "bail", "bond", "remand", "criminal", "charge", "offence", "custody", "detention", "plea", "murder", "theft", "fraud"],
    kenyaLawSearchUrl: "https://new.kenyalaw.org/search/?q=Criminal+Procedure+Code+Cap+75",
  },
];
