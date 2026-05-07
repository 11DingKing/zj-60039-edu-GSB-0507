<template>
  <div class="admin-reviews">
    <h2 class="page-title">评价管理</h2>
    <el-card>
      <el-empty description="暂无评价数据" />
    </el-card>
  </div>
</template>

<script setup lang="ts">
</script>

<style lang="scss" scoped>
.admin-reviews {
  .page-title {
    font-size: 20px;
    font-weight: 600;
    color: #303133;
    margin: 0 0 20px 0;
  }
}
</style>
