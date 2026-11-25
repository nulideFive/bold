import { Injectable, NestInterceptor, CallHandler, ExecutionContext } from "@nestjs/common";
import { STATUS_CODES } from "http";
import { Observable } from "rxjs";
import { map } from 'rxjs/operators'
@Injectable()
export class ResponseHttp<T> implements NestInterceptor {
    intercept(context: ExecutionContext, next: CallHandler) {
        return next.handle().pipe(map(data => {
            return {    
                data,
                status:0,
                message:"成功",
                success:true
            }
        }))

    }
} 