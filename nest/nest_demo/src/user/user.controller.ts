// 导入需要的装饰器
import { Controller, Get, Post, Body, Query, Param, Headers, Inject } from '@nestjs/common';
// 导入用户服务
import { UserService } from './user.service';

/**
 * 用户控制器 - 处理用户相关的请求
 */
@Controller('user')
export class UserController {
  // 注入UserService，这样就可以使用service里的方法了
  constructor(private readonly userService: UserService,
    @Inject('config') private readonly config
  ) { }

  /**
   * GET /user?name=张三
   * 获取用户列表，支持按name查询
   */
  @Get()
  findAll(@Query() query) {
    console.log(query);
    // 把原来的逻辑移到Service里，这里只负责调用
    return this.config;
  }

  /**
   * POST /user
   * 创建新用户
   */
  @Post()
  create(@Body() body) {
    console.log(body);
    // 把原来的逻辑移到Service里，这里只负责调用
    return this.userService.create(body);
  }
  @Get(':id')
  getOneUser(@Param("id") param, @Headers() header) {
    console.log(header);

    return this.userService.getUserInfo(param)
  }
}
