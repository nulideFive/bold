// 导入NestJS的Module装饰器，用于定义模块
import { Module } from '@nestjs/common';
// 导入应用控制器，负责处理HTTP请求
import { AppController } from './app.controller';
// 导入应用服务，负责业务逻辑处理
import { AppService } from './app.service';
import { AppService2 } from './app.service2';
import { UserModule } from './user/user.module';
import { ConfigModule } from './config/config.module';
import { UploadModule } from './upload/upload.module';

/**
 * 应用根模块 - 整个应用的核心配置
 * 就像房子的设计图纸，定义了整个应用的结构
 * 
 * @Module装饰器告诉NestJS这是一个模块
 * 模块是组织代码的基本单位，把相关功能组合在一起
 */
@Module({
  imports: [UserModule,ConfigModule.forRoot({
    path:"xiaojiang"
  }), UploadModule],         //这里就是为了可以让user模块等，都可以使用该方法
  controllers: [AppController],  // 控制器数组 - 处理HTTP请求的地方，就像餐厅的服务员
  providers: [AppService2, {
    provide: "abc",
    useClass: AppService
  },
    {
      provide: "test",
      useValue: ['1', '2', '3']
    },
    {
      provide: "ccc",
      inject: [AppService2],
      async useFactory(AppService2) {
        return await new Promise((R) => {
          setTimeout(() => {
            R(AppService2.getHello())
          }, 5000)
        })
      }
    }
  ],
})
export class AppModule {
  // 这里可以添加模块的其他配置
  // 比如构造函数、生命周期钩子等
}
