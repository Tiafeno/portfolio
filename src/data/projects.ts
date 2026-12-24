import type { ProjectIcon } from '../lib/pixelIcons.ts'

export type Project = {
  /** Court : c'est le nom sous l'icône. */
  name: string
  icon: ProjectIcon
  client: string
  period: string
  description: string
  stack: string[]
  /** Dépôt public, s'il y en a un. */
  repository?: string
}

const GITHUB = 'https://github.com/Tiafeno'

/** Réalisations, des plus marquantes aux plus anciennes. */
export const projects: Project[] = [
  {
    name: 'Emploi RH',
    icon: 'people',
    client: 'INESYS',
    period: 'depuis 2023',
    description:
      'Plateforme de mise en relation entre employeurs et candidats : microservices, solutions d’IA et déploiements automatisés.',
    stack: ['Laravel', 'Symfony', 'React', 'Azure', 'Kubernetes', 'OpenAI'],
  },
  {
    name: 'Transport',
    icon: 'card',
    client: 'CPP-SYSTEM',
    period: '2021 – 2023',
    description:
      'Paiement sans contact des transports urbains. La carte se recharge par un simple message sur Messenger ou WhatsApp.',
    stack: ['Python', 'Laravel', 'Express', 'Vue', 'Redis', 'Docker'],
  },
  {
    name: 'E-boutique',
    icon: 'cart',
    client: 'Falicrea',
    period: '2017 – 2022',
    description:
      'Plateforme e-commerce avec suivi de stock, paiement en ligne et rendez-vous en visioconférence avec un gestionnaire de magasin.',
    stack: ['Python', 'PHP', 'PrestaShop', 'WebRTC'],
  },
  {
    name: 'Healthy MCP',
    icon: 'heart',
    client: 'Projet personnel',
    period: '2025',
    description:
      'Application de conversations sur la santé, reliée à l’IA Claude par le protocole MCP, en temps réel et avec un cache Redis.',
    stack: ['Python', 'FastAPI', 'MCP', 'Redis', 'PostgreSQL'],
    repository: `${GITHUB}/mcp-healthy`,
  },
  {
    name: 'Keycloak Sync',
    icon: 'key',
    client: 'Extension WordPress',
    period: '2026',
    description:
      'Connecte WordPress à Keycloak par authentification unique (SSO) et synchronise les utilisateurs à chaque connexion.',
    stack: ['PHP', 'WordPress', 'Keycloak', 'OpenID Connect'],
    repository: `${GITHUB}/wp-keycloak-sync`,
  },
  {
    name: 'Freezone',
    icon: 'computer',
    client: 'Falicrea',
    period: '2019',
    description:
      'Site de commande de matériel informatique à Madagascar, avec un back-office séparé pour le gérer.',
    stack: ['WordPress', 'WooCommerce', 'Twig', 'Angular'],
    repository: `${GITHUB}/FREEZONE`,
  },
  {
    name: 'Orangea',
    icon: 'palm',
    client: 'Falicrea',
    period: '2018 – 2019',
    description:
      'Site d’un hôtel de la côte ouest de Nosy Be : thème WordPress créé pour l’établissement.',
    stack: ['WordPress', 'PHP', 'JavaScript'],
    repository: `${GITHUB}/wp_orangea`,
  },
  {
    name: 'Managna Immo',
    icon: 'house',
    client: 'Falicrea',
    period: '2018 – 2019',
    description:
      'Site d’une agence immobilière de Nosy Be : location et vente de maisons, d’appartements et de terrains.',
    stack: ['WordPress', 'PHP', 'Twig'],
    repository: `${GITHUB}/managnasarl`,
  },
  {
    name: 'Virus Remover',
    icon: 'bug',
    client: 'Projet personnel',
    period: '2017',
    description:
      'Logiciel Windows qui nettoie les clés USB infectées par le « shortcut virus » et bloque sa réplication.',
    stack: ['Python', 'Qt'],
    repository: `${GITHUB}/Remover`,
  },
]
