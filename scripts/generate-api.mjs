import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { parse } from 'yaml'

const check = process.argv.includes('--check')
const lock = JSON.parse(readFileSync('api/upstream.json', 'utf8'))
const contracts = [
  { file: 'openapi.yaml', checksum: 'openapi_sha256', directory: 'api', translations: 'translations.ru.json' },
  { file: 'space.openapi.yaml', checksum: 'space_openapi_sha256', directory: 'space-api', translations: 'space.translations.ru.json' },
]
const names = {
  list_broker_requests: 'Запросы через брокер за один запуск',
  create_profile: 'Создание профиля', get_profile: 'Получение профиля', update_profile: 'Изменение профиля', delete_profile: 'Удаление профиля',
  get_llm_accounts: 'Каталог LLM-аккаунтов', create_llm_account: 'Создание LLM-аккаунта', get_llm_account: 'Получение LLM-аккаунта', update_llm_account: 'Изменение LLM-аккаунта', delete_llm_account: 'Удаление LLM-аккаунта',
  get_credential_stores: 'Хранилища авторизации', replace_api_key: 'Замена API-ключа аккаунта', get_auth_file: 'Файл авторизации аккаунта', replace_auth_file: 'Замена файла авторизации аккаунта',
  create_service: 'Создание сервиса', get_service: 'Получение сервиса', update_service: 'Изменение сервиса', delete_service: 'Удаление сервиса',
  get_services: 'Каталог сервисов', get_profiles: 'Каталог профилей', get_templates: 'Каталог шаблонов',
  create_template: 'Регистрация шаблона', get_template: 'Получение шаблона',
  update_template: 'Изменение шаблона', delete_template: 'Удаление шаблона',
  get_account_limits: 'Лимиты аккаунтов', get_analytics_overview: 'Обзор аналитики',
  auth_session: 'Браузерная сессия', browser_login: 'Вход через SSO', browser_callback: 'Ответ SAML',
  browser_logout: 'Выход', saml_metadata: 'Метаданные SAML', list_all_runs: 'Все запуски',
  list_sessions: 'Список сессий', create_session: 'Создание сессии', get_session: 'Получение сессии',
  get_events: 'События сессии', stream_events: 'Поток событий SSE', get_history: 'История сессии',
  list_runs: 'Запуски сессии', create_run: 'Новый запуск', get_run: 'Получение запуска',
  cancel_run: 'Отмена запуска', send_message: 'Уточнение работающему агенту'
}
const esc = value => String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('|', '&#124;').replaceAll('\n', ' ')
const slug = id => id.replace(/([a-z0-9])([A-Z])/g, '$1-$2').replaceAll('_', '-').toLowerCase()
const refLink = ref => { const name = ref.split('/').at(-1); return `[${name}](schema-${name.toLowerCase()}.md)` }
function type(s = {}) {
  if (s.nullable) return `${type({ ...s, nullable: false })} / null`
  if (s.$ref) return refLink(s.$ref)
  if (s.allOf) return s.allOf.map(type).join(' + ')
  if (s.anyOf || s.oneOf) return (s.anyOf || s.oneOf).map(type).join(' / ')
  if (s.type === 'array') return `array&lt;${type(s.items)}&gt;`
  return esc(Array.isArray(s.type) ? s.type.join(' / ') : s.type || 'any')
}
function detail(s = {}) {
  const fields = ['enum', 'const', 'default', 'format', 'minimum', 'maximum', 'exclusiveMinimum', 'exclusiveMaximum', 'minLength', 'maxLength', 'minItems', 'maxItems', 'uniqueItems', 'pattern', 'additionalProperties']
  const constraints = fields.filter(k => k in s).map(k => `${k}: <code>${esc(JSON.stringify(s[k]))}</code>`)
  if (s.items?.pattern) constraints.push(`items.pattern: <code>${esc(s.items.pattern)}</code>`)
  return constraints.join('<br>')
}
const generated = new Map()
for (const contract of contracts) {
  const space = contract.directory === 'space-api'
  const raw = readFileSync(`api/${contract.file}`, 'utf8')
  if (createHash('sha256').update(raw).digest('hex') !== lock[contract.checksum]) throw Error(`OpenAPI checksum mismatch: ${contract.file}`)
  const spec = parse(raw)
  const translations = JSON.parse(readFileSync(`api/${contract.translations}`, 'utf8'))
  const resolve = value => value.$ref ? value.$ref.slice(2).split('/').reduce((node, key) => node[key], spec) : value
  for (const lang of ['ru', 'en']) {
    const ru = lang === 'ru'
    const base = `docs/${lang}/reference/${contract.directory}/`
    const describe = text => {
      if (!text) return ''
      if (ru) {
        if (!translations[text]) throw Error(`Missing Russian API translation: ${text}`)
        return esc(translations[text])
      }
      if (text === 'Reserved for future use; never called, including before automatic sandbox deletion.') return 'Accepted by the API but never executed, including before automatic sandbox deletion. Do not use for cleanup.'
      return esc(text.trimEnd())
    }
    const product = space ? 'Orpheus Space' : 'Orpheus'
    const intro = ru ? `Справочник построен из OpenAPI ${product}. Описания переведены на русский. Схемы приведены в формате OpenAPI ${spec.openapi}.` : `Generated from the ${product} OpenAPI contract. Usage guidance is provided in the integration guides.`
    const links = space
      ? (ru ? '[Правила API](conventions.md) · [Задания](../../space/schedules.md) · [Схемы данных](schemas.md)' : '[API conventions](conventions.md) · [Schedules](../../space/schedules.md) · [Data schemas](schemas.md)')
      : (ru ? '[Авторизация, ошибки и повторы](conventions.md) · [Пример интеграции](../../integrations/custom/first-session.md) · [Схемы данных](schemas.md)' : '[Authentication, errors and retries](conventions.md) · [Integration example](../../integrations/custom/first-session.md) · [Data schemas](schemas.md)')
    const index = [`# ${space ? 'Space HTTP API' : 'HTTP API'}`, '', intro, '', links, '', `[OpenAPI YAML](/${contract.file})`, '', `| ${ru ? 'Метод | Адрес | Операция' : 'Method | Path | Operation'} |`, '| --- | --- | --- |']
    for (const [path, item] of Object.entries(spec.paths)) for (const [method, op] of Object.entries(item)) {
      if (!op.operationId) continue
      const title = ru ? (space ? translations[op.summary] : names[op.operationId]) : op.summary
      if (!title) throw Error(`Missing operation title: ${op.operationId}`)
      const file = `${slug(op.operationId)}.md`
      index.push(`| \`${method.toUpperCase()}\` | \`${path}\` | [${title}](${file}) |`)
      const lines = [`# ${title}`, '', '```http', `${method.toUpperCase()} ${path}`, '```', '', describe(op.description || op.summary), '', `**operationId:** \`${op.operationId}\``, '', `## ${ru ? 'Авторизация' : 'Authentication'}`, '']
      const security = op.security ?? spec.security ?? []
      lines.push(security.length ? security.map(s => Object.keys(s).join(' + ') || (ru ? 'Без авторизации в режиме anonymous' : 'Public in anonymous mode')).join(' / ') : (ru ? 'Без авторизации API-ключом.' : 'No API key required.'))
      lines.push('', space ? (ru ? 'Условия доступа, браузерной записи и SAML callback: [авторизация Space](../../space/access.md).' : 'See [Space authentication](../../space/access.md) for access, browser writes and SAML callback rules.') : ru ? 'Условия браузерного доступа: [авторизация](../../operations/sso.md). Изменяющие данные запросы к сессиям требуют Bearer-ключ.' : 'See [browser access](../../operations/sso.md). Session mutations require a Bearer key.', '')
      if (!space && ['create_service', 'update_service'].includes(op.operationId)) {
        lines.push(ru ? '[Пример назначения полей и секретов](../../configuration/secrets.md#credential-fields)' : '[Credential fields and secret values](../../configuration/secrets.md#credential-fields)', '')
      }
      const params = [...(item.parameters || []), ...(op.parameters || [])].map(resolve)
      if (params.length) {
        lines.push(`## ${ru ? 'Параметры' : 'Parameters'}`, '', `| ${ru ? 'Имя | Где | Обязательный | Тип | Описание и ограничения' : 'Name | In | Required | Type | Description and constraints'} |`, '| --- | --- | --- | --- | --- |')
        for (const p of params) lines.push(`| \`${p.name}\` | ${p.in} | ${p.required ? (ru ? 'Да' : 'Yes') : (ru ? 'Нет' : 'No')} | ${type(p.schema)} | ${describe(p.description || p.schema?.description)} ${detail(p.schema)} |`)
        lines.push('')
      }
      if (op.operationId === 'list_sessions') {
        lines.push(ru ? '## Как сократить ответ' : '## Request a smaller response', '',
          '```http', 'GET /api/v1/sessions?activity=inactive&exclude=configuration.agent.instructions,configuration.hooks,final_message', '```', '',
          ru
            ? 'В этом списке прошедших сессий нет инструкций агента, хуков и итоговых сообщений. Если [`next_cursor`](schema-sessionpage.md) не равен `null`, передайте его как `cursor` в следующем запросе. Сохраните фильтры (здесь `activity=inactive`) и сортировку. Повторите `exclude` для того же набора полей или измените его.'
            : 'This list of past sessions omits agent instructions, hooks and final messages. If [`next_cursor`](schema-sessionpage.md) is not `null`, pass its value as `cursor` in the next request. Keep the original filters (here, `activity=inactive`) and sort order. Repeat `exclude` for the same fields or change it to select different fields.', '',
          ru
            ? 'Если исключить [`final_message`](schema-sessionlistitem.md), ключа в ответе не будет. Если ключ оставили и у последнего запуска нет итогового сообщения, API вернёт `"final_message": null`. [Запрос одной сессии](get-session.md) всегда возвращает все поля.'
            : 'Excluding [`final_message`](schema-sessionlistitem.md) removes the key. If you keep it and the latest run has no final message, the API returns `"final_message": null`. [Get a single session](get-session.md) to read all fields.', '',
          ru
            ? 'Передайте `exclude` один раз. Пустое значение, неизвестное имя, повтор поля или параметра вернут `422 validation_error`.'
            : 'Send `exclude` once. An empty value, an unknown field, a duplicate field or a repeated parameter returns `422 validation_error`.', '')
      }
      if (op.operationId === 'list_broker_requests') {
        lines.push(ru
          ? 'Для следующей страницы передайте `next_cursor` из ответа как `cursor`. Значение `null` означает конец списка. При смене сессии, запуска, порядка или фильтров начните без курсора, иначе API вернёт `400 invalid_cursor`.'
          : 'Pass the previous response’s `next_cursor` as `cursor` until `next_cursor` is `null`. If you change the session, run, order or filters, start without a cursor to avoid `400 invalid_cursor`.', '')
      }
      if (op.requestBody) {
        lines.push(`## ${ru ? 'Тело запроса' : 'Request body'}`, '')
        for (const [mime, body] of Object.entries(op.requestBody.content)) lines.push(`\`${mime}\`: ${type(body.schema)}`, '', '```json', JSON.stringify(body.schema, null, 2), '```', '')
      }
      lines.push(`## ${ru ? 'Ответы' : 'Responses'}`, '', `| ${ru ? 'Код | Описание | Содержимое' : 'Code | Description | Content'} |`, '| --- | --- | --- |')
      for (const [code, response] of Object.entries(op.responses).map(([code, response]) => [code, resolve(response)])) {
        const content = Object.entries(response.content || {}).map(([mime, body]) => `\`${mime}\`: ${type(body.schema)}`).join('<br>')
        lines.push(`| ${code} | ${describe(response.description)} | ${content} |`)
      }
      for (const [code, response] of Object.entries(op.responses).map(([code, response]) => [code, resolve(response)])) if (response.headers) {
        lines.push('', `### ${ru ? 'Заголовки ответа' : 'Response headers'} ${code}`, '')
        for (const [name,h] of Object.entries(response.headers)) lines.push(`- \`${name}\`: ${describe(h.description)} ${type(h.schema)}`)
      }
      lines.push('', '[HTTP API](index.md)')
      generated.set(base + file, lines.join('\n') + '\n')
    }
    generated.set(base + 'index.md', index.join('\n') + '\n')
    const schemaIndex = [`# ${ru ? 'Схемы данных' : 'Data schemas'}`, '', intro, '']
    for (const [name,s] of Object.entries(spec.components.schemas)) {
      schemaIndex.push(`- [${name}](schema-${name.toLowerCase()}.md)`)
      const schemas = [`# ${name}`, '', describe(s.description || ''), '', `**${ru ? 'Тип' : 'Type'}:** ${type(s)} ${detail(s)}`.trimEnd(), '']
      const parts = [s, ...(s.allOf || []).map(resolve)]
      const properties = Object.assign({}, ...parts.map(part => part.properties))
      const required = new Set(parts.flatMap(part => part.required || []))
      if (Object.keys(properties).length) {
        schemas.push(`| ${ru ? 'Поле | Обязательное | Тип | Описание и ограничения' : 'Field | Required | Type | Description and constraints'} |`, '| --- | --- | --- | --- |')
        for (const [field,p] of Object.entries(properties)) schemas.push(`| \`${field}\` | ${required.has(field) ? (ru ? 'Да' : 'Yes') : (ru ? 'Нет' : 'No')} | ${type(p)} | ${describe(p.description)} ${detail(p)} |`)
        schemas.push('')
      }
      schemas.push(spec.openapi.startsWith('3.0.') ? `## ${ru ? 'Схема OpenAPI' : 'OpenAPI schema'} ${spec.openapi} {#json-schema}` : '## JSON Schema', '', '```json', JSON.stringify(s, null, 2), '```', '', `[${ru ? 'Все схемы' : 'All schemas'}](schemas.md) · [HTTP API](index.md)`)
      generated.set(base + `schema-${name.toLowerCase()}.md`, schemas.join('\n') + '\n')
    }
    generated.set(base + 'schemas.md', schemaIndex.join('\n') + '\n')
  }
  generated.set(`docs/public/${contract.file}`, raw)
}
let failures = 0
for (const [path, text] of generated) {
  if (check) {
    let actual = ''; try { actual = readFileSync(path, 'utf8') } catch {}
    if (actual !== text) { console.error(`Stale or missing: ${path}`); failures++ }
  } else { mkdirSync(path.slice(0, path.lastIndexOf('/')), {recursive: true}); writeFileSync(path, text) }
}
for (const contract of contracts) for (const lang of ['ru','en']) {
  const dir = `docs/${lang}/reference/${contract.directory}/`
  for (const file of readdirSync(dir)) {
    if (file === 'conventions.md' || generated.has(dir+file)) continue
    if (check) { console.error(`Obsolete generated page: ${dir+file}`); failures++ }
    else rmSync(dir+file)
  }
}
if (failures) process.exitCode = 1
else console.log(`${check ? 'Checked' : 'Generated'} ${generated.size} API artifacts.`)
