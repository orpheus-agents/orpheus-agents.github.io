# Данные и резервное копирование

Резервируйте базу данных и конфигурацию. Файлы песочниц и исходные данные корпоративных систем находятся вне PostgreSQL Orpheus.

| Что сохранить | Зачем |
| --- | --- |
| PostgreSQL | Сессии, запуски, сообщения, профили, аккаунты, настройки сервисов и зашифрованные секреты |
| [`ENV_ENCRYPTION_KEY`](../reference/environment.md#env-env-encryption-key) | Расшифровка сохранённых переменных, API-ключей моделей и секретов direct |
| [`BROKER_ENCRYPTION_KEY`](../reference/environment.md#env-broker-encryption-key) | Расшифровка секретов сервисов broker |
| [`orpheus.toml`](../configuration/profiles.md) и [workflows Mattermost](../integrations/mattermost/workflow.md) | Воспроизведение настроек |
| Отдельная база [Telegram](../integrations/telegram/operations.md), настройки и workflow | Восстановление диалогов, очереди и маршрутов |
| Настройки коннекторов и workflows [GitLab](../integrations/gitlab/workflows.md) и [GitHub](../reference/github-review.md) | Восстановление подключений и правил ревью |
| Секреты и файлы SAML | Подключение сервисов и вход пользователей |
| S3 credentials store | Файлы авторизации аккаунтов |

При использовании [Space](../space/operations.md) резервируйте и его отдельную БД: там хранятся задания, история срабатываний и браузерные сессии. Полные ответы агентов остаются в БД Orpheus.

## Копия PostgreSQL

Из каталога Compose-комплекта:

```sh
docker compose exec -T db pg_dump -U orpheus -d orpheus -Fc > orpheus.dump
```

Храните копию в защищённом хранилище отдельно от сервера. Проверьте восстановление в отдельную пустую БД, а не поверх рабочей:

```sh
pg_restore --no-owner --no-acl --dbname="$RESTORE_DATABASE_URL" orpheus.dump
```

Для команды нужен PostgreSQL client. `RESTORE_DATABASE_URL` должен указывать на тестовую БД. Сохраните ключ шифрования и настройки, соответствующие копии.

Восстановленная история не восстанавливает удалённую песочницу. Не запускайте восстановленный worker параллельно с рабочим на тех же задачах. Готовые документы и комментарии должны храниться в целевой системе.

`docker compose down` сохраняет volume. `down -v` удаляет его.

## БД Space

Из каталога `examples/space`:

```sh
docker compose exec -T db pg_dump -U orpheus_space -d orpheus_space -Fc > orpheus-space.dump
```

Восстанавливайте эту копию в отдельную БД Space. Тестовый worker Space держите выключенным, чтобы восстановленные задания не отправились в рабочий Orpheus.
