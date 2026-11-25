/**
 * 创建用户的数据传输对象（DTO）
 * 作用：
 * 1. 类型安全 - 确保数据类型正确
 * 2. 数据验证 - 可以添加验证规则
 * 3. API文档 - 自动生成接口文档
 * 4. 代码提示 - IDE智能提示
 */
export class CreateUserDto {
  /**
   * 用户姓名
   * 必填字段，字符串类型
   */
  name: string;

  /**
   * 用户年龄
   * 必填字段，数字类型
   */
  age: number;

  /**
   * 用户邮箱
   * 可选字段，字符串类型
   */
  email?: string;

  /**
   * 用户描述
   * 可选字段，字符串类型
   */
  description?: string;
}
