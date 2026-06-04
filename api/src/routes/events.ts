import { Router, Request, Response } from 'express';
import { sql } from '../db';

interface TimelineEvent {
  id: number;
  date: string;
  title: string;
  description: string;
  image?: string | null;
  type: 'past' | 'future';
  created_at: string;
  updated_at: string;
}

export const eventsRouter = Router();

// GET /api/events — 获取所有事件
eventsRouter.get('/', async (_req: Request, res: Response) => {
  try {
    const events = await sql`SELECT * FROM timeline_events ORDER BY date ASC`;
    res.json(events);
  } catch (error) {
    console.error('Error fetching events:', error);
    res.status(500).json({ error: '获取事件列表失败' });
  }
});

// GET /api/events/past — 获取已发生事件
eventsRouter.get('/past', async (_req: Request, res: Response) => {
  try {
    const events = await sql`
      SELECT * FROM timeline_events WHERE type = 'past' ORDER BY date ASC
    `;
    res.json(events);
  } catch (error) {
    console.error('Error fetching past events:', error);
    res.status(500).json({ error: '获取已发生事件失败' });
  }
});

// GET /api/events/future — 获取未来规划事件
eventsRouter.get('/future', async (_req: Request, res: Response) => {
  try {
    const events = await sql`
      SELECT * FROM timeline_events WHERE type = 'future' ORDER BY date ASC
    `;
    res.json(events);
  } catch (error) {
    console.error('Error fetching future events:', error);
    res.status(500).json({ error: '获取未来事件失败' });
  }
});

// GET /api/events/:id — 获取单个事件
eventsRouter.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const events = await sql`SELECT * FROM timeline_events WHERE id = ${id}`;
    if ((events as TimelineEvent[]).length === 0) {
      return res.status(404).json({ error: '事件未找到' });
    }
    res.json((events as TimelineEvent[])[0]);
  } catch (error) {
    console.error('Error fetching event:', error);
    res.status(500).json({ error: '获取事件详情失败' });
  }
});

// POST /api/events — 创建事件
eventsRouter.post('/', async (req: Request, res: Response) => {
  try {
    const { date, title, description, image, type } = req.body;

    if (!date || !title || !description) {
      return res.status(400).json({ error: 'date、title 和 description 为必填项' });
    }

    const result = await sql`
      INSERT INTO timeline_events (date, title, description, image, type)
      VALUES (${date}, ${title}, ${description}, ${image || null}, ${type || 'past'})
      RETURNING *
    `;
    res.status(201).json((result as TimelineEvent[])[0]);
  } catch (error) {
    console.error('Error creating event:', error);
    res.status(500).json({ error: '创建事件失败' });
  }
});

// PUT /api/events/:id — 更新事件
eventsRouter.put('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { date, title, description, image, type } = req.body;

    const existing = await sql`SELECT * FROM timeline_events WHERE id = ${id}`;
    if ((existing as TimelineEvent[]).length === 0) {
      return res.status(404).json({ error: '事件未找到' });
    }

    const current = (existing as TimelineEvent[])[0];
    const filteredImage = image !== undefined ? image : current.image;

    const result = await sql`
      UPDATE timeline_events
      SET
        date        = ${date ?? current.date},
        title       = ${title ?? current.title},
        description = ${description ?? current.description},
        image       = ${filteredImage},
        type        = ${type ?? current.type},
        updated_at  = CURRENT_TIMESTAMP
      WHERE id = ${id}
      RETURNING *
    `;
    res.json((result as TimelineEvent[])[0]);
  } catch (error) {
    console.error('Error updating event:', error);
    res.status(500).json({ error: '更新事件失败' });
  }
});

// PATCH /api/events/:id — 部分更新事件
eventsRouter.patch('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const fields = req.body;

    const existing = await sql`SELECT * FROM timeline_events WHERE id = ${id}`;
    if ((existing as TimelineEvent[]).length === 0) {
      return res.status(404).json({ error: '事件未找到' });
    }

    const current = (existing as TimelineEvent[])[0];
    const merged = { ...current, ...fields };

    const result = await sql`
      UPDATE timeline_events
      SET
        date        = ${merged.date},
        title       = ${merged.title},
        description = ${merged.description},
        image       = ${merged.image},
        type        = ${merged.type},
        updated_at  = CURRENT_TIMESTAMP
      WHERE id = ${id}
      RETURNING *
    `;
    res.json((result as TimelineEvent[])[0]);
  } catch (error) {
    console.error('Error patching event:', error);
    res.status(500).json({ error: '更新事件失败' });
  }
});

// DELETE /api/events/:id — 删除事件
eventsRouter.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await sql`DELETE FROM timeline_events WHERE id = ${id} RETURNING *`;
    if ((result as TimelineEvent[]).length === 0) {
      return res.status(404).json({ error: '事件未找到' });
    }
    res.json({ message: '事件已删除', id: Number(id) });
  } catch (error) {
    console.error('Error deleting event:', error);
    res.status(500).json({ error: '删除事件失败' });
  }
});
