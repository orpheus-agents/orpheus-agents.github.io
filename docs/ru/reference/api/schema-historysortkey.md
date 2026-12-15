# HistorySortKey

Ключ побайтовой сортировки по возрастанию внутри сессии. Сравнивайте ключи как строки ASCII. Для одной версии объекта страницы и события истории содержат один и тот же ключ. Уточнение позиции может изменить ключ.

**Тип:** string

## JSON Schema

```json
{
  "type": "string",
  "description": "Ascending bytewise sort key within a session. Compare keys as opaque ASCII strings. History pages and history update events expose the key for the same object version. A position correction can change its key."
}
```

[Все схемы](schemas.md) · [HTTP API](index.md)
