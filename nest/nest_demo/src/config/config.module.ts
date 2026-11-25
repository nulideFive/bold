// 导入NestJS的装饰器和类型
import { Module, Global, DynamicModule } from "@nestjs/common";

/**
 * 配置选项的接口定义
 * 定义了forRoot方法接收的参数类型
 */
interface ConfigOption {
  path: string;  // 路径参数，会被拼接到baseUrl后面
}

/**
 * 全局配置模块
 * 
 * @Global() 装饰器让这个模块在整个应用中全局可用
 * 这意味着其他模块不需要手动导入就能使用这个模块的providers
 * 就像把配置放在了一个全局的工具箱里，任何地方都能取用
 */
@Global()
@Module({})  // 空配置，因为我们使用动态模块
export class ConfigModule {
  /**
   * 静态方法 - 创建动态模块
   * 
   * 这是一个"工厂方法"，根据传入的选项动态创建模块配置
   * 就像根据不同需求定制不同的工具箱
   * 
   * @param option 配置选项，包含path等参数
   * @returns DynamicModule 返回动态模块配置
   */
  static forRoot(option: ConfigOption): DynamicModule {
    // 创建配置值对象
    // 将传入的path参数拼接到baseUrl中
    const configValue = {
      baseUrl: '/api/' + option.path  // 比如：/api/xiaojiang
    };
    
    // 返回动态模块配置
    return {
      module: ConfigModule,           // 指定这个模块类
      providers: [                    // 提供者配置
        {
          provide: 'config',          // 注入token，其他地方用@Inject('config')来获取
          useValue: configValue       // 提供的具体值
        }
      ],
      exports: ['config']            // 导出'config'，让其他模块能够使用
    };
  }
}