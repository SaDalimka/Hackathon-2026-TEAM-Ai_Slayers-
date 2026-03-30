ProjI AI Exchange (Sun Proactive)

Это простой сайт, где организаторы пишут задачу в чате, а система сохраняет её в базу и подбирает волонтёров по смыслу навыков. Волонтёр читает задачу, спрашивает AI-консультанта и при необходимости отправляет фото на проверку. В общем, всё работает “по делу”, бро.

Что есть на сайте
- / — выбрать роль: организатор или волонтёр
- /curator — дашборд организатора (активные задачи + кнопки)
- /curator/create — чат “AI-интервьюер” и публикация
- /volunteer — список задач
- /volunteer/task/[id] — карточка задачи + чат AI-консультанта + фото
- /volunteer/profile — форма профиля (hard/soft навыки)

Главные API
- /api/interview — сбор финальных данных задачи
- /api/tasks — получить активные задачи или создать задачу в БД
- /api/matching — подбор волонтёров (vector search) + объяснение
- /api/consultant — чат по задаче (RAG)
- /api/verify — проверка фото (vision) и обновление applications
- /api/cron — AI-менеджер (уведомления по ближайшим задачам)

Где лежит логика
- lib/gemini.ts — промпты и работа с моделью (text/vision/embedding) + парсер ответа
- lib/supabase.ts — клиент Supabase
- supabase/migrations/*.sql — таблицы, embedding и RPC для поиска (pgvector)

Переменные окружения (.env.local)
- GEMINI_API_KEY
- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_ANON_KEY

Запуск
- npm install
- npm run dev
- открыть http://localhost:3000

