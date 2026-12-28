// The score of a task: who takes part and when. Six scenarios follow the use cases
// of the guide. Helpdesk, log and knowledge base tools are examples of company tools.
// The error investigation starts from a voice message in Telegram, the test fix from
// a post of the CI bot, the review from a reviewer assignment in GitLab and the last
// one from a schedule in Orpheus Space.

export type Lane = 'source' | 'orpheus' | 'sandbox' | 'model' | 'systems'
export type RunState = 'accepted' | 'starting' | 'running' | 'finalizing' | 'completed'

export const lanes: Lane[] = ['source', 'orpheus', 'sandbox', 'model', 'systems']
export const states: RunState[] = ['accepted', 'starting', 'running', 'finalizing', 'completed']

export interface Post {
  /** A person, the agent or a service record of the connector. */
  from: 'person' | 'agent' | 'service'
  name: string
  text: string
  /** A short mark next to the name. */
  mark?: string
  file?: string
  /** Length of a voice message. The text is its transcript. */
  voice?: string
}

export interface Line {
  kind: 'command' | 'output' | 'agent' | 'hook'
  text: string
}

export interface Beat {
  /** Seconds from the start of the score. */
  at: number
  lane: Lane
  /** The lane that receives the handoff. */
  to?: Lane
  caption: string
  state?: RunState
  post?: Post
  lines?: Line[]
}

export interface Scenario {
  id: string
  tab: string
  /** Name of the first lane and of the panel on the left. */
  source: string
  place: string
  /** What to connect for the scenario. */
  access: string
  template: string
  /** Length of the score, seconds. */
  length: number
  /** Seconds of the run in one second of the score. */
  pace: number
  beats: Beat[]
}

export interface FlowCopy {
  title: string
  sub: string
  scenarios: string
  access: string
  lanes: Record<Exclude<Lane, 'source'>, string>
  states: Record<RunState, string>
  play: string
  pause: string
  previous: string
  next: string
  step: (index: number, total: number) => string
  score: string
  console: string
  waiting: string
  idle: string
  list: Scenario[]
}

const ru: FlowCopy = {
  title: 'Как проходит задача',
  sub: 'Сотрудник пишет в чат или запрашивает ревью в GitLab или GitHub, событие приходит из вашей системы или наступает время регулярного задания. Агент собирает контекст, выполняет действия и возвращает результат.',
  scenarios: 'Сценарии',
  access: 'Что подключить',
  lanes: { orpheus: 'Orpheus', sandbox: 'Песочница', model: 'AI-модель', systems: 'Системы компании' },
  states: { accepted: 'Принят', starting: 'Запускается', running: 'Выполняется', finalizing: 'Финализация', completed: 'Завершён' },
  play: 'Запустить',
  pause: 'Остановить',
  previous: 'Предыдущий шаг',
  next: 'Следующий шаг',
  step: (index, total) => `Шаг ${index} из ${total}`,
  score: 'Партитура задачи. Выберите шаг, чтобы перейти к нему.',
  console: 'Консоль агента',
  waiting: 'Песочница ещё не создана',
  idle: 'Сообщений пока нет',
  list: [
    {
      id: 'ticket',
      tab: 'Ответ по тикету',
      source: 'Хелпдеск',
      place: 'Хелпдеск · тикет 4821',
      access: 'API хелпдеска и база знаний',
      template: 'support',
      length: 20,
      pace: 5,
      beats: [
        {
          at: 0.6, lane: 'source',
          caption: 'Клиент пишет в поддержку. В хелпдеске появляется тикет.',
          post: { from: 'person', name: 'Ольга Рябова', mark: 'клиент', text: 'Не могу выгрузить отчёт по заказам. Система пишет: permission denied.' },
        },
        {
          at: 2.4, lane: 'source', to: 'orpheus', state: 'accepted',
          caption: 'Ваш коннектор создаёт сессию одним запросом к API.',
          post: { from: 'service', name: 'Коннектор', text: 'POST /api/v1/sessions · 202 Accepted' },
        },
        {
          at: 4.2, lane: 'orpheus', to: 'sandbox', state: 'starting',
          caption: 'Orpheus создаёт песочницу из шаблона с инструментами компании.',
          lines: [{ kind: 'hook', text: 'песочница готова · шаблон support' }],
        },
        {
          at: 5.8, lane: 'sandbox',
          caption: 'Хук before_run готовит файл для ответа.',
          lines: [{ kind: 'hook', text: 'before_run · replies/8a61a76c.md' }],
        },
        {
          at: 7.4, lane: 'sandbox', to: 'model', state: 'running',
          caption: 'Агент получает задачу и инструкции.',
          lines: [{ kind: 'agent', text: 'Читаю тикет и ищу похожие случаи в базе знаний.' }],
        },
        {
          at: 9.2, lane: 'sandbox', to: 'systems',
          caption: 'Агент читает тикет через CLI хелпдеска.',
          lines: [
            { kind: 'command', text: 'helpdesk tickets show 4821' },
            { kind: 'output', text: 'Экспорт отчёта: permission denied\nРоль сотрудника клиента: Менеджер' },
          ],
        },
        {
          at: 11.6, lane: 'sandbox', to: 'systems',
          caption: 'Ищет причину в базе знаний.',
          lines: [
            { kind: 'command', text: 'kb search "экспорт отчёта права"' },
            { kind: 'output', text: 'kb/reports/export-permissions.md' },
          ],
        },
        {
          at: 14, lane: 'sandbox', to: 'model',
          caption: 'Готовит внутренний комментарий: причина, проверка, проект ответа.',
          lines: [{ kind: 'agent', text: 'У роли «Менеджер» нет права на экспорт. Записываю ответ в файл.' }],
        },
        {
          at: 16.2, lane: 'sandbox', to: 'source', state: 'finalizing',
          caption: 'Хук after_run публикует комментарий в тикете. Токен публикации агенту не выдан.',
          lines: [{ kind: 'hook', text: 'after_run · Comment published: HTTP 201' }],
          post: { from: 'agent', name: 'Orpheus', mark: 'внутренний комментарий', text: 'Вероятная причина: у роли «Менеджер» нет права «Экспорт отчётов».\nПроверить: Настройки → Роли → Менеджер.\nПроект ответа клиенту приложен ниже.' },
        },
        {
          at: 18.2, lane: 'orpheus', state: 'completed',
          caption: 'Запуск завершён. Оператор проверяет проект ответа. Клиенту ничего не отправлено.',
        },
      ],
    },
    {
      id: 'report',
      tab: 'Отчёт по данным',
      source: 'Mattermost',
      place: 'Mattermost · Аналитика',
      access: 'Вложение или API источника',
      template: 'analytics',
      length: 20,
      pace: 7,
      beats: [
        {
          at: 0.6, lane: 'source',
          caption: 'Сотрудник упоминает бота в канале и прикладывает таблицу.',
          post: { from: 'person', name: 'Дарья Семёнова', text: '@orpheus Посчитай выручку по менеджерам за сентябрь. Таблица во вложении.', file: 'sales-2026-09.csv' },
        },
        {
          at: 2.4, lane: 'source', to: 'orpheus', state: 'accepted',
          caption: 'Коннектор Mattermost создаёт сессию для треда.',
        },
        {
          at: 4.2, lane: 'orpheus', to: 'sandbox', state: 'starting',
          caption: 'Orpheus создаёт песочницу. Коннектор кладёт вложение в рабочий каталог.',
          lines: [{ kind: 'hook', text: 'before_run · attachments/sales-2026-09.csv' }],
        },
        {
          at: 6, lane: 'sandbox', to: 'model', state: 'running',
          caption: 'Агент получает задачу и путь к файлу.',
          lines: [{ kind: 'agent', text: 'Смотрю структуру таблицы.' }],
        },
        {
          at: 7.6, lane: 'sandbox',
          caption: 'Агент изучает файл.',
          lines: [
            { kind: 'command', text: 'head -3 attachments/sales-2026-09.csv' },
            { kind: 'output', text: 'manager,date,amount\nВершинина,2026-09-01,18400\nКасымов,2026-09-01,9900' },
          ],
        },
        {
          at: 10, lane: 'sandbox', to: 'source',
          caption: 'Промежуточное сообщение появляется в треде.',
          post: { from: 'agent', name: 'orpheus', mark: 'бот', text: 'В таблице 1 284 строки. Считаю выручку по менеджерам.' },
        },
        {
          at: 12, lane: 'sandbox', to: 'model',
          caption: 'Считает показатели и собирает файл отчёта.',
          lines: [
            { kind: 'command', text: 'python3 report.py attachments/sales-2026-09.csv' },
            { kind: 'output', text: 'report-2026-09.xlsx · 6 менеджеров' },
          ],
        },
        {
          at: 14.4, lane: 'sandbox',
          caption: 'Кладёт готовый файл в каталог исходящих файлов запуска.',
          lines: [{ kind: 'command', text: 'mv report-2026-09.xlsx "$OUTBOX"/' }],
        },
        {
          at: 16.2, lane: 'sandbox', to: 'source', state: 'finalizing',
          caption: 'После работы агента файл уходит в Mattermost.',
          lines: [{ kind: 'hook', text: 'after_run · report-2026-09.xlsx отправлен' }],
        },
        {
          at: 18.2, lane: 'orpheus', to: 'source', state: 'completed',
          caption: 'Ответ и файл приходят в исходный тред.',
          post: { from: 'agent', name: 'orpheus', mark: 'бот', text: 'Выручка за сентябрь: 4,82 млн ₽. Больше всех у Вершининой: 1,31 млн ₽. Отчёт во вложении.', file: 'report-2026-09.xlsx' },
        },
      ],
    },
    {
      id: 'incident',
      tab: 'Разбор ошибки',
      source: 'Telegram',
      place: 'Telegram · Личный чат с ботом',
      access: 'Распознавание речи, инструмент чтения логов и документация',
      template: 'oncall',
      length: 20,
      pace: 9,
      beats: [
        {
          at: 0.6, lane: 'source',
          caption: 'Дежурный в дороге. Он наговаривает задачу боту.',
          post: { from: 'person', name: 'Игорь Шаталов', voice: '0:09', text: 'После релиза клиенты получают ошибку 502 в заказах. Найди причину.' },
        },
        {
          at: 2.2, lane: 'source', to: 'orpheus', state: 'accepted',
          caption: 'Коннектор Telegram распознаёт речь и передаёт текст задачи.',
        },
        {
          at: 3.8, lane: 'orpheus', to: 'sandbox', state: 'starting',
          caption: 'Orpheus создаёт песочницу с доступом к логам.',
          lines: [{ kind: 'hook', text: 'песочница готова · шаблон oncall' }],
        },
        {
          at: 5.4, lane: 'sandbox', to: 'model', state: 'running',
          caption: 'Агент начинает с логов шлюза.',
          lines: [{ kind: 'agent', text: 'Смотрю логи шлюза за последний час.' }],
        },
        {
          at: 7, lane: 'sandbox', to: 'systems',
          caption: 'Запрашивает логи через CLI.',
          lines: [
            { kind: 'command', text: 'logs query \'status:502 path:/api/orders\' --since 1h' },
            { kind: 'output', text: '1 942 записи\nupstream orders-api: connect timeout' },
          ],
        },
        {
          at: 9.6, lane: 'source', to: 'sandbox',
          caption: 'Сотрудник уточняет задачу. Работающий агент получает сообщение сразу.',
          post: { from: 'person', name: 'Игорь Шаталов', mark: 'уточнение', text: 'Ошибка только у клиентов региона ru.' },
          lines: [{ kind: 'agent', text: 'Принял уточнение. Сужаю поиск до региона ru.' }],
        },
        {
          at: 12, lane: 'sandbox', to: 'systems',
          caption: 'Находит узел, который отдаёт ошибки.',
          lines: [
            { kind: 'command', text: 'logs query \'status:502 region:ru\' --since 1h --group upstream' },
            { kind: 'output', text: 'orders-api-ru-2 · 97% ошибок' },
          ],
        },
        {
          at: 14.4, lane: 'sandbox', to: 'systems',
          caption: 'Сверяет находку с регламентом.',
          lines: [
            { kind: 'command', text: 'rg -n "orders-api-ru" runbooks/' },
            { kind: 'output', text: 'runbooks/orders.md:42: пул соединений 50 → 20, релиз 4.18' },
          ],
        },
        {
          at: 16.4, lane: 'sandbox', to: 'orpheus', state: 'finalizing',
          caption: 'Агент закончил. Orpheus завершает запуск и сохраняет историю.',
        },
        {
          at: 18.2, lane: 'orpheus', to: 'source', state: 'completed',
          caption: 'Ответ с причиной и действиями приходит в чат.',
          post: { from: 'agent', name: 'orpheus', mark: 'бот', text: 'Причина: в релизе 4.18 пул соединений orders-api-ru-2 уменьшен с 50 до 20. Узел упирается в лимит и отвечает таймаутом.\nЧто сделать: вернуть значение 50 или снять узел с балансировки.' },
        },
      ],
    },
    {
      id: 'test',
      tab: 'Исправление теста',
      source: 'Mattermost',
      place: 'Mattermost · Нестабильные тесты',
      access: 'Git, доступ к репозиторию и правило слияния',
      template: 'backend',
      length: 20,
      pace: 90,
      beats: [
        {
          at: 0.6, lane: 'source',
          caption: 'Тест упал, а при повторе прошёл. CI пишет об этом в канал.',
          post: { from: 'person', name: 'CI', mark: 'бот', text: 'test_export_orders упал и прошёл при повторе. Код не менялся.' },
        },
        {
          at: 2.2, lane: 'source', to: 'orpheus', state: 'accepted',
          caption: 'Коннектор создаёт сессию по сообщению бота. Упоминать агента не нужно.',
        },
        {
          at: 3.8, lane: 'orpheus', to: 'sandbox', state: 'starting',
          caption: 'Orpheus создаёт песочницу с Git и окружением проекта.',
          lines: [{ kind: 'hook', text: 'песочница готова · шаблон backend' }],
        },
        {
          at: 5.4, lane: 'sandbox', to: 'model', state: 'running',
          caption: 'Агент начинает с воспроизведения.',
          lines: [{ kind: 'agent', text: 'Клонирую репозиторий и прогоняю тест 50 раз.' }],
        },
        {
          at: 7, lane: 'sandbox',
          caption: 'Сбой повторяется: три падения из пятидесяти.',
          lines: [
            { kind: 'command', text: 'pytest tests/orders/test_export.py --count 50 -q' },
            { kind: 'output', text: '3 failed, 47 passed' },
          ],
        },
        {
          at: 9, lane: 'sandbox',
          caption: 'Причина в самом тесте. Он ждёт выгрузку ровно секунду.',
          lines: [
            { kind: 'command', text: 'rg -n "sleep" tests/orders/' },
            { kind: 'output', text: 'test_export.py:31:    time.sleep(1)' },
          ],
        },
        {
          at: 11, lane: 'sandbox',
          caption: 'Агент заменяет паузу ожиданием готового файла и повторяет прогон.',
          lines: [
            { kind: 'command', text: 'pytest tests/orders/test_export.py --count 50 -q' },
            { kind: 'output', text: '50 passed' },
          ],
        },
        {
          at: 12.8, lane: 'sandbox', to: 'systems',
          caption: 'Открывает merge request и запрашивает ревью.',
          lines: [
            { kind: 'command', text: 'glab mr create --fill --yes' },
            { kind: 'output', text: '!518 · fix/export-test' },
          ],
        },
        {
          at: 14.8, lane: 'sandbox', to: 'systems',
          caption: 'CI и ревью пройдены. Агент сливает исправление: для таких тестов команда разрешила это заранее.',
          lines: [
            { kind: 'agent', text: 'CI пройден, замечаний нет. Правило разрешает слияние.' },
            { kind: 'command', text: 'glab mr merge 518 --yes' },
          ],
        },
        {
          at: 16.4, lane: 'sandbox', to: 'orpheus', state: 'finalizing',
          caption: 'Агент закончил. Песочница засыпает до следующего запроса в треде.',
        },
        {
          at: 18.4, lane: 'orpheus', to: 'source', state: 'completed',
          caption: 'Итог приходит в тред.',
          post: { from: 'agent', name: 'orpheus', mark: 'бот', text: 'Тест ждал выгрузку одну секунду, под нагрузкой она готовится дольше. Теперь он ждёт готовый файл. Исправление слито в !518, 50 прогонов из 50 прошли.' },
        },
      ],
    },
    {
      id: 'review',
      tab: 'Ревью merge request',
      source: 'GitLab',
      place: 'GitLab · merge request !517',
      access: 'Коннектор GitLab и доступ на чтение репозитория',
      template: 'gitlab-review',
      length: 20,
      pace: 12,
      beats: [
        {
          at: 0.6, lane: 'source',
          caption: 'Разработчик открывает merge request и назначает бота ревьюером.',
          post: { from: 'person', name: 'Тимур Галеев', mark: 'автор MR', text: 'Экспорт заказов в CSV. Новый endpoint /api/orders/export и кнопка в списке заказов.' },
        },
        {
          at: 2.4, lane: 'source', to: 'orpheus', state: 'accepted',
          caption: 'Коннектор видит назначение при опросе GitLab и создаёт сессию.',
          post: { from: 'service', name: 'Коннектор', text: 'POST /api/v1/sessions · 202 Accepted' },
        },
        {
          at: 4.2, lane: 'orpheus', to: 'sandbox', state: 'starting',
          caption: 'Orpheus создаёт песочницу из шаблона с Git и glab.',
          lines: [{ kind: 'hook', text: 'песочница готова · шаблон gitlab-review' }],
        },
        {
          at: 5.8, lane: 'sandbox', to: 'systems',
          caption: 'Хук before_run клонирует репозиторий по HTTPS и фиксирует ревизию MR.',
          lines: [{ kind: 'hook', text: 'before_run · shop/backend · !517 · 3 файла' }],
        },
        {
          at: 7.4, lane: 'sandbox', to: 'model', state: 'running',
          caption: 'Агент получает контекст MR и правила ревью проекта.',
          lines: [{ kind: 'agent', text: 'Читаю изменения и правила проекта. Начинаю с прав доступа.' }],
        },
        {
          at: 9.2, lane: 'sandbox',
          caption: 'Изучает изменения.',
          lines: [
            { kind: 'command', text: 'git diff origin/main...HEAD -- src/orders/export.py' },
            { kind: 'output', text: '+@router.get("/api/orders/export")\n+def export_orders(user):\n+    return csv(Order.for_account(user.account))' },
          ],
        },
        {
          at: 11.4, lane: 'sandbox',
          caption: 'Сверяет с похожим местом в коде.',
          lines: [
            { kind: 'command', text: 'rg -n "reports.export" src/' },
            { kind: 'output', text: 'src/reports/export.py:31: @require_permission("reports.export")' },
          ],
        },
        {
          at: 13.4, lane: 'sandbox', to: 'model',
          caption: 'Проверяет находку тестами и записывает подтверждённое замечание.',
          lines: [
            { kind: 'command', text: 'pytest tests/orders -q -k export' },
            { kind: 'output', text: '12 passed in 2.4s' },
            { kind: 'agent', text: 'Тесты проходят, но право на экспорт не проверяется ни в коде, ни в тестах. Записываю замечание.' },
          ],
        },
        {
          at: 15.8, lane: 'sandbox', to: 'source', state: 'finalizing',
          caption: 'Хук after_run передаёт подтверждённые замечания коннектору. Тот публикует их в обсуждениях MR.',
          lines: [{ kind: 'hook', text: 'after_run · 1 подтверждённое замечание' }],
          post: { from: 'agent', name: 'orpheus', mark: 'обсуждение к строке', text: 'src/orders/export.py:14. Endpoint экспорта не проверяет право «Экспорт отчётов», в отличие от src/reports/export.py:31. Любой сотрудник клиента сможет выгрузить все заказы.\nДобавьте @require_permission("reports.export") и тест на отказ в доступе.' },
        },
        {
          at: 18.2, lane: 'orpheus', to: 'source', state: 'completed',
          caption: 'Итоговый комментарий появляется в MR. Бот снимает себя с ревью. Решение остаётся за людьми.',
          post: { from: 'agent', name: 'orpheus', mark: 'итог ревью', text: '✅ Ревью завершено. Подтверждено замечаний: 1.' },
        },
      ],
    },
    {
      id: 'schedule',
      tab: 'Сводка по расписанию',
      source: 'Space',
      place: 'Space · Сводка по обращениям',
      access: 'Orpheus Space и API хелпдеска',
      template: 'support',
      length: 20,
      pace: 6,
      beats: [
        {
          at: 0.6, lane: 'source',
          caption: 'Наступает время задания: по будням в 10:00.',
          post: { from: 'service', name: 'Расписание', text: 'четверг, 10:00' },
        },
        {
          at: 2.4, lane: 'source', to: 'orpheus', state: 'accepted',
          caption: 'Space передаёт поручение из задания в Orpheus.',
        },
        {
          at: 4.2, lane: 'orpheus', to: 'sandbox', state: 'starting',
          caption: 'Orpheus создаёт песочницу из шаблона с инструментами компании.',
          lines: [{ kind: 'hook', text: 'песочница готова · шаблон support' }],
        },
        {
          at: 6, lane: 'sandbox', to: 'model', state: 'running',
          caption: 'Агент получает поручение и время срабатывания.',
          lines: [{ kind: 'agent', text: 'Собираю открытые обращения на утро четверга.' }],
        },
        {
          at: 7.8, lane: 'sandbox', to: 'systems',
          caption: 'Запрашивает открытые обращения через CLI хелпдеска.',
          lines: [
            { kind: 'command', text: 'helpdesk tickets list --status open' },
            { kind: 'output', text: '14 обращений · 5 новых за сутки' },
          ],
        },
        {
          at: 10.4, lane: 'sandbox', to: 'systems',
          caption: 'Находит обращения, которые ждут ответа больше суток.',
          lines: [
            { kind: 'command', text: 'helpdesk tickets list --status open --waiting 24h' },
            { kind: 'output', text: '4788 · 4802 · 4815' },
          ],
        },
        {
          at: 13, lane: 'sandbox', to: 'model',
          caption: 'Готовит короткую сводку.',
          lines: [{ kind: 'agent', text: 'Сводка готова: 14 открытых, три ждут ответа больше суток.' }],
        },
        {
          at: 15.4, lane: 'sandbox', to: 'orpheus', state: 'finalizing',
          caption: 'Агент закончил. Orpheus завершает запуск и сохраняет итоговый ответ.',
        },
        {
          at: 17.6, lane: 'orpheus', to: 'source', state: 'completed',
          caption: 'Сводка появляется в истории задания. Завтра агент подготовит новую.',
          post: { from: 'agent', name: 'Orpheus', mark: 'результат запуска', text: 'Открыто 14 обращений, 5 новых за сутки.\nБольше суток ждут ответа: 4788, 4802, 4815.' },
        },
      ],
    },
  ],
}

const en: FlowCopy = {
  title: 'The path of a task',
  sub: 'A colleague asks in chat or requests a review in GitLab or GitHub, an event arrives from your system, or a scheduled time comes. An agent gathers context, performs actions and returns a result.',
  scenarios: 'Scenarios',
  access: 'Required access',
  lanes: { orpheus: 'Orpheus', sandbox: 'Sandbox', model: 'AI model', systems: 'Company systems' },
  states: { accepted: 'Accepted', starting: 'Starting', running: 'Running', finalizing: 'Finalizing', completed: 'Completed' },
  play: 'Play',
  pause: 'Pause',
  previous: 'Previous step',
  next: 'Next step',
  step: (index, total) => `Step ${index} of ${total}`,
  score: 'The score of a task. Choose a step to move to it.',
  console: 'Agent console',
  waiting: 'The sandbox is not created yet',
  idle: 'No messages yet',
  list: [
    {
      id: 'ticket',
      tab: 'Ticket reply',
      source: 'Helpdesk',
      place: 'Helpdesk · ticket 4821',
      access: 'Helpdesk API and knowledge base',
      template: 'support',
      length: 20,
      pace: 5,
      beats: [
        {
          at: 0.6, lane: 'source',
          caption: 'A customer writes to support. The helpdesk opens a ticket.',
          post: { from: 'person', name: 'Hannah Weiss', mark: 'customer', text: 'I cannot export the orders report. The system says: permission denied.' },
        },
        {
          at: 2.4, lane: 'source', to: 'orpheus', state: 'accepted',
          caption: 'Your connector creates a session with one API request.',
          post: { from: 'service', name: 'Connector', text: 'POST /api/v1/sessions · 202 Accepted' },
        },
        {
          at: 4.2, lane: 'orpheus', to: 'sandbox', state: 'starting',
          caption: 'Orpheus creates a sandbox from a template with company tools.',
          lines: [{ kind: 'hook', text: 'sandbox ready · template support' }],
        },
        {
          at: 5.8, lane: 'sandbox',
          caption: 'The before_run hook prepares a file for the reply.',
          lines: [{ kind: 'hook', text: 'before_run · replies/8a61a76c.md' }],
        },
        {
          at: 7.4, lane: 'sandbox', to: 'model', state: 'running',
          caption: 'The agent receives the task and its instructions.',
          lines: [{ kind: 'agent', text: 'Reading the ticket and looking for similar cases in the knowledge base.' }],
        },
        {
          at: 9.2, lane: 'sandbox', to: 'systems',
          caption: 'The agent reads the ticket through the helpdesk CLI.',
          lines: [
            { kind: 'command', text: 'helpdesk tickets show 4821' },
            { kind: 'output', text: 'Report export: permission denied\nCustomer staff role: Manager' },
          ],
        },
        {
          at: 11.6, lane: 'sandbox', to: 'systems',
          caption: 'It looks for the cause in the knowledge base.',
          lines: [
            { kind: 'command', text: 'kb search "report export permissions"' },
            { kind: 'output', text: 'kb/reports/export-permissions.md' },
          ],
        },
        {
          at: 14, lane: 'sandbox', to: 'model',
          caption: 'It prepares an internal comment: cause, checks and a draft reply.',
          lines: [{ kind: 'agent', text: 'The Manager role has no export permission. Writing the reply to the file.' }],
        },
        {
          at: 16.2, lane: 'sandbox', to: 'source', state: 'finalizing',
          caption: 'The after_run hook publishes the comment. The agent never gets the publishing token.',
          lines: [{ kind: 'hook', text: 'after_run · Comment published: HTTP 201' }],
          post: { from: 'agent', name: 'Orpheus', mark: 'internal comment', text: 'Likely cause: the Manager role lacks the “Export reports” permission.\nCheck: Settings → Roles → Manager.\nA draft reply to the customer follows.' },
        },
        {
          at: 18.2, lane: 'orpheus', state: 'completed',
          caption: 'The run is complete. An operator reviews the draft. Nothing is sent to the customer.',
        },
      ],
    },
    {
      id: 'report',
      tab: 'Data report',
      source: 'Mattermost',
      place: 'Mattermost · Analytics',
      access: 'Attachment or source API',
      template: 'analytics',
      length: 20,
      pace: 7,
      beats: [
        {
          at: 0.6, lane: 'source',
          caption: 'A colleague mentions the bot in a channel and attaches a spreadsheet.',
          post: { from: 'person', name: 'Priya Raman', text: '@orpheus Calculate September revenue by manager. The spreadsheet is attached.', file: 'sales-2026-09.csv' },
        },
        {
          at: 2.4, lane: 'source', to: 'orpheus', state: 'accepted',
          caption: 'The Mattermost connector creates a session for the thread.',
        },
        {
          at: 4.2, lane: 'orpheus', to: 'sandbox', state: 'starting',
          caption: 'Orpheus creates a sandbox. The connector places the attachment in the workspace.',
          lines: [{ kind: 'hook', text: 'before_run · attachments/sales-2026-09.csv' }],
        },
        {
          at: 6, lane: 'sandbox', to: 'model', state: 'running',
          caption: 'The agent receives the task and the file path.',
          lines: [{ kind: 'agent', text: 'Checking the structure of the spreadsheet.' }],
        },
        {
          at: 7.6, lane: 'sandbox',
          caption: 'The agent inspects the file.',
          lines: [
            { kind: 'command', text: 'head -3 attachments/sales-2026-09.csv' },
            { kind: 'output', text: 'manager,date,amount\nVershinina,2026-09-01,18400\nKasymov,2026-09-01,9900' },
          ],
        },
        {
          at: 10, lane: 'sandbox', to: 'source',
          caption: 'A progress message appears in the thread.',
          post: { from: 'agent', name: 'orpheus', mark: 'bot', text: 'The spreadsheet has 1,284 rows. Calculating revenue by manager.' },
        },
        {
          at: 12, lane: 'sandbox', to: 'model',
          caption: 'It calculates the metrics and builds the report file.',
          lines: [
            { kind: 'command', text: 'python3 report.py attachments/sales-2026-09.csv' },
            { kind: 'output', text: 'report-2026-09.xlsx · 6 managers' },
          ],
        },
        {
          at: 14.4, lane: 'sandbox',
          caption: 'It moves the finished file to the outbox of the run.',
          lines: [{ kind: 'command', text: 'mv report-2026-09.xlsx "$OUTBOX"/' }],
        },
        {
          at: 16.2, lane: 'sandbox', to: 'source', state: 'finalizing',
          caption: 'After the agent finishes, the file goes to Mattermost.',
          lines: [{ kind: 'hook', text: 'after_run · report-2026-09.xlsx sent' }],
        },
        {
          at: 18.2, lane: 'orpheus', to: 'source', state: 'completed',
          caption: 'The answer and the file arrive in the original thread.',
          post: { from: 'agent', name: 'orpheus', mark: 'bot', text: 'September revenue: 4.82M ₽. Vershinina leads with 1.31M ₽. The report is attached.', file: 'report-2026-09.xlsx' },
        },
      ],
    },
    {
      id: 'incident',
      tab: 'Error investigation',
      source: 'Telegram',
      place: 'Telegram · Private chat with the bot',
      access: 'Speech recognition, log-reading tool and documentation',
      template: 'oncall',
      length: 20,
      pace: 9,
      beats: [
        {
          at: 0.6, lane: 'source',
          caption: 'The on-call engineer is on the road and dictates the task to the bot.',
          post: { from: 'person', name: 'Daniel Okafor', voice: '0:09', text: 'After the release customers get error 502 in orders. Find the cause.' },
        },
        {
          at: 2.2, lane: 'source', to: 'orpheus', state: 'accepted',
          caption: 'The Telegram connector transcribes the message and passes the text of the task.',
        },
        {
          at: 3.8, lane: 'orpheus', to: 'sandbox', state: 'starting',
          caption: 'Orpheus creates a sandbox with access to logs.',
          lines: [{ kind: 'hook', text: 'sandbox ready · template oncall' }],
        },
        {
          at: 5.4, lane: 'sandbox', to: 'model', state: 'running',
          caption: 'The agent starts with the gateway logs.',
          lines: [{ kind: 'agent', text: 'Checking gateway logs for the last hour.' }],
        },
        {
          at: 7, lane: 'sandbox', to: 'systems',
          caption: 'It queries the logs through a CLI.',
          lines: [
            { kind: 'command', text: 'logs query \'status:502 path:/api/orders\' --since 1h' },
            { kind: 'output', text: '1,942 records\nupstream orders-api: connect timeout' },
          ],
        },
        {
          at: 9.6, lane: 'source', to: 'sandbox',
          caption: 'The colleague adds a clarification. The running agent receives it at once.',
          post: { from: 'person', name: 'Daniel Okafor', mark: 'clarification', text: 'Only customers in the ru region are affected.' },
          lines: [{ kind: 'agent', text: 'Clarification received. Narrowing the search to the ru region.' }],
        },
        {
          at: 12, lane: 'sandbox', to: 'systems',
          caption: 'It finds the node that returns the errors.',
          lines: [
            { kind: 'command', text: 'logs query \'status:502 region:ru\' --since 1h --group upstream' },
            { kind: 'output', text: 'orders-api-ru-2 · 97% of errors' },
          ],
        },
        {
          at: 14.4, lane: 'sandbox', to: 'systems',
          caption: 'It checks the finding against the runbook.',
          lines: [
            { kind: 'command', text: 'rg -n "orders-api-ru" runbooks/' },
            { kind: 'output', text: 'runbooks/orders.md:42: connection pool 50 → 20, release 4.18' },
          ],
        },
        {
          at: 16.4, lane: 'sandbox', to: 'orpheus', state: 'finalizing',
          caption: 'The agent is done. Orpheus finishes the run and keeps its history.',
        },
        {
          at: 18.2, lane: 'orpheus', to: 'source', state: 'completed',
          caption: 'The answer with the cause and next actions arrives in the chat.',
          post: { from: 'agent', name: 'orpheus', mark: 'bot', text: 'Cause: release 4.18 reduced the orders-api-ru-2 connection pool from 50 to 20. The node hits the limit and times out.\nNext: restore the value of 50 or take the node out of rotation.' },
        },
      ],
    },
    {
      id: 'test',
      tab: 'Flaky test fix',
      source: 'Mattermost',
      place: 'Mattermost · Flaky tests',
      access: 'Git, repository access and a merge rule',
      template: 'backend',
      length: 20,
      pace: 90,
      beats: [
        {
          at: 0.6, lane: 'source',
          caption: 'A test failed and passed on retry. CI reports it to the channel.',
          post: { from: 'person', name: 'CI', mark: 'bot', text: 'test_export_orders failed and passed on retry. The code did not change.' },
        },
        {
          at: 2.2, lane: 'source', to: 'orpheus', state: 'accepted',
          caption: 'The connector creates a session from the bot post. No mention is needed.',
        },
        {
          at: 3.8, lane: 'orpheus', to: 'sandbox', state: 'starting',
          caption: 'Orpheus creates a sandbox with Git and the project environment.',
          lines: [{ kind: 'hook', text: 'sandbox ready · template backend' }],
        },
        {
          at: 5.4, lane: 'sandbox', to: 'model', state: 'running',
          caption: 'The agent starts by reproducing the failure.',
          lines: [{ kind: 'agent', text: 'Cloning the repository and running the test 50 times.' }],
        },
        {
          at: 7, lane: 'sandbox',
          caption: 'The failure comes back: three runs out of fifty.',
          lines: [
            { kind: 'command', text: 'pytest tests/orders/test_export.py --count 50 -q' },
            { kind: 'output', text: '3 failed, 47 passed' },
          ],
        },
        {
          at: 9, lane: 'sandbox',
          caption: 'The test itself is the cause. It waits exactly one second for the export.',
          lines: [
            { kind: 'command', text: 'rg -n "sleep" tests/orders/' },
            { kind: 'output', text: 'test_export.py:31:    time.sleep(1)' },
          ],
        },
        {
          at: 11, lane: 'sandbox',
          caption: 'The agent waits for the finished file instead of a pause and repeats the runs.',
          lines: [
            { kind: 'command', text: 'pytest tests/orders/test_export.py --count 50 -q' },
            { kind: 'output', text: '50 passed' },
          ],
        },
        {
          at: 12.8, lane: 'sandbox', to: 'systems',
          caption: 'It opens a merge request and asks for a review.',
          lines: [
            { kind: 'command', text: 'glab mr create --fill --yes' },
            { kind: 'output', text: '!518 · fix/export-test' },
          ],
        },
        {
          at: 14.8, lane: 'sandbox', to: 'systems',
          caption: 'CI and the review pass. The agent merges the fix, as the team allowed for such tests in advance.',
          lines: [
            { kind: 'agent', text: 'CI passed, no findings. The rule allows the merge.' },
            { kind: 'command', text: 'glab mr merge 518 --yes' },
          ],
        },
        {
          at: 16.4, lane: 'sandbox', to: 'orpheus', state: 'finalizing',
          caption: 'The agent is done. The sandbox pauses until the next request in the thread.',
        },
        {
          at: 18.4, lane: 'orpheus', to: 'source', state: 'completed',
          caption: 'The summary arrives in the thread.',
          post: { from: 'agent', name: 'orpheus', mark: 'bot', text: 'The test gave the export one second, and under load it takes longer. Now it waits for the finished file. The fix is merged in !518, 50 runs of 50 passed.' },
        },
      ],
    },
    {
      id: 'review',
      tab: 'Merge request review',
      source: 'GitLab',
      place: 'GitLab · merge request !517',
      access: 'GitLab connector and read access to the repository',
      template: 'gitlab-review',
      length: 20,
      pace: 12,
      beats: [
        {
          at: 0.6, lane: 'source',
          caption: 'A developer opens a merge request and assigns the bot as a reviewer.',
          post: { from: 'person', name: 'Lena Fischer', mark: 'MR author', text: 'Export orders to CSV. A new /api/orders/export endpoint and a button in the order list.' },
        },
        {
          at: 2.4, lane: 'source', to: 'orpheus', state: 'accepted',
          caption: 'The connector sees the assignment on its next poll of GitLab and creates a session.',
          post: { from: 'service', name: 'Connector', text: 'POST /api/v1/sessions · 202 Accepted' },
        },
        {
          at: 4.2, lane: 'orpheus', to: 'sandbox', state: 'starting',
          caption: 'Orpheus creates a sandbox from a template with Git and glab.',
          lines: [{ kind: 'hook', text: 'sandbox ready · template gitlab-review' }],
        },
        {
          at: 5.8, lane: 'sandbox', to: 'systems',
          caption: 'The before_run hook clones the repository over HTTPS and pins the MR revision.',
          lines: [{ kind: 'hook', text: 'before_run · shop/backend · !517 · 3 files' }],
        },
        {
          at: 7.4, lane: 'sandbox', to: 'model', state: 'running',
          caption: 'The agent receives the MR context and the review rules of the project.',
          lines: [{ kind: 'agent', text: 'Reading the changes and the project rules. Starting with access control.' }],
        },
        {
          at: 9.2, lane: 'sandbox',
          caption: 'It inspects the changes.',
          lines: [
            { kind: 'command', text: 'git diff origin/main...HEAD -- src/orders/export.py' },
            { kind: 'output', text: '+@router.get("/api/orders/export")\n+def export_orders(user):\n+    return csv(Order.for_account(user.account))' },
          ],
        },
        {
          at: 11.4, lane: 'sandbox',
          caption: 'It compares with a similar place in the code.',
          lines: [
            { kind: 'command', text: 'rg -n "reports.export" src/' },
            { kind: 'output', text: 'src/reports/export.py:31: @require_permission("reports.export")' },
          ],
        },
        {
          at: 13.4, lane: 'sandbox', to: 'model',
          caption: 'It verifies the finding with tests and records it as confirmed.',
          lines: [
            { kind: 'command', text: 'pytest tests/orders -q -k export' },
            { kind: 'output', text: '12 passed in 2.4s' },
            { kind: 'agent', text: 'Tests pass, but neither the code nor the tests check the export permission. Recording the finding.' },
          ],
        },
        {
          at: 15.8, lane: 'sandbox', to: 'source', state: 'finalizing',
          caption: 'The after_run hook hands the confirmed findings to the connector. It publishes them as MR discussions.',
          lines: [{ kind: 'hook', text: 'after_run · 1 confirmed finding' }],
          post: { from: 'agent', name: 'orpheus', mark: 'discussion on a line', text: 'src/orders/export.py:14. The export endpoint does not check the “Export reports” permission, unlike src/reports/export.py:31. Any customer employee could download all orders.\nAdd @require_permission("reports.export") and a test for the refusal.' },
        },
        {
          at: 18.2, lane: 'orpheus', to: 'source', state: 'completed',
          caption: 'The completion note appears in the MR. The bot removes itself from the reviewers. The decision stays with people.',
          post: { from: 'agent', name: 'orpheus', mark: 'completion note', text: '✅ Review completed. Confirmed findings: 1.' },
        },
      ],
    },
    {
      id: 'schedule',
      tab: 'Scheduled summary',
      source: 'Space',
      place: 'Space · Support ticket summary',
      access: 'Orpheus Space and helpdesk API',
      template: 'support',
      length: 20,
      pace: 6,
      beats: [
        {
          at: 0.6, lane: 'source',
          caption: 'The scheduled time arrives: weekdays at 10:00.',
          post: { from: 'service', name: 'Schedule', text: 'Thursday, 10:00' },
        },
        {
          at: 2.4, lane: 'source', to: 'orpheus', state: 'accepted',
          caption: 'Space submits the schedule prompt to Orpheus.',
        },
        {
          at: 4.2, lane: 'orpheus', to: 'sandbox', state: 'starting',
          caption: 'Orpheus creates a sandbox from a template with company tools.',
          lines: [{ kind: 'hook', text: 'sandbox ready · template support' }],
        },
        {
          at: 6, lane: 'sandbox', to: 'model', state: 'running',
          caption: 'The agent receives the prompt and the scheduled time.',
          lines: [{ kind: 'agent', text: 'Collecting open tickets for Thursday morning.' }],
        },
        {
          at: 7.8, lane: 'sandbox', to: 'systems',
          caption: 'It requests open tickets through the helpdesk CLI.',
          lines: [
            { kind: 'command', text: 'helpdesk tickets list --status open' },
            { kind: 'output', text: '14 tickets · 5 new in the last day' },
          ],
        },
        {
          at: 10.4, lane: 'sandbox', to: 'systems',
          caption: 'It finds tickets that have waited over a day for a reply.',
          lines: [
            { kind: 'command', text: 'helpdesk tickets list --status open --waiting 24h' },
            { kind: 'output', text: '4788 · 4802 · 4815' },
          ],
        },
        {
          at: 13, lane: 'sandbox', to: 'model',
          caption: 'It prepares a short summary.',
          lines: [{ kind: 'agent', text: 'Summary ready: 14 open, three waiting over a day.' }],
        },
        {
          at: 15.4, lane: 'sandbox', to: 'orpheus', state: 'finalizing',
          caption: 'The agent is done. Orpheus finishes the run and keeps the final answer.',
        },
        {
          at: 17.6, lane: 'orpheus', to: 'source', state: 'completed',
          caption: 'The summary appears in the schedule history. Tomorrow the agent prepares a new one.',
          post: { from: 'agent', name: 'Orpheus', mark: 'run result', text: '14 open tickets, 5 new in the last day.\nWaiting over a day for a reply: 4788, 4802, 4815.' },
        },
      ],
    },
  ],
}

export const flowCopy = { ru, en }
