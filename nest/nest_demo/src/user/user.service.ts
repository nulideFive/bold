import { Injectable } from '@nestjs/common';

/**
 * 用户服务类 - 处理用户相关的业务逻辑
 * 就是把Controller里的代码搬到这里来
 */
@Injectable()
export class UserService {

  /**
   * 获取用户列表
   * 就是你原来Controller里的逻辑，只是搬到这里了
   */
  findAll(query) {
    // 这就是你原来的代码逻辑
    return {
      code: 200,
      name: query.name
    };
  }

  /**
   * 创建用户
   * 也是把你原来的代码搬过来
   */
  create(body) {
    // 这也是你原来的代码逻辑
    return {
      code: 200,
      name: body.name
    };
  }
  getUserInfo(param){
    return {
      code:200,
      param:param  
    }
  }
}
