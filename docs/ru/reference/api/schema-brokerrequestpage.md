# BrokerRequestPage



**Тип:** object

| Поле | Обязательное | Тип | Описание и ограничения |
| --- | --- | --- | --- |
| `items` | Да | array&lt;[BrokerRequest](schema-brokerrequest.md)&gt; |   |
| `next_cursor` | Да | string / null |   |

## JSON Schema

```json
{
  "type": "object",
  "required": [
    "items",
    "next_cursor"
  ],
  "properties": {
    "items": {
      "type": "array",
      "items": {
        "$ref": "#/components/schemas/BrokerRequest"
      }
    },
    "next_cursor": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ]
    }
  }
}
```

[Все схемы](schemas.md) · [HTTP API](index.md)
