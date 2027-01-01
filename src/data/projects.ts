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
  /** Site en ligne du projet, s'il y en a un. */
  url?: string
}

const GITHUB = 'https://github.com/Tiafeno'

/** Réalisations, des plus marquantes aux plus anciennes. */
export const projects: Project[] = [
  {
    name: 'Campus France',
    icon: 'institution',
    client: 'Ambassade de France à Madagascar',
    period: '2024',
    description:
      'Plateforme de coopération universitaire et scientifique entre des établissements d’enseignement supérieur à Madagascar et en France, lancée en partenariat avec Campus France Madagascar, l’Ambassade de France à Madagascar et l’Institut français de Madagascar.',
    stack: ['React', 'PostgreSQL', 'NestJS', 'Redis'],
    url: 'https://accorduniversitairefrancemadagascar.com/cooperations',
  },
  {
    name: 'Vie Saine',
    icon: 'heart',
    client: 'Projet personnel',
    period: '2025',
    description:
        'Une application permet à un LLM (Large Language Model) d\'agir comme un expert en santé et nutrition en lui donnant accès à des outils spécialisés via le protocole MCP.',
    stack: ['Python', 'FastAPI', 'MCP', 'Redis', 'PostgreSQL', 'Laravel', 'Vue', 'Redis'],
    url: 'https://viesaine.ovh'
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
    stack: ['Python', 'Lumen Framwork', 'WebRTC'],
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
]
