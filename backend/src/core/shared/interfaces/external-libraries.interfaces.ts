/**
 * Interfaces centralisées pour les bibliothèques externes
 * Importer les interfaces spécifiques depuis leurs fichiers respectifs
 */

export type { IPrismaClient, IQueryOptions, IPaginatedResult } from './prisma.interfaces';

export type {
  IJwtPayload,
  IAuthenticatedUser,
  IAuthenticatedRequest,
  ILoginResult,
  ITokenData,
  ITokenService,
} from './passport.interfaces';

export type {
  ISocketServer,
  ISocketClient,
  ISocketEvent,
  IRealtimeNotification,
  IBroadcastOptions,
} from './socket-io.interfaces';

export type { IPdfGenerationOptions, IPdfResult, IHtmlRenderOptions, IPdfService } from './puppeteer.interfaces';

/**
 * Interfaces pour les services de validation
 */
export interface IValidator {
  validate(input: any): Promise<any>;
  validatePartial(input: any): Promise<any>;
}

/**
 * Interfaces pour la gestion des erreurs
 */
export interface IErrorHandler {
  handle(error: any): void;
  format(error: any): any;
}

/**
 * Interfaces pour les services de configuration
 */
export interface IConfigService {
  get(key: string): any;
  set(key: string, value: any): void;
  getOrThrow(key: string): any;
}
