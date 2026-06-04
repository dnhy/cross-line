/**
 * 数据库迁移脚本：创建 timeline_events 表并插入种子数据
 * 运行方式: node --env-file .env -r ts-node/register src/migrate.ts
 */
import { neon } from '@neondatabase/serverless';

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error('❌ DATABASE_URL 环境变量未设置');
  process.exit(1);
}

const sql = neon(databaseUrl);

async function migrate() {
  console.log('🚀 开始数据库迁移...');

  // 创建表
  await sql`
    CREATE TABLE IF NOT EXISTS timeline_events (
      id          SERIAL PRIMARY KEY,
      date        VARCHAR(10)  NOT NULL,
      title       VARCHAR(255) NOT NULL,
      description TEXT,
      image       TEXT,
      type        VARCHAR(20)  NOT NULL DEFAULT 'past' CHECK (type IN ('past', 'future')),
      created_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
      updated_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
    )
  `;
  console.log('✅ 表 timeline_events 已就绪');

  // 迁移: 将已有 description 列改为可空（幂等操作）
  try {
    await sql`ALTER TABLE timeline_events ALTER COLUMN description DROP NOT NULL`;
    console.log('✅ 列 description 已改为可空');
  } catch {
    console.log('⏭️  列 description 已经是可空，无需修改');
  }

  // 创建更新时间的触发器函数
  await sql`
    CREATE OR REPLACE FUNCTION update_updated_at_column()
    RETURNS TRIGGER AS $$
    BEGIN
      NEW.updated_at = CURRENT_TIMESTAMP;
      RETURN NEW;
    END;
    $$ LANGUAGE plpgsql
  `;

  // 绑定触发器
  await sql`
    DROP TRIGGER IF EXISTS set_updated_at ON timeline_events
  `;
  await sql`
    CREATE TRIGGER set_updated_at
      BEFORE UPDATE ON timeline_events
      FOR EACH ROW
      EXECUTE FUNCTION update_updated_at_column()
  `;
  console.log('✅ 自动更新时间触发器已设置');

  // 检查是否已有数据
  const count = await sql`SELECT COUNT(*)::int AS cnt FROM timeline_events`;
  const existingCount = Number((count as { cnt: number }[])[0]?.cnt ?? 0);

  if (existingCount === 0) {
    // 插入种子数据
    await sql`
      INSERT INTO timeline_events (date, title, description, type) VALUES
        ('2026-06-15', '初夏',   '夏意渐浓，阳光正好。', 'past'),
        ('2026-07-20', '盛夏',   '炎炎夏日，蝉鸣声声。', 'past'),
        ('2026-08-10', '夏末',   '暑气渐退，秋风将至。', 'past'),
        ('2026-09-22', '秋分',   '秋色平分，丹桂飘香。', 'past'),
        ('2026-10-15', '深秋',   '层林尽染，落叶缤纷。', 'past'),
        ('2026-12-07', '大雪',   '万物冬藏，雪落无声。', 'past'),
        ('2027-02-10', '早春',   '冰雪消融，春意萌动。', 'past'),
        ('2027-04-05', '清明',   '春暖花开，万物清明。', 'past'),
        ('2026-07-01', '学习新框架',  '掌握 Next.js 16 新特性和 React 19 新 API。', 'future'),
        ('2026-08-15', '个人项目上线', '完成 CrossLine 时间线项目并部署上线。', 'future'),
        ('2026-10-01', '技术分享',    '准备一场关于前端动画技术栈的技术分享。', 'future'),
        ('2026-12-25', '年终总结',    '回顾一年的学习与成长，规划新年目标。', 'future'),
        ('2027-03-01', '春招准备',    '系统复习算法与系统设计，准备面试。', 'future'),
        ('2027-05-01', '开源贡献',    '向知名开源项目提交 PR，参与社区建设。', 'future')
    `;
    console.log('✅ 种子数据已插入');
  } else {
    console.log(`⏭️  表中已有 ${existingCount} 条数据，跳过种子数据插入`);
  }

  console.log('🎉 数据库迁移完成!');
}

migrate().catch((err) => {
  console.error('❌ 迁移失败:', err);
  process.exit(1);
});
