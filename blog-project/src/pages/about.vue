<template>
  <div class="about inner-page container">
    <article class="profile-paper" aria-labelledby="about-title">
      <header class="profile-heading">
        <img class="profile-avatar" :src="avatar" alt="匠匠的匠字头像" width="112" height="112" />
        <div>
          <h1 id="about-title">你好，我是匠匠。</h1>
          <p>@nulideFive</p>
        </div>
      </header>

      <div class="profile-intro">
        <h2>很高兴在这里遇见你</h2>
        <p>我是匠匠，这里是我的个人博客。欢迎来坐坐，也欢迎通过下面的方式联系我。</p>
      </div>

      <section class="profile-contact" aria-labelledby="contact-title">
        <h2 id="contact-title">找我聊聊</h2>
        <div class="contact-links">
          <a href="https://github.com/nulideFive" target="_blank" rel="noopener noreferrer" aria-label="GitHub：nulideFive，在新标签页打开">
            <GithubOutlined class="contact-icon" aria-hidden="true" />
            <div><span>GitHub</span><strong>nulideFive</strong></div>
            <ArrowUpOutlined class="external-arrow" aria-hidden="true" />
          </a>
          <a href="mailto:a11035454@163.com">
            <MailOutlined class="contact-icon" aria-hidden="true" />
            <div><span>邮箱</span><strong>a11035454@163.com</strong></div>
            <ArrowRightOutlined aria-hidden="true" />
          </a>
        </div>
      </section>

      <footer class="profile-signature"><span>谢谢你来。</span><span>匠匠</span></footer>
    </article>
  </div>
</template>

<script setup>
import { useHead } from '#imports'
import { GithubOutlined, MailOutlined, ArrowUpOutlined, ArrowRightOutlined } from '@ant-design/icons-vue'
import avatar from '@/assets/images/jiangjiang-mark.svg'
</script>

useHead({ title: '关于匠匠 · 匠匠的博客' })

<style lang="less" scoped>
.about { max-width: 920px; width: 100%; }
.profile-paper { min-width: 0; padding: 56px 64px 32px; border-radius: 16px; background: #fff; box-shadow: var(--paper-shadow); }
.profile-heading { display: flex; align-items: center; gap: 28px; padding-bottom: 36px; border-bottom: 1px solid var(--border-color); }
.profile-avatar { display: block; flex-shrink: 0; width: 112px; height: 112px; border-radius: 24px; }
.profile-heading h1 { margin: 0 0 12px; color: var(--text-color); font: 600 clamp(26px, 3vw, 34px)/1.5 'NotoSansSC', sans-serif; letter-spacing: -.025em; overflow-wrap: anywhere; }
.profile-heading p { margin: 0; color: #64738d; font-size: 14px; }
.profile-intro { padding: 36px 0 40px; }
.profile-paper h2 { margin: 0 0 16px; color: #34425d; font-size: 17px; line-height: 1.7; font-weight: 600; }
.profile-intro p { margin: 0; color: #52617b; font-size: 15px; line-height: 2; max-width: 65ch; }
.contact-links { display: grid; }
.contact-links a { display: flex; align-items: center; gap: 20px; min-height: 96px; padding: 20px 0; border-bottom: 1px solid #e4e8f1; color: #52678f; transition: color 150ms ease; }
.contact-links a > div { flex: 1; min-width: 0; }
.contact-links .contact-icon { font-size: 24px; flex-shrink: 0; }
.contact-links span:not(.anticon) { display: block; margin-bottom: 4px; color: #64738d; font-size: 12px; }
.contact-links strong { color: inherit; font-size: 16px; font-weight: 500; overflow-wrap: anywhere; }
.contact-links a > .anticon:last-child { flex-shrink: 0; }
.external-arrow { transform: rotate(45deg); }
.profile-signature { display: flex; justify-content: space-between; align-items: center; gap: 20px; padding-top: 40px; color: #64738d; font-size: 13px; }
.profile-signature span:last-child { color: #52678f; font: 500 22px/1.6 'NotoSansSC', sans-serif; }
@media (hover: hover) and (pointer: fine) { .contact-links a:hover { color: #2d436c; } }
@media (max-width: 700px) {
  .profile-paper { padding: 32px 24px 24px; }
  .profile-heading { gap: 20px; align-items: flex-start; flex-direction: column; padding-bottom: 28px; }
  .profile-avatar { width: 88px; height: 88px; border-radius: 20px; }
  .profile-intro { padding: 28px 0 32px; }
  .contact-links a { gap: 16px; }
  .contact-links strong { font-size: 14px; }
  .profile-signature { padding-top: 32px; }
}
@media (prefers-reduced-motion: reduce) { .contact-links a { transition: none; } }
</style>
