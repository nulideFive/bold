<template>
  <div class="about">
    <div class="container">
      <!-- 个人信息卡片 -->
      <a-row :gutter="32">
        <a-col :xs="24" :lg="8">
          <a-card class="profile-card">
            <!-- 头像区域 -->
            <div class="avatar-section">
              <a-avatar :size="120" class="profile-avatar">
                <UserOutlined />
              </a-avatar>
              <h2 class="profile-name">开发者姓名</h2>
              <p class="profile-title">前端开发工程师</p>
            </div>

            <!-- 联系方式 -->
            <a-divider />
            <div class="contact-info">
              <div class="contact-item">
                <MailOutlined />
                <span>developer@example.com</span>
              </div>
              <div class="contact-item">
                <GithubOutlined />
                <a href="https://github.com" target="_blank">GitHub</a>
              </div>
              <div class="contact-item">
                <GlobalOutlined />
                <span>https://example.com</span>
              </div>
              <div class="contact-item">
                <EnvironmentOutlined />
                <span>中国 · 上海</span>
              </div>
            </div>

            <!-- 技能标签 -->
            <a-divider />
            <div class="skills-section">
              <h4>技能标签</h4>
              <div class="skills-tags">
                <a-tag v-for="skill in skills" :key="skill" color="blue">
                  {{ skill }}
                </a-tag>
              </div>
            </div>
          </a-card>
        </a-col>

        <!-- 主要内容区域 -->
        <a-col :xs="24" :lg="16">
          <div class="content-area">
            <!-- 关于我 -->
            <a-card title="关于我" class="about-card">
              <div class="about-content">
                <p>
                  大家好，我是一名热爱技术的前端开发工程师。从事前端开发工作 {{ workYears }} 年，
                  专注于现代前端技术栈的学习和实践。
                </p>
                <p>
                  我热衷于探索新技术，喜欢分享学习心得和项目经验。这个博客是我记录技术成长、
                  分享知识和思考的地方。希望我的文章能够对大家有所帮助。
                </p>
                <p>
                  除了技术之外，我还喜欢阅读、摄影和旅行。我相信技术改变世界，
                  也相信生活不止眼前的代码，还有诗和远方。
                </p>
              </div>
            </a-card>

            <!-- 技术栈 -->
            <a-card title="技术栈" class="tech-stack-card">
              <a-row :gutter="[16, 16]">
                <a-col
                  v-for="category in techStack"
                  :key="category.name"
                  :xs="24"
                  :sm="12"
                >
                  <div class="tech-category">
                    <h4 class="category-title">
                      <component :is="category.icon" />
                      {{ category.name }}
                    </h4>
                    <div class="tech-items">
                      <a-tag
                        v-for="tech in category.items"
                        :key="tech"
                        :color="getTechColor(category.name)"
                      >
                        {{ tech }}
                      </a-tag>
                    </div>
                  </div>
                </a-col>
              </a-row>
            </a-card>

            <!-- 联系我 -->
            <a-card title="联系我" class="contact-card">
              <p class="contact-intro">
                如果你对我的文章感兴趣，或者想要交流技术话题，欢迎通过以下方式联系我：
              </p>

              <a-row :gutter="[16, 16]">
                <a-col :xs="24" :sm="12">
                  <a-button block size="large" type="primary">
                    <MailOutlined />
                    发送邮件
                  </a-button>
                </a-col>
                <a-col :xs="24" :sm="12">
                  <a-button block size="large">
                    <GithubOutlined />
                    访问 GitHub
                  </a-button>
                </a-col>
              </a-row>
            </a-card>
          </div>
        </a-col>
      </a-row>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue'
import {
  UserOutlined,
  MailOutlined,
  GithubOutlined,
  GlobalOutlined,
  EnvironmentOutlined,
  DesktopOutlined,
  CodeOutlined,
  DatabaseOutlined,
  ToolOutlined,
  CloudOutlined
} from '@ant-design/icons-vue'

export default {
  name: 'About',
  components: {
    UserOutlined,
    MailOutlined,
    GithubOutlined,
    GlobalOutlined,
    EnvironmentOutlined,
    DesktopOutlined,
    CodeOutlined,
    DatabaseOutlined,
    ToolOutlined,
    CloudOutlined
  },
  setup() {
    // 工作年限
    const workYears = ref(5)

    // 技能标签列表
    const skills = ref([
      'Vue.js', 'React', 'JavaScript', 'TypeScript', 'Node.js',
      'HTML5', 'CSS3', 'Less/Sass', 'Webpack', 'Vite'
    ])

    // 技术栈分类
    const techStack = ref([
      {
        name: '前端框架',
        icon: DesktopOutlined,
        items: ['Vue.js', 'React', 'Angular', 'Next.js', 'Nuxt.js']
      },
      {
        name: '编程语言',
        icon: CodeOutlined,
        items: ['JavaScript', 'TypeScript', 'Python', 'Java', 'Go']
      },
      {
        name: '构建工具',
        icon: ToolOutlined,
        items: ['Vite', 'Webpack', 'Rollup', 'ESBuild', 'Parcel']
      },
      {
        name: '后端技术',
        icon: DatabaseOutlined,
        items: ['Node.js', 'Express', 'Koa', 'MySQL', 'MongoDB']
      }
    ])

    // 获取技术分类对应的颜色
    const getTechColor = (categoryName) => {
      const colorMap = {
        '前端框架': 'blue',
        '编程语言': 'green',
        '构建工具': 'orange',
        '后端技术': 'purple'
      }
      return colorMap[categoryName] || 'default'
    }

    return {
      workYears,
      skills,
      techStack,
      getTechColor
    }
  }
}
</script>

<style lang="less" scoped>
/* 个人信息卡片样式 */
.profile-card {
  position: sticky;
  top: 80px;

  .avatar-section {
    text-align: center;

    .profile-avatar {
      background: linear-gradient(45deg, var(--primary-color), #40a9ff);
      font-size: 48px;
      margin-bottom: 16px;
    }

    .profile-name {
      margin: 0 0 8px 0;
      font-size: 24px;
      font-weight: 600;
      color: var(--text-color);
    }

    .profile-title {
      margin: 0;
      color: var(--text-secondary);
      font-size: 16px;
    }
  }

  .contact-info {
    .contact-item {
      display: flex;
      align-items: center;
      margin-bottom: 12px;
      color: var(--text-secondary);

      .anticon {
        margin-right: 8px;
        width: 16px;
        color: var(--primary-color);
      }

      a {
        color: var(--text-secondary);
        text-decoration: none;

        &:hover {
          color: var(--primary-color);
        }
      }
    }
  }

  .skills-section {
    h4 {
      margin-bottom: 12px;
      color: var(--text-color);
    }

    .skills-tags {
      .ant-tag {
        margin-bottom: 8px;
      }
    }
  }
}

/* 内容区域样式 */
.content-area {
  .ant-card {
    margin-bottom: 24px;

    .ant-card-head-title {
      font-weight: 600;
    }
  }
}

/* 关于我卡片样式 */
.about-card {
  .about-content {
    p {
      margin-bottom: 16px;
      line-height: 1.8;
      color: var(--text-color);
    }
  }
}

/* 技术栈卡片样式 */
.tech-stack-card {
  .tech-category {
    .category-title {
      display: flex;
      align-items: center;
      margin-bottom: 12px;
      color: var(--text-color);

      .anticon {
        margin-right: 8px;
        color: var(--primary-color);
      }
    }

    .tech-items {
      .ant-tag {
        margin-bottom: 8px;
      }
    }
  }
}

/* 联系我卡片样式 */
.contact-card {
  .contact-intro {
    margin-bottom: 24px;
    line-height: 1.8;
    color: var(--text-color);
  }
}

/* 响应式设计 */
@media (max-width: 992px) {
  .profile-card {
    position: static;
    margin-bottom: 24px;
  }
}

@media (max-width: 576px) {
  .tech-category {
    margin-bottom: 24px;
  }
}
</style>
