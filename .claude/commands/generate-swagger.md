---
description: Налаштування Swagger (OpenAPI 3.0) документації для Express-проєкту
---

Налаштуй Swagger (OpenAPI 3.0) документацію для Express-проєкту за допомогою swagger-jsdoc і swagger-ui-express.

## Аргументи

$ARGUMENTS

Очікуваний формат: `[title] [version]`

Якщо аргументи не вказані — зчитати `name` і `version` з `package.json`.

---

## Крок 0 — Визначення структури проєкту

Перед будь-якими змінами виконай автодетекцію. Результати використовуй у всіх наступних кроках замість захардкоджених шляхів.

### 0.1 Точка входу і розташування swagger.js

```bash
find . -maxdepth 3 -name "server.js" -o -name "app.js" -o -name "index.js" \
  | grep -v node_modules | sort
```

Вибери файл, який запускає Express і монтує роути. Запам'ятай його директорію — туди ж піде `swagger.js`.

| Результат | Точка входу | swagger.js |
|---|---|---|
| `src/server.js` | `src/server.js` | `src/swagger.js` |
| `app.js` | `app.js` | `swagger.js` (корінь) |

### 0.2 Папка роутів

```bash
find . -maxdepth 4 -type d \( -name "routes" -o -name "routers" \) \
  | grep -v node_modules
```

Запам'ятай знайдений шлях (`src/routes/` або `routers/` тощо) — він іде в `apis` конфігурації swagger-jsdoc і у всі JSDoc-анотації.

### 0.3 Папка валідацій

```bash
find . -maxdepth 4 -type d \( -name "validations" -o -name "validation" \) \
  | grep -v node_modules
```

Запам'ятай знайдений шлях — звідти імпортуються схеми у `swagger.js`.

### 0.4 Бібліотека валідації

```bash
grep -r "from 'celebrate'" src/ 2>/dev/null | head -1
grep -r "require('celebrate')" src/ 2>/dev/null | head -1
```

| Результат | Бібліотека | Як передавати в j2s |
|---|---|---|
| є імпорт celebrate | `celebrate` | `schema['body']` — схеми загорнуті в `{ [Segments.BODY]: Joi.object }` |
| немає імпорту | голий `joi` | `schema` напряму — схеми є просто `Joi.object({...})` |

### 0.5 Barrel-export у валідаціях

```bash
ls <папка валідацій>/
```

Якщо є `index.js` — можна імпортувати з нього. Якщо немає — імпортувати з кожного файлу окремо.

### 0.6 Змінна SERVER_URL у .env

```bash
grep "SERVER_URL" .env .env.example 2>/dev/null
```

| Результат | Дія |
|---|---|
| `SERVER_URL` вже є | використати як є |
| немає | додати рядок `SERVER_URL=http://localhost:<PORT>` у `.env` |

### 0.7 Підсумок детекції

Перед тим як рухатись далі, виведи таблицю:

| Параметр | Значення |
|---|---|
| Точка входу | `src/server.js` (або інше) |
| swagger.js | `src/swagger.js` (або інше) |
| Папка роутів | `src/routes/` (або інше) |
| apis glob | `./src/routes/*.js` (або інше) |
| Папка валідацій | `src/validations/` (або інше) |
| Бібліотека валідації | `celebrate` / голий `joi` |
| Barrel index.js | є / немає |
| SERVER_URL | значення з `.env` |

---

## Крок 1 — Читання проєкту

Прочитай:
- `package.json` — назва і версія проєкту
- `<точка входу>` (з кроку 0) — де монтуються роутери і які шляхи
- Усі файли з `<папка роутів>` (з кроку 0) — методи, шляхи, middleware
- Усі файли з `<папка валідацій>` (з кроку 0) — схеми валідації
- Контролери і сервіси для PATCH/POST роутів без валідаційного middleware — щоб визначити поля тіла

Склади внутрішній список усіх endpoints:
```
METHOD /full/path — middlewares[] — validation schema (якщо є) — upload (якщо є)
```

**Важливо:** якщо PATCH/POST роут приймає тіло але не має `celebrate` — потрібно створити Joi-схему (крок 2б).

---

## Крок 2 — Встановлення залежностей

```bash
npm install swagger-jsdoc swagger-ui-express joi-to-swagger
```

---

## Крок 2б — Додавання відсутніх Joi-схем (якщо потрібно)

Для кожного PATCH/POST роуту без валідаційного middleware, який приймає тіло:
1. Подивись у контролер → сервіс: які поля читаються з `req.body`
2. Додай Joi-схему у відповідний файл `<папка валідацій>` (з кроку 0)
3. Якщо бібліотека — `celebrate`: загорни схему у `{ [Segments.BODY]: Joi.object({...}) }` і підключи `celebrate(schema)` на роут
4. Якщо голий `joi`: використовуй `Joi.object({...})` напряму і підключи свій validate-middleware
5. Схему буде додано в `swagger.js` на кроці 3

---

## Крок 3 — Створення конфігурації

Створи файл `<swagger.js>` (з кроку 0).

Логіка файлу:
1. Імпортуй body-схеми з `<папка валідацій>` (з кроку 0). Якщо barrel `index.js` відсутній — імпортуй з кожного файлу окремо
2. Конвертуй кожну схему в залежності від бібліотеки валідації (з кроку 0):
   - `celebrate` → `j2s(schema['body']).swagger`
   - голий `joi` → `j2s(schema).swagger`
3. Додай у `components.schemas` з зрозумілими іменами (`RegisterBody`, `UpdateUserBody` тощо)
4. Схеми для multipart/form-data сюди не додавай — вони описуються inline у JSDoc (крок 5)
5. query/params-схеми сюди не додавай — вони описуються в JSDoc через `parameters`

Шаблон (`celebrate`-варіант):
```js
import swaggerJsdoc from 'swagger-jsdoc';
import j2s from 'joi-to-swagger';
import { registerUserSchema, loginUserSchema } from '<папка валідацій>/authValidation.js';
// ... інші імпорти

const schemas = {
  RegisterBody: j2s(registerUserSchema['body']).swagger,
  LoginBody: j2s(loginUserSchema['body']).swagger,
  // ... усі JSON body схеми
};

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: '<project title>',
      version: '<version>',
      description: 'REST API documentation',
    },
    servers: [
      {
        url: process.env.SERVER_URL || 'http://localhost:3000',
        description: 'Server',
      },
    ],
    components: {
      securitySchemes: {
        cookieAuth: {
          type: 'apiKey',
          in: 'cookie',
          name: 'accessToken',
        },
      },
      schemas,
    },
  },
  apis: ['<apis glob>'],   // ← з кроку 0
};

export const swaggerSpec = swaggerJsdoc(options);
```

---

## Крок 4 — Монтування в точці входу

Відкрий `<точка входу>` (з кроку 0). Переконайся що `import 'dotenv/config'` стоїть **першим** рядком файлу — `swaggerSpec` ініціалізується на рівні модуля і зчитує `process.env.SERVER_URL` під час завантаження, тому dotenv має відпрацювати раніше.

Додай імпорти swagger після dotenv:
```js
import 'dotenv/config';

// ... інші імпорти
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './<swagger.js відносно точки входу>';
```

Додай маршрут перед роутами API:
```js
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
```

---

## Крок 5 — Генерація JSDoc-анотацій у роутерах

Для кожного роутера в `<папка роутів>` (з кроку 0) додай `@swagger` JSDoc-коментарі перед визначенням роутів.

### JSON body (application/json)

Використовуй `$ref` на компонент зі `swagger.js`:

```js
/**
 * @swagger
 * /api/<prefix>/<route>:
 *   <method>:
 *     tags: [<Tag>]
 *     summary: <коротко що робить>
 *     security:              ← тільки якщо є middleware authenticate
 *       - cookieAuth: []
 *     requestBody:           ← тільки для POST/PATCH з тілом запиту
 *       required: true
 *       content:
 *         application/json:      ← або multipart/form-data якщо є upload middleware
 *           schema:
 *             $ref: '#/components/schemas/<SchemaName>'
 *     parameters:            ← тільки якщо є query/path-params
 *       - in: query
 *         name: <param>
 *         schema:
 *           type: string
 *           enum: [value1, value2]   ← якщо є .valid() у Joi
 *         description: <опис>
 *     responses:
 *       <2xx>:
 *         description: <опис успіху>
 *       400:
 *         description: Validation error   ← якщо є celebrate зі BODY або QUERY
 *       401:
 *         description: Unauthorized       ← якщо є authenticate
 */
```

### multipart/form-data (з upload middleware)

**Не використовуй `$ref`** — описуй поля inline з явними правилами валідації і `description` для кожного поля:

```js
/**
 * @swagger
 * /api/<prefix>:
 *   post:
 *     tags: [<Tag>]
 *     summary: <коротко що робить>
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [field1, field2]   ← тільки обов'язкові поля
 *             properties:
 *               field1:
 *                 type: string
 *                 minLength: 3
 *                 maxLength: 96
 *                 description: <Назва поля>. Min length — 3, max length — 96. Обов'язкове.
 *               field2:
 *                 type: string
 *                 maxLength: 64
 *                 description: <Назва поля>. Max length — 64. Обов'язкове.
 *               photo:
 *                 type: string
 *                 format: binary
 *                 description: Фото. Необов'язкове.
 *     responses:
 *       201:
 *         description: Створено
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
```

Для PATCH (всі поля необов'язкові) — прибери `required: [...]` і в `description` пиши «Необов'язкове».

### Cookies у відповіді (Set-Cookie)

Для endpoints, які встановлюють cookies (`login`, `register`, `refresh`), — документуй заголовок `Set-Cookie` через `headers` у відповідному `response`:

```js
/**
 *     responses:
 *       200:
 *         description: Login successful
 *         headers:
 *           Set-Cookie:
 *             schema:
 *               type: string
 *               example: "accessToken=eyJ...; HttpOnly; Path=/"
 *             description: Встановлює accessToken і sessionId у cookies
 *       400:
 *         description: Validation error   ← якщо є celebrate зі BODY або QUERY
 *       401:
 *         description: Unauthorized       ← якщо є authenticate
 */
```

> OpenAPI 3.0 не підтримує кілька окремих `Set-Cookie` заголовків — описуй усі встановлювані cookies в одному `description`.

### Правила для всіх типів

- `tags` — одна група на домен: Auth, Users, Locations, Categories, Feedbacks тощо
- `celebrate(schema)` у роуті → `400: Validation error`
- `celebrate(schema)` зі схемою `[Segments.QUERY]` → додати `parameters` з `in: query`; enum значення беруться з `.valid()` у Joi
- `authenticate` у роуті → `security: [{ cookieAuth: [] }]` + `401: Unauthorized`
- `authenticate` може бути застосований через `router.use(authenticate)` на рівні роутера — перевіряй не лише рядок роуту, але й верхню частину файлу
- `res.cookie(...)` у контролері → додати `headers.Set-Cookie` до відповідного response з описом встановлюваних cookies
- GET/DELETE без тіла → пропустити `requestBody`
- Відсутність query/path params → пропустити `parameters`

---

## Крок 6 — Перевірка

```bash
node -e "import('./<swagger.js>').then(m => {
  console.log('Paths:', Object.keys(m.swaggerSpec.paths).join(', '));
  console.log('Schemas:', Object.keys(m.swaggerSpec.components.schemas).join(', '));
})"
```

Переконайся що кількість paths і schemas відповідає очікуваному.

Потім:
```bash
npm run dev
```

Перевір у консолі — swagger-jsdoc виводить YAML-помилки при некоректних анотаціях.

Відкрий `http://localhost:<PORT>/api-docs` і перевір:
1. Усі endpoint-групи відображаються
2. Protected routes мають замок (🔒)
3. requestBody показує коректні поля зі схеми Joi

---

## Крок 7 — Результат

Виведи в чат:
1. Список усіх endpoints з групами та статусом (protected / public)
2. Список доданих компонентів schemas
3. URL документації (`http://localhost:<PORT>/api-docs`)
4. Якщо були помилки при запуску — перелік і виправлення

> **Нагадування для продакшну:** змінна `SERVER_URL` зараз вказує на localhost. Після деплою встанови в оточенні хостингу (або у `.env` на сервері) актуальну адресу:
> ```
> SERVER_URL=https://your-api-domain.com
> ```
