// Deployment: what a pilot needs and where the guide continues.

export interface DeployCopy {
  title: string
  lead: string
  needs: string
  columns: [string, string, string]
  parts: [string, string, string][]
  operations: string
  links: { text: string, link: string }[]
}

const ru: DeployCopy = {
  title: 'Работает в вашей инфраструктуре',
  lead: 'Запустите Orpheus на сервере с Docker Compose или в кластере Kubernetes. Агенты исполняются в песочницах AgentBox.',
  needs: 'Что потребуется для пилота',
  columns: ['Компонент', 'Зачем нужен', 'Кто управляет'],
  parts: [
    ['Orpheus, PostgreSQL, веб-интерфейс', 'Запуск задач, история и просмотр результатов', 'Ваша команда'],
    ['Mattermost или Telegram', 'Общение с агентом', 'Ваша команда'],
    ['Коннектор GitLab или GitHub', 'Ревью кода по запросу', 'Ваша команда'],
    ['Orpheus Space', 'Регулярные задания сотрудников, если нужны расписания', 'Ваша команда'],
    ['AgentBox', 'Окружение исполнения агентов', 'Ваш проект AgentBox'],
    ['Доступ к AI-модели', 'Выполнение задач. Модель выбирают под задачу и бюджет', 'Владелец ключа или аккаунта'],
    ['Корпоративные инструменты', 'Работа с источниками данных', 'Владельцы систем'],
  ],
  operations: 'Развёртывание и эксплуатация',
  links: [
    { text: 'Быстрый старт', link: '/getting-started/requirements' },
    { text: 'Развёртывание на сервере', link: '/operations/deployment' },
    { text: 'Развёртывание в Kubernetes', link: '/operations/kubernetes' },
    { text: 'Запуск Space', link: '/space/setup' },
    { text: 'Ревью GitLab MR', link: '/integrations/gitlab/connect' },
    { text: 'Ревью GitHub PR', link: '/integrations/github/connect' },
    { text: 'Вход через SSO', link: '/operations/sso' },
    { text: 'Домен и HTTPS', link: '/operations/network' },
    { text: 'Резервное копирование', link: '/operations/backup' },
    { text: 'Логи и проверка готовности', link: '/operations/monitoring' },
    { text: 'Профили и модели', link: '/configuration/profiles' },
    { text: 'Таймауты и бюджет токенов', link: '/configuration/limits' },
  ],
}

const en: DeployCopy = {
  title: 'Runs in your infrastructure',
  lead: 'Run Orpheus on a server with Docker Compose or in a Kubernetes cluster. Agents work inside AgentBox sandboxes.',
  needs: 'What a pilot needs',
  columns: ['Component', 'Purpose', 'Managed by'],
  parts: [
    ['Orpheus, PostgreSQL and web interface', 'Run tasks, keep history and inspect results', 'Your team'],
    ['Mattermost or Telegram', 'Converse with agents', 'Your team'],
    ['GitLab or GitHub connector', 'Code review on request', 'Your team'],
    ['Orpheus Space', 'Recurring tasks for colleagues, when scheduling is needed', 'Your team'],
    ['AgentBox', 'Execute agents in sandboxes', 'Your AgentBox project'],
    ['AI model access', 'Run tasks. Choose a model for the task and the budget', 'API key or account owner'],
    ['Company tools', 'Access business data', 'Owners of those systems'],
  ],
  operations: 'Deployment and operations',
  links: [
    { text: 'Quick start', link: '/getting-started/requirements' },
    { text: 'Server deployment', link: '/operations/deployment' },
    { text: 'Deploy on Kubernetes', link: '/operations/kubernetes' },
    { text: 'Start Space', link: '/space/setup' },
    { text: 'GitLab MR review', link: '/integrations/gitlab/connect' },
    { text: 'GitHub PR review', link: '/integrations/github/connect' },
    { text: 'Single sign-on', link: '/operations/sso' },
    { text: 'Domain and HTTPS', link: '/operations/network' },
    { text: 'Backup', link: '/operations/backup' },
    { text: 'Logs and readiness checks', link: '/operations/monitoring' },
    { text: 'Profiles and models', link: '/configuration/profiles' },
    { text: 'Timeouts and token budget', link: '/configuration/limits' },
  ],
}

export const deployCopy = { ru, en }
