/**
 * Interfaces pour Prisma
 * Abstraction des types Prisma utilisés dans l'application
 */

import type { Prisma } from '@prisma/client';

/**
 * Interface pour les opérations de base sur la base de données
 */
export interface IPrismaClient {
  user: Prisma.UserDelegate<Prisma.RejectOnNotFound | Prisma.RejectPerOperation>;
  chemicalProductRequest: Prisma.ChemicalProductRequestDelegate<Prisma.RejectOnNotFound | Prisma.RejectPerOperation>;
  $transaction<P extends Prisma.PrismaPromise<any>[]>(
    queries: [...P],
    options?: Prisma.TransactionOptions,
  ): Promise<Prisma.UnwrapTuple<P>>;
  $disconnect(): Promise<void>;
}

/**
 * Interface pour les résultats de requête
 */
export interface IQueryOptions {
  skip?: number;
  take?: number;
  where?: Record<string, any>;
  orderBy?: Record<string, 'asc' | 'desc'>;
  include?: Record<string, boolean | object>;
  select?: Record<string, boolean | object>;
}

/**
 * Interface pour les résultats paginés
 */
export interface IPaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}
