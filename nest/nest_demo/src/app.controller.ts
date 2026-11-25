// 导入NestJS的Controller和Get装饰器
import { Controller, Get, Inject } from '@nestjs/common';
// 导入应用服务，获取业务逻辑
import { AppService } from './app.service';
import { UserService } from './user/user.service'
import { resolve } from 'path';

/**
 * 应用控制器 - 负责处理HTTP请求
 * 就像餐厅的服务员，接待客人并处理他们的需求
 * 
 * @Controller('get') 表示这个控制器处理所有以 /get 开头的路由
 * 比如：/get/a, /get/user 等等
 */
@Controller('get')
export class AppController {
  /**
   * 构造函数 - 依赖注入
   * 这里自动注入了AppService，就像给服务员配备了厨师
   * private readonly 表示这个属性是私有的且只读的
   */
  constructor(@Inject("abc") private readonly appService: AppService,
    @Inject("test") private readonly abc: string,
    @Inject("ccc") private readonly ccc: string,
    private readonly userService: UserService) { }

  /**
   * 处理 GET 请求的方法
   */
  @Get('a')
  getHello() {
    // 调用AppService的getHello方法获取数据
    console.log(this.ccc);
     return new Promise((resolve)=>{
       setTimeout(()=>{
        resolve(this.ccc)
       },5000)
     })
    // return this.userService.findAll({code:123,name:'qqq'});
  }

}
