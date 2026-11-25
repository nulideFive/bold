// 导入NestJS的Injectable装饰器，表示这个类可以被注入到其他地方使用
import { Injectable } from '@nestjs/common';

/**
 * 应用服务类 - 负责处理业务逻辑
 * 就像餐厅的厨师，负责制作具体的菜品
 * 
 * @Injectable() 装饰器告诉NestJS这是一个可注入的服务
 * 这意味着其他地方（比如Controller）可以通过依赖注入使用这个服务
 */
@Injectable()
export class AppService2 {
  /**
   * 获取问候语的方法
   * 这是具体的业务逻辑，就像厨师的招牌菜谱
   * 
   * @returns {string} 返回一个中文问候语
   */
  getHello(): string {
    // 返回中文问候语
    // 在实际项目中，这里可能会：
    // - 从数据库查询数据
    // - 调用其他API
    // - 进行复杂的业务计算
    // - 处理文件操作等
    return '我会在几秒后出现';
  }
  
  // 这里可以添加更多的业务方法
  // 比如：
  
  /**
   * 获取用户信息（示例方法）
   */
  // getUserInfo(userId: number): any {
  //   // 模拟从数据库获取用户信息
  //   return {
  //     id: userId,
  //     name: '张三',
  //     email: 'zhangsan@example.com'
  //   };
  // }
  
  /**
   * 创建新用户（示例方法）
   */
  // createUser(userData: any): any {
  //   // 模拟创建用户的业务逻辑
  //   console.log('创建用户:', userData);
  //   return { success: true, message: '用户创建成功' };
  // }
}
