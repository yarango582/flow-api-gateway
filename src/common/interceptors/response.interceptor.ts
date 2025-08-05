import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface ApiResponse<T> {
  data: T;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, ApiResponse<T>> {
  private readonly logger = new Logger(ResponseInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<ApiResponse<T>> {
    const request = context.switchToHttp().getRequest();
    const method = request.method;
    const url = request.url;
    
    this.logger.log(`🔍 ResponseInterceptor called for ${method} ${url}`);
    
    return next.handle().pipe(
      map((data) => {
        this.logger.log(`📦 Original response data:`, JSON.stringify(data, null, 2));
        
        // Si la respuesta ya tiene el formato correcto, devolverla tal como está
        if (data && typeof data === 'object' && 'data' in data) {
          this.logger.log(`✅ Response already has 'data' property, returning as-is`);
          return data;
        }

        // Si la respuesta es null o undefined, envolver en estructura data
        if (data === null || data === undefined) {
          this.logger.log(`⚠️ Response is null/undefined, wrapping in { data: null }`);
          return { data: null };
        }

        // Para todas las demás respuestas, envolver en estructura data
        this.logger.log(`🔄 Wrapping response in { data: ... } structure`);
        const wrapped = { data };
        this.logger.log(`📦 Final wrapped response:`, JSON.stringify(wrapped, null, 2));
        return wrapped;
      }),
    );
  }
}