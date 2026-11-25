import { ExceptionFilter, Catch, ArgumentsHost, HttpException } from "@nestjs/common";

import { Request, Response } from "express"


@Catch(HttpException)
export class flitterHttp implements ExceptionFilter {
    catch(exception: HttpException, host: ArgumentsHost) {
        const ctx = host.switchToHttp()
        const request = ctx.getRequest<Request>()
        const response = ctx.getResponse<Response>()
        const status =exception.getStatus()
        response.status(status).json({
            success:false,
            time:new Date(),
            data:exception.initMessage,
            status
        })
    }
}