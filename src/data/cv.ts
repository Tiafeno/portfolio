export type Experience = {
  role: string
  subject: string
  context?: string
  duration: string
  kind: string
  stack: string[]
  tasks: string[]
}

/** Contenu du CV, source unique du site et du PDF (`npm run cv:pdf`). */
export const cv = {
  name: 'Tiafeno Finel',
  title: 'Développeur Python',
  seniority: '4 ans d’expérience',
  summary:
    'Développeur Python confirmé avec une expérience diversifiée dans le développement backend, les scripts d’automatisation et la gestion de projets techniques.',
  /** Accroche et technologies du premier écran. */
  tagline: 'Je conçois des API, des automatisations et des systèmes de paiement.',
  highlights: ['Python', 'Flask', 'Laravel', 'Vue', 'PostgreSQL'],
  contact: {
    email: 'tiafenofnel@gmail.com',
    phone: '+261327541733',
    phoneLabel: '+261 32 75 417 33',
  },
  languages: ['Français', 'Anglais', 'Malgache'],
  skills: [
    'Ingénierie informatique et DevOps',
    'Architecture, conception et référence technique',
    'Analyse et conception de modèles de données',
  ],
  technologies: [
    {
      label: 'Frameworks et bibliothèques',
      items: [
        'Django',
        'Flask',
        'Laravel',
        'Vue (Composition API)',
        'Angular',
        'Asyncio',
        'Qt',
        'BeautifulSoup',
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
        'JSON',
        'XML DTO',
        'Elasticsearch',
        'Apache Solr',
        'Typesense',
      ],
    },
    {
      label: 'Autres',
      items: [
        'RabbitMQ',
        'gRPC',
        'OpenAPI',
        'TypeORM',
        'Prisma',
        'Apache Tika',
        'Selenium',
      ],
    },
  ],
  experiences: [
    {
      role: 'Lead tech',
      subject: 'Dématérialisation du paiement des transports urbains',
      context:
        'Un système qui facilite le paiement des transports urbains au moyen d’une carte NFC.',
      duration: '2 ans',
      kind: 'Microservices RESTful',
      stack: ['Python', 'Laravel', 'Vue'],
      tasks: [
        'Développement de diverses applications web, y compris un système de back-office.',
        'Intégration d’un système de recharge depuis les réseaux sociaux, par un simple message sur Facebook Messenger ou WhatsApp.',
        'Travaux sur des projets impliquant des bases de données (SQL/NoSQL) et des API REST avec Flask.',
        'Création d’un chatbot permettant de faire une demande de paiement (sécurisée par un OTP), entre autres fonctionnalités.',
        'Rédaction et création de plusieurs API pour diverses fonctionnalités.',
        'Développement d’outils et de scripts pour optimiser des processus métiers.',
        'Traitement par lots de plus de 100 000 lignes chaque fin de semaine, avec un rapport d’usage généré par un script Python.',
      ],
    },
    {
      role: 'Développeur confirmé',
      subject: 'Développement d’une API pour une plateforme e-commerce',
      context:
        'Un système de suivi de stock, de paiement en ligne et de rendez-vous en visioconférence avec un gestionnaire de magasin.',
      duration: '1 an',
      kind: 'E-commerce',
      stack: ['Python', 'PHP', 'WebRTC', 'NGINX RTMP'],
      tasks: [
        'Maintenance du code existant sous le framework PrestaShop.',
        'Intégration d’un système de paiement.',
        'Rédaction des spécifications techniques des évolutions demandées par le client.',
        'Livraison hebdomadaire des fonctionnalités validées avec le client.',
        'Système de visioconférence via WebRTC.',
        'Supervision des applications avec Grafana.',
        'Optimisation des requêtes vers la base de données pour améliorer les performances de l’application.',
        'Mise en place d’une application avec un algorithme de suggestion de produits pendant la visioconférence.',
      ],
    },
    {
      role: 'Développeur confirmé',
      subject:
        'Conception d’un logiciel de détection et de remédiation d’un malware (shortcut virus) sur Windows',
      duration: '3 mois',
      kind: 'Sécurité',
      stack: ['Python', 'Qt'],
      tasks: [
        'Détection des malwares sur les périphériques de stockage.',
        'Gestion des journaux d’analyse pour la traçabilité.',
        'Blocage de la réplication du malware et correction des failles exploitées.',
        'Isolation des processus malveillants et restauration de configurations système saines.',
      ],
    },
  ] satisfies Experience[] as Experience[],
  education: {
    school: 'Université d’Antananarivo',
    detail: 'Mathématiques · 2012 · moins de 3 ans',
  },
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
    {
      issuer: 'HarvardX – Harvard Online',
      title: 'Data Science',
      year: 2022,
      topics: [
        'Bases de la programmation en R : types de données, calcul vectoriel et indexation',
        'Opérations en R : tri, manipulation de données avec dplyr et création de graphiques',
      ],
    },
  ],
}

/** Portrait tramé, un point par pixel (`scripts/build-portrait.py`). */
export const PORTRAIT = '/portrait-1bit.png'

export const CV_PDF = '/cv-tiafeno-finel.pdf'

/** Adresse de la version simple, sans 3D. */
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
