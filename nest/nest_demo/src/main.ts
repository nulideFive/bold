// 导入NestJS核心工厂类，用于创建应用实例
import { NestApplicationContext, NestFactory } from '@nestjs/core';
import { VersioningType } from '@nestjs/common';
// 导入根模块，整个应用的入口模块
import { AppModule } from './app.module';
 import {Request,Response,NextFunction} from "express"
import cors from 'cors'
import {NestExpressApplication}  from '@nestjs/platform-express'
import { join } from 'path';
import { ResponseHttp } from './common/response';
import { flitterHttp } from './common/filter';
  const whiteList=["/user",'/upload']
 function middleware(req:Request,res:Response,next:NextFunction){
    console.log(req.originalUrl,'req');
      //  if(whiteList.includes(req.originalUrl)){
      //       next()
      //  }else{
      //     res.send('小黑子，不许进')
      //  }
next()
 }
/**
 * 应用程序启动函数 - 程序的入口点
 * 就像按下电脑的开机按钮，启动整个NestJS应用
 */
async function bootstrap() {
  // 使用NestFactory创建应用实例，传入根模块AppModule
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  //这里进行的是版本控制，通过URL控制
  app.enableVersioning({
    type:VersioningType.URI
  })
  app.use(cors())
  app.use(middleware)
  app.useStaticAssets(join(__dirname,'images'),{
     prefix:'/tangyuan'
  })
  app.useGlobalInterceptors  (new  ResponseHttp())
  app.useGlobalFilters(new flitterHttp())
  await app.listen(process.env.PORT ?? 3000);
  console.log('应用已启动，访问地址: http://localhost:3000');
}

bootstrap();
