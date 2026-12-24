# CLI и навык агента

CLI позволяет управлять заданиями через API Space. Навык `orpheus-space` объясняет агенту, как определить автора запроса, выбрать его задания и уточнить расписание.

## Установка

Пример установки в Linux-песочнице Codex. Для arm64 замените `arch=amd64` на `arch=arm64`. Для другого агента выберите его каталог навыков. Команды скачивают CLI и навык из одного [релиза Space](https://github.com/orpheus-agents/orpheus-space/releases), проверяют SHA256 и сохраняют папку `references/`.

```sh
set -eu
version=v0.17.1
arch=amd64
release="https://github.com/orpheus-agents/orpheus-space/releases/download/$version"
for file in "orpheus-space_${version}_linux_${arch}.tar.gz" "orpheus-space_${version}_skill.tar.gz" checksums.txt; do
  curl -fsSLO "$release/$file"
done
sha256sum --check --ignore-missing checksums.txt
mkdir -p "$HOME/.local/bin" "$HOME/.agents/skills"
tar -xzf "orpheus-space_${version}_linux_${arch}.tar.gz" -C "$HOME/.local/bin"
tar -xzf "orpheus-space_${version}_skill.tar.gz" -C "$HOME/.agents/skills"
export PATH="$HOME/.local/bin:$PATH"
orpheus-space --version
```

Добавьте их в [шаблон песочницы](../configuration/templates.md), чтобы они были доступны в новых сессиях. При прямой передаче агент получает такие [переменные CLI](../reference/space.md#cli).

```dotenv
ORPHEUS_SPACE_HOST=https://space.example.com
ORPHEUS_SPACE_API_KEY=<space-api-key>
```

В [настройках сервиса](../configuration/secrets.md#services) выберите **Напрямую** и укажите адрес Space без `/api/v1`. Свяжите `ORPHEUS_SPACE_HOST` с адресом сервиса. В разделе **Учётные данные** укажите имя ENV `ORPHEUS_SPACE_API_KEY` и один из [`PUBLIC_API_KEYS`](../reference/space.md#access) Space.

Если [брокер настроен](../configuration/secrets.md#broker), можно выбрать **Брокер** и авторизацию **Bearer**. CLI получит адрес брокера и токен сессии. Выберите сервис, если агенту нужны права ключа на работу с заданиями.

## Проверка

```sh
orpheus-space services --json
orpheus-space profiles --json
orpheus-space templates --json
orpheus-space schedule list --owner-email alice@example.com --json
```

Навык определяет автора просьбы по подтверждённым метаданным коннектора и работает только с его заданиями. Без подтверждённого email он не должен угадывать владельца. Это инструкции агенту, а не ограничения общего API. [Команды, повторы и правила выбора заданий](../reference/space-cli.md).

В запуске по расписанию Space передаёт личность владельца только для управления исходным заданием. [Автор запуска по расписанию](../reference/space-cli.md#scheduled-identity). У общих заданий нет личности владельца для этого сценария навыка.
