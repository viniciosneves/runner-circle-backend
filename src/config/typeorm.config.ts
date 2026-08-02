import { join } from 'path';
import { DataSourceOptions } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { Post } from '../posts/entities/post.entity';
import { Like } from '../posts/entities/like.entity';
import { Comment } from '../comments/entities/comment.entity';

/**
 * Opções compartilhadas entre o runtime do Nest (TypeOrmModule.forRootAsync)
 * e o CLI/seed. O driver é escolhido por env `DB_DRIVER`:
 *
 * - `sqlite` (padrão nesta branch): roda SEM infra. Schema criado
 *   automaticamente (`synchronize`), banco num arquivo local — não usa migrations.
 * - `postgres`: usa `DATABASE_URL` + migrations (mesmo comportamento do Docker).
 */
export function buildDataSourceOptions(): DataSourceOptions {
  const driver = process.env.DB_DRIVER ?? 'sqlite';
  const logging = process.env.DB_LOGGING === 'true';
  const entities = [User, Post, Like, Comment];

  if (driver === 'postgres') {
    return {
      type: 'postgres',
      url: process.env.DATABASE_URL,
      entities,
      migrations: [join(__dirname, '..', 'migrations', '*.{ts,js}')],
      synchronize: false,
      logging,
    };
  }

  return {
    type: 'better-sqlite3',
    database: process.env.SQLITE_PATH ?? 'runner-circle.sqlite',
    entities,
    synchronize: true,
    logging,
  };
}
