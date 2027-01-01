export type Experience = {
  role: string
  company?: string
  /** Dates, ou durée pour un projet. */
  period: string
  kind: string
  subject?: string
  context?: string
  stack: string[]
  tasks: string[]
}

type Certification = { issuer: string; title: string; year?: number; topics: string[] }

/** Contenu du CV, source unique du site et du PDF (`npm run cv:pdf`). */
export const cv = {
  name: 'Tiafeno Finel',
  title: 'Développeur full stack',
  location: { city: 'Antananarivo', country: 'Madagascar', countryCode: 'MG' },
  seniority: 'près de 10 ans d’expérience',
  summary:
    'Développeur full stack et responsable technique, avec près de 10 ans d’expérience en développement backend, architecture système et DevOps. J’ai travaillé pour les ressources humaines, les transports, la logistique, l’e-commerce et sur des projets d’IA.',
  /** Accroche et technologies du premier écran. */
  tagline: 'Je conçois des microservices, des API et des solutions d’IA, du code au déploiement.',
  highlights: ['Laravel', 'Python', 'Node', 'React', 'Docker', 'Azure', 'Keycloak', 'DevOps'],
  contact: {
    email: 'tiafenofnel@gmail.com',
    phone: '+261327541733',
    phoneLabel: '+261 32 75 417 33',
  },
  languages: ['Français', 'Malgache', 'Anglais', ],
  skills: [
    'Ingénierie informatique et DevOps',
    'Architecture, conception et référence technique',
    'Analyse et conception de modèles de données',
    'Gestion de projet et méthodes agiles (Scrum, Kanban)',
  ],
  technologies: [
    {
      label: 'Backend',
      items: [
        'PHP',
        'Laravel',
        'Symfony',
        'Python',
        'Flask',
        'Asyncio',
        'Node.js',
        'NestJS',
        'Express',
        'WordPress',
        'PrestaShop',
      ],
    },
    { label: 'Frontend', items: ['React', 'Next.js', 'Vue', 'Pinia', 'Angular'] },
    {
      label: 'DevOps et cloud',
      items: [
        'Docker',
        'Kubernetes',
        'Microsoft Azure',
        'Jenkins',
        'Ansible',
        'GitHub Actions (CI/CD)',
        'NGINX',
        'Grafana',
      ],
    },
    {
      label: 'Données et recherche',
      items: [
        'PostgreSQL',
        'MySQL',
        'Redis',
        'MongoDB',
        'Cosmos DB',
        'Elasticsearch',
        'Apache Solr',
        'Typesense',
        'R',
      ],
    },
    {
      label: 'Autres',
      items: [
        'LLM (OpenAI)',
        'OpenAPI',
        'gRPC',
        'RabbitMQ',
        'TypeORM',
        'Prisma',
        'Apache Tika',
        'LDAP',
        'Active Directory',
        'Selenium',
        'BeautifulSoup',
        'Qt',
        'JSON',
        'XML DTO',
        'Jira',
        'Confluence',
      ],
    },
  ],
  experiences: [
    {
      role: 'Développeur back-end',
      company: 'INESYS',
      period: 'Depuis mai 2023',
      kind: 'Ressources humaines',
      subject: 'Plateforme de mise en relation entre employeurs et candidats',
      stack: ['Laravel', 'Symfony', 'React', 'Next.js', 'Azure DevOps', 'Docker', 'Jenkins', 'OpenAI', 'Python'],
      tasks: [
        'Conception, développement et maintenance des microservices de la plateforme.',
        'Mise en place de pipelines CI/CD automatisés pour les applications front-end et back-end.',
        'Développement et intégration de solutions d’IA pour enrichir les fonctionnalités de la plateforme.',
        'Amélioration continue de la qualité du code, correction des anomalies et optimisation des performances.',
        'Développement et intégration du site web de l’entreprise.',
        'Évaluation, estimation et cadrage de projets, avec recommandation d’outils et de technologies.',
        'Participation à la validation des choix techniques de chaque projet.',
      ],
    },
    {
      role: 'Senior Software Developer',
      company: 'CPP-SYSTEM',
      period: 'Oct. 2021 – avril 2023',
      kind: 'Transports',
      subject: 'Dématérialisation du paiement des transports urbains',
      context:
        'Un système qui facilite le paiement des transports urbains au moyen d’une carte sans contact.',
      stack: ['Python', 'Laravel', 'Express', 'Vue', 'Redis', 'Docker'],
      tasks: [
        'Direction du développement d’un système de paiement sans contact, basé sur des microservices.',
        'Intégration de la recharge des cartes depuis les réseaux sociaux, par un simple message sur Messenger ou WhatsApp.',
        'Création d’un chatbot de demande de paiement, sécurisée par un OTP.',
        'Connexions API sécurisées avec les banques pour les virements automatiques.',
        'Suivi en temps réel des transactions et des remboursements clients.',
        'Développement de plusieurs API REST et d’un back-office.',
        'Traitement par lots de plus de 100 000 lignes chaque fin de semaine, avec un rapport d’usage généré par un script Python.',
      ],
    },
    {
      role: 'Développeur full stack',
      company: 'Falicrea',
      period: '2017 – 2022',
      kind: 'E-commerce et web',
      subject: 'Plateformes e-commerce, API et sites web',
      context:
        'Dont une plateforme avec suivi de stock, paiement en ligne et rendez-vous en visioconférence avec un gestionnaire de magasin.',
      stack: ['Laravel', 'Python', 'NestJS', 'Angular', 'React', 'PrestaShop', 'WordPress', 'WebRTC'],
      tasks: [
        'Conception et développement de plusieurs API REST, de la définition des endpoints à l’intégration des services externes.',
        'Migration de versions de WordPress et de PrestaShop : analyse d’impact, cœur, thèmes et plugins.',
        'Intégration d’un système de paiement et de la visioconférence via WebRTC.',
        'Mise en place d’un algorithme de suggestion de produits pendant la visioconférence.',
        'Rédaction des spécifications techniques et livraison hebdomadaire des fonctionnalités validées avec le client.',
        'Optimisation des requêtes vers la base de données et supervision des applications avec Grafana.',
        'Diagnostic et résolution des bugs, jusqu’à la validation de la stabilité.',
      ],
    },
    {
      role: 'Développeur Node.js',
      company: 'Meet Sally',
      period: '2017',
      kind: 'Antananarivo',
      stack: [],
      tasks: [],
    },
    {
      role: 'Projet : outil anti-malware',
      period: '3 mois',
      kind: 'Sécurité',
      subject:
        'Conception d’un logiciel de détection et de remédiation d’un malware (shortcut virus) sur Windows',
      stack: ['Python', 'Qt'],
      tasks: [
        'Détection des malwares sur les périphériques de stockage.',
        'Gestion des journaux d’analyse pour la traçabilité.',
        'Blocage de la réplication du malware et correction des failles exploitées.',
        'Isolation des processus malveillants et restauration de configurations système saines.',
      ],
    },
  ] satisfies Experience[] as Experience[],
  education: [
    { school: 'Université d’Antananarivo', detail: 'Mathématiques · 2012 · moins de 3 ans' },
  ],
  certifications: [
    {
      issuer: 'Google',
      title: 'Using Python to Interact with the Operating System',
      year: 2023,
      topics: [
        'Scripts d’automatisation',
        'Structures de base de Python',
        'Création d’un projet Python',
      ],
    },
    { issuer: 'Google', title: 'Crash Course on Python', topics: [] },
    {
      issuer: 'HarvardX – Harvard Online',
      title: 'Data Science',
      year: 2022,
      topics: [
        'Bases de la programmation en R : types de données, calcul vectoriel et indexation',
        'Opérations en R : tri, manipulation de données avec dplyr et création de graphiques',
      ],
    },
  ] satisfies Certification[] as Certification[],
}

export const COPYRIGHT = `© ${new Date().getFullYear()} ${cv.name}`

/** Portrait tramé, un point par pixel (`scripts/build-portrait.py`). */
export const PORTRAIT = '/portrait-1bit.png'

export const CV_PDF = '/cv-tiafeno-finel.pdf'

/** Page du CV en HTML pur, lue par les moteurs de recherche (`cv.html`). */
export const CV_PATH = '/cv'

/** Version simple ouverte depuis l'ordinateur : la session reste ouverte au retour. */
export const CV_HASH = '#cv'

export const SOCIAL = {
  linkedin: 'https://www.linkedin.com/in/tiafeno-finel-92b49796/',
  github: 'https://github.com/Tiafeno',
}

/** Mention exigée par la licence du modèle 3D. */
export const MODEL_CREDIT = {
  title: 'Macintosh 128K',
  author: 'Connor Wassall',
  source: 'https://sketchfab.com/3d-models/macintosh-128k-c79a2a52d85a4c359c1944f6c638cf11',
  license: 'CC BY 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
}
