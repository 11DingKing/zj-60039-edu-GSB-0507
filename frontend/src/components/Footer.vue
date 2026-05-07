<template>
  <footer class="footer">
    <div class="footer-content">
      <div class="footer-section">
        <div class="logo">
          <el-icon :size="24"><VideoCamera /></el-icon>
          <span class="logo-text">在线学习平台</span>
        </div>
        <p class="desc">让学习更简单、更高效</p>
        <div class="socials">
          <el-icon :size="20"><WeChat /></el-icon>
          <el-icon :size="20"><Phone /></el-icon>
          <el-icon :size="20"><Message /></el-icon>
        </div>
      </div>

      <div class="footer-section">
        <h4>快速链接</h4>
        <ul>
          <li><router-link to="/courses">全部课程</router-link></li>
          <li><router-link to="/learning-paths">学习路径</router-link></li>
          <li><router-link to="/">关于我们</router-link></li>
          <li><router-link to="/">联系我们</router-link></li>
        </ul>
      </div>

      <div class="footer-section">
        <h4>帮助中心</h4>
        <ul>
          <li><router-link to="/">常见问题</router-link></li>
          <li><router-link to="/">用户协议</router-link></li>
          <li><router-link to="/">隐私政策</router-link></li>
          <li><router-link to="/">退款说明</router-link></li>
        </ul>
      </div>

      <div class="footer-section">
        <h4>联系我们</h4>
        <ul>
          <li><el-icon><Phone /></el-icon> 400-123-4567</li>
          <li><el-icon><Message /></el-icon> support@example.com</li>
          <li><el-icon><Location /></el-icon> 北京市朝阳区</li>
          <li><el-icon><Clock /></el-icon> 周一至周日 9:00-21:00</li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <p>&copy; 2024 在线学习平台 版权所有 | <span>京ICP备12345678号</span></p>
    </div>
  </footer>
</template>

<script setup lang="ts">
</script>

<style lang="scss" scoped>
.footer {
  background: #1f2937;
  color: #9ca3af;
  margin-top: auto;
}

.footer-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 48px 24px;
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr;
  gap: 48px;
}

.footer-section {
  .logo {
    display: flex;
    align-items: center;
    gap: 8px;
    color: #fff;
    font-size: 18px;
    font-weight: 600;
    margin-bottom: 12px;

    .logo-text {
      background: linear-gradient(135deg, #409eff, #67c23a);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
  }

  .desc {
    font-size: 14px;
    line-height: 1.8;
    margin-bottom: 16px;
  }

  .socials {
    display: flex;
    gap: 16px;
  }

  h4 {
    color: #fff;
    font-size: 15px;
    font-weight: 500;
    margin-bottom: 16px;
  }

  ul {
    list-style: none;
    padding: 0;
    margin: 0;

    li {
      font-size: 14px;
      line-height: 2.2;
      display: flex;
      align-items: center;
      gap: 6px;

      a {
        color: #9ca3af;
        text-decoration: none;
        transition: color 0.2s;

        &:hover {
          color: #409eff;
        }
      }
    }
  }
}

.footer-bottom {
  border-top: 1px solid #374151;
  padding: 20px 24px;
  text-align: center;
  font-size: 13px;
}
</style>
